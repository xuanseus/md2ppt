#!/usr/bin/env bash
# Serve only the directory containing this launcher, on the loopback interface.
set -e
base="$(cd "$(dirname "$0")" && pwd)"
exec perl - "$base" <<'PERL'
use strict;
use warnings;
use IO::Socket::INET;
use Cwd 'abs_path';
my $root = abs_path(shift);
my %types = (
  html=>'text/html; charset=utf-8', md=>'text/markdown; charset=utf-8',
  markdown=>'text/markdown; charset=utf-8', js=>'application/javascript', css=>'text/css',
  png=>'image/png', jpg=>'image/jpeg', jpeg=>'image/jpeg', svg=>'image/svg+xml',
  webp=>'image/webp', avif=>'image/avif', gif=>'image/gif', ico=>'image/x-icon',
  mp4=>'video/mp4', webm=>'video/webm', mp3=>'audio/mpeg', json=>'application/json',
);
sub bind_local {
  return IO::Socket::INET->new(LocalAddr=>'127.0.0.1', LocalPort=>shift,
    Proto=>'tcp', Listen=>8, ReuseAddr=>1);
}
my $socket = bind_local($ENV{MD2PPT_PORT} // 5173) || bind_local(0)
  or die "Cannot start the local server: $!\n";
my $url = 'http://127.0.0.1:'.$socket->sockport.'/';
$| = 1;
$SIG{PIPE} = 'IGNORE';
print "MD2PPT $url\nClose this terminal to stop the server.\n";
system('xdg-open', $url) unless $ENV{MD2PPT_NO_OPEN};
while (my $c = $socket->accept) {
  my $line = <$c>;
  next unless $line;
  while (defined(my $header = <$c>)) { last if $header =~ /^\r?\n$/ }
  my ($method,$path) = split ' ', $line;
  my $status = '404 Not Found';
  my $body = 'Not Found';
  my $type = 'text/plain';
  if ($path && ($method eq 'GET' || $method eq 'HEAD')) {
    $path =~ s/\?.*//;
    $path =~ s/%([A-Fa-f0-9]{2})/chr(hex($1))/eg;
    $path = '/studio.html' if $path eq '/';
    my $file = $path =~ m{^/} && $path !~ /\0/ ? abs_path($root.$path) : undef;
    if (defined($file) && index($file, "$root/")==0 && -f $file && open(my $fh,'<:raw',$file)) {
      $status = '200 OK';
      $body = do { local $/; <$fh> } // '';
      $type = $types{lc($1)} || 'application/octet-stream' if $file =~ /\.([^.]+)$/;
      close($fh);
    }
  }
  print $c "HTTP/1.1 $status\r\nContent-Type: $type\r\nContent-Length: ".length($body)."\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n";
  print $c $body unless $method eq 'HEAD';
  close $c;
}
PERL
