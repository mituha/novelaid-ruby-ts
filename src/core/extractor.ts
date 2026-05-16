import { RUBY_PATTERNS } from './patterns';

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
