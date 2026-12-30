@echo off
setlocal
title MD2PPT
set "MD2PPT_SCRIPT=%~f0"
powershell.exe -NoProfile -Command "$src=Get-Content -Raw -Encoding UTF8 -LiteralPath $env:MD2PPT_SCRIPT; & ([scriptblock]::Create(($src -split '(?m)^#POWERSHELL#\r?$',2)[1]))"
exit /b %ERRORLEVEL%
#POWERSHELL#
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetDirectoryName($env:MD2PPT_SCRIPT).TrimEnd('\') + '\'
$port = if ($env:MD2PPT_PORT) { [int]$env:MD2PPT_PORT } else { 5173 }
$types = @{
    '.html' = 'text/html; charset=utf-8'
    '.md' = 'text/markdown; charset=utf-8'
    '.markdown' = 'text/markdown; charset=utf-8'
    '.js' = 'application/javascript'
    '.css' = 'text/css'
    '.png' = 'image/png'
    '.jpg' = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.svg' = 'image/svg+xml'
    '.webp' = 'image/webp'
    '.avif' = 'image/avif'
    '.gif' = 'image/gif'
    '.mp4' = 'video/mp4'
    '.webm' = 'video/webm'
    '.mp3' = 'audio/mpeg'
    '.ico' = 'image/x-icon'
}

# A running development server may own 5173. Never redirect to an unrelated app.
$ports = [Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port
while ($ports -contains $port) { $port++ }
$url = "http://localhost:$port/"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($url)

try {
    $listener.Start()
    Write-Host "MD2PPT $url"
    Write-Host 'Close this window to stop the server.'
    if (-not $env:MD2PPT_NO_OPEN) { Start-Process $url }
    while ($listener.IsListening) {
        $ctx = $listener.GetContext()
        $res = $ctx.Response
        try {
            $path = $ctx.Request.Url.LocalPath.TrimStart('/')
            if (-not $path) { $path = 'studio.html' }
            $full = [IO.Path]::GetFullPath($root + $path.Replace('/', '\'))
            if ($ctx.Request.HttpMethod -notin @('GET','HEAD')) {
                $res.StatusCode = 405
            } elseif ($full.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -and [IO.File]::Exists($full)) {
                $mime = $types[[IO.Path]::GetExtension($full)]
                if (-not $mime) { $mime = 'application/octet-stream' }
                $res.ContentType = $mime
                $res.Headers['Cache-Control'] = 'no-cache'
                $stream = [IO.File]::OpenRead($full)
                try {
                    $res.ContentLength64 = $stream.Length
                    if ($ctx.Request.HttpMethod -eq 'GET') { $stream.CopyTo($res.OutputStream) }
                } finally { $stream.Dispose() }
            } else { $res.StatusCode = 404 }
        } catch {
            try { $res.StatusCode = 500 } catch {}
        } finally {
            try { $res.Close() } catch {}
        }
    }
} finally { $listener.Close() }
