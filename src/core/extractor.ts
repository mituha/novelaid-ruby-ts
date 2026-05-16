import { RUBY_PATTERNS } from './patterns';

/**
 * テキストからルビ（読み）部分のみを抽出して連結した文字列を返します。
 * 
 * 読み上げ機能やルビ一覧の作成、検索インデックスの生成などに利用できます。
 * パイプあり記法を優先的に処理し、重複して抽出されることを防止しています。
 * 
 * @param text 抽出対象のテキスト。
 * @returns 抽出されたルビ部分をスペースで連結した文字列。
 * 
 * @example
 * extractRubyText('|親文字《ルビ》と漢字《かんじ》') // => 'ルビ かんじ'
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
