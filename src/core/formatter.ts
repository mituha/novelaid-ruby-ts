import { RUBY_PATTERNS } from './patterns';

/**
 * 小説記法をHTMLに変換します。
 * 
 * @param text 変換対象のテキスト
 * @returns HTML変換後のテキスト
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
 * ルビや傍点を削除し、親文字のみのプレーンテキストに変換します。
 * 
 * @param text 変換対象のテキスト
 * @returns プレーンテキスト
 */
export function stripRuby(text: string): string {
  if (!text) return '';

  let processed = text;

  processed = processed.replace(RUBY_PATTERNS.RUBY_WITH_PIPE, '$1');
  processed = processed.replace(RUBY_PATTERNS.RUBY_WITHOUT_PIPE, '$1');
  processed = processed.replace(RUBY_PATTERNS.BOUTEN, '$1');

  return processed;
}
