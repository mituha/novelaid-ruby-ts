/**
 * novelaid-ruby
 * 小説用のルビおよび傍点処理ライブラリ
 */

/**
 * ルビおよび傍点に関する正規表現パターン
 */
export const RUBY_PATTERNS = {
  /**
   * ルビ記法 (パイプあり): |親文字《ルビ》 or ｜親文字《ルビ》
   */
  RUBY_WITH_PIPE: /[|｜]([^|｜\n《》]+)《([^《》\n]+)》/g,

  /**
   * ルビ記法 (パイプなし): 漢字《ルビ》
   * 漢字（々〇含む）の連続に続く《》をマッチ
   */
  RUBY_WITHOUT_PIPE: /([々〇\u4e00-\u9fcf\u3400-\u4dbf]+)《([^《》\n]+)》/g,

  /**
   * 傍点: 《《強調》》
   */
  BOUTEN: /《《([^《》\n]+)》》/g,
};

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

/**
 * ルビ部分のみを抽出してテキストとして返します。
 * (読み上げ機能やルビ一覧作成用)
 */
export function extractRubyText(text: string): string {
  if (!text) return '';

  const results: string[] = [];

  // replace のコールバックを利用して、重複なく抽出する
  // transformToHtml と同じ順序で処理することで、パイプありを優先する
  let remaining = text;

  remaining = remaining.replace(RUBY_PATTERNS.RUBY_WITH_PIPE, (_, __, p2) => {
    results.push(p2);
    return ' '; // 抽出済み箇所を空白に置き換え
  });

  remaining.replace(RUBY_PATTERNS.RUBY_WITHOUT_PIPE, (_, __, p2) => {
    results.push(p2);
    return ' ';
  });

  return results.join(' ');
}
