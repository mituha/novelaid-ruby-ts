import { RUBY_PATTERNS, NOVEL_PATTERNS } from './patterns';

/**
 * 小説記法（ルビ・傍点）をHTMLタグに変換します。
 * 
 * カクヨム記法およびなろう記法のルビ（`|親《ルビ》`、`漢字《ルビ》`）を `<ruby>` タグに、
 * 傍点（`《《強調》》`）を `<span class="bouten">` タグに変換します。
 * 
 * @param text 変換対象のテキスト。
 * @returns HTMLタグに置換された後の文字列。
 * 
 * @example
 * transformToHtml('|親文字《ルビ》') // => '<ruby>親文字<rt>ルビ</rt></ruby>'
 */
export function transformToHtml(text: string): string {
  if (!text) return '';

  let processed = text;

  // 1. ルビ (パイプありを優先)
  processed = processed.replace(
    RUBY_PATTERNS.RUBY_WITH_PIPE,
    '<ruby>$1<rt>$2</rt></ruby>'
  );

  // 2. ルビ (パイプなし)
  processed = processed.replace(
    RUBY_PATTERNS.RUBY_WITHOUT_PIPE,
    '<ruby>$1<rt>$2</rt></ruby>'
  );

  // 3. 傍点
  processed = processed.replace(
    RUBY_PATTERNS.BOUTEN,
    '<span class="bouten">$1</span>'
  );

  return processed;
}

/**
 * テキスト内のルビや傍点の記法を削除し、親文字のみのプレーンテキストに変換します。
 * 
 * @param text 変換対象のテキスト。
 * @returns ルビ記法等が除去されたプレーンテキスト。
 * 
 * @example
 * stripRuby('|親文字《ルビ》') // => '親文字'
 */
export function stripRuby(text: string): string {
  if (!text) return '';

  let processed = text;

  processed = processed.replace(RUBY_PATTERNS.RUBY_WITH_PIPE, '$1');
  processed = processed.replace(RUBY_PATTERNS.RUBY_WITHOUT_PIPE, '$1');
  processed = processed.replace(RUBY_PATTERNS.BOUTEN, '$1');

  return processed;
}

/**
 * テキスト内のすべての空白（全角・半角スペース、タブ等）および改行コードを除去します。
 * 
 * @param text 変換対象のテキスト。
 * @returns 空白・改行が除去されたプレーンテキスト。
 * 
 * @example
 * stripWhitespace('あいう えお\nかきく\u3000けこ') // => 'あいうえおかきくけこ'
 */
export function stripWhitespace(text: string): string {
  if (!text) return '';
  return text.replace(NOVEL_PATTERNS.WHITESPACE_AND_NEWLINE, '');
}

