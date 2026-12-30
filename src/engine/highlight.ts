import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import theme from 'shiki/themes/github-dark-default.mjs'
import js from 'shiki/langs/javascript.mjs'
import ts from 'shiki/langs/typescript.mjs'
import html from 'shiki/langs/html.mjs'
import css from 'shiki/langs/css.mjs'
import json from 'shiki/langs/json.mjs'
import java from 'shiki/langs/java.mjs'
import py from 'shiki/langs/python.mjs'
import shell from 'shiki/langs/shellscript.mjs'
import sql from 'shiki/langs/sql.mjs'

export type Token = { content: string; color?: string }
export const plainLines = (source: string): Token[][] => source.split('\n').map(content => [{ content }])

function initialize() {
  return createHighlighterCore({
    engine: createJavaScriptRegexEngine({ forgiving: true }),
    themes: [theme], langs: [js, ts, html, css, json, java, py, shell, sql],
  })
}

let highlighter: ReturnType<typeof initialize> | undefined

export async function highlight(source: string, lang: string): Promise<Token[][]> {
  try {
    highlighter ??= initialize()
    const shiki = await highlighter
    return shiki.codeToTokens(source, { lang, theme: 'github-dark-default' }).tokens
  } catch {
    // A new or misspelled language should still display as escaped code.
    return plainLines(source)
  }
}
