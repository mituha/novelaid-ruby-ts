import { stripRuby, stripWhitespace } from './formatter';
import { NOVEL_PATTERNS } from './patterns';

/**
 * 詳細な文字数カウント結果を表すインターフェース。
 */
export interface DetailedCountResult {
  // 基本メトリクス
  rawLength: number;               // 単純な text.length (ルビ記号や改行、空白すべてを含む)
  charCount: number;               // ルビ・記号・空白類を除外した文字数（カクヨム準拠、基本文字数）
  charCountWithSpaces: number;     // ルビ・記号を除外し、空白類を含めた文字数（改行含む）
  lineCount: number;               // 総行数

  // 空白・改行の内訳
  spaces: {
    halfWidth: number;             // 半角スペース数
    fullWidth: number;             // 全角スペース数
    total: number;                 // スペースの総数
  };
  newlines: number;                // 改行コードの数

  // セリフと地の文
  dialogue: {
    charCount: number;             // セリフの文字数（空白・改行除外、基本）
    charCountWithSpaces: number;   // セリフの文字数（空白・改行含む）
    lineCount: number;             // セリフの行数
  };
  narrative: {
    charCount: number;             // 地の文の文字数（空白・改行除外、基本）
    charCountWithSpaces: number;   // 地の文の文字数（空白・改行含む）
    lineCount: number;             // 地の文の行数
  };

  // 原稿用紙換算 (400字詰め等)
  manuscriptSheets: number;        // 換算枚数 (小数)
}

/**
 * カウントオプションのインターフェース。
 */
export interface CountOptions {
  manuscriptCharsPerLine?: number;  // 原稿用紙の1行あたりの文字数 (デフォルト: 20)
  manuscriptLinesPerSheet?: number; // 原稿用紙の1枚あたりの行数 (デフォルト: 20)
}

/**
 * 空のカウント結果を返します。
 */
const createEmptyResult = (): DetailedCountResult => ({
  rawLength: 0,
  charCount: 0,
  charCountWithSpaces: 0,
  lineCount: 0,
  spaces: {
    halfWidth: 0,
    fullWidth: 0,
    total: 0,
  },
  newlines: 0,
  dialogue: {
    charCount: 0,
    charCountWithSpaces: 0,
    lineCount: 0,
  },
  narrative: {
    charCount: 0,
    charCountWithSpaces: 0,
    lineCount: 0,
  },
  manuscriptSheets: 0,
});

/**
 * 詳細な文字数カウントメトリクスを算出します。
 * ルビや記号は常に除外してカウントします。
 * 
 * @param text 執筆された原稿のテキスト
 * @param options カウントオプション (原稿用紙換算設定など)
 */
export function countCharacters(text: string, options: CountOptions = {}): DetailedCountResult {
  if (!text) {
    return createEmptyResult();
  }

  const charsPerLine = options.manuscriptCharsPerLine || 20;
  const linesPerSheet = options.manuscriptLinesPerSheet || 20;

  // 1. 改行コードの正規化 (\r\n -> \n) を行う。
  // ただし rawLength は元のテキストの長さを保持する。
  const rawLength = text.length;
  const normalizedText = text.replace(/\r\n/g, '\n');

  // 空白・改行の単純カウント
  const halfWidthSpaces = (normalizedText.match(NOVEL_PATTERNS.HALF_WIDTH_SPACE) || []).length;
  const fullWidthSpaces = (normalizedText.match(NOVEL_PATTERNS.FULL_WIDTH_SPACE) || []).length;
  const newlines = (normalizedText.match(NOVEL_PATTERNS.NEWLINE) || []).length;

  // ルビとルビ記号を常に除外した基本テキストを作成
  const textWithoutRuby = stripRuby(normalizedText);

  // 2. セリフと地の文の抽出・カウント
  let dialogueChars = 0;
  let dialogueCharsWithSpaces = 0;
  let dialogueLines = 0;
  let narrativeChars = 0;
  let narrativeCharsWithSpaces = 0;
  let narrativeLines = 0;

  // 原文の行でループを回し、セリフか地の文かを判定
  const originalLines = normalizedText.split('\n');
  
  // ルビなしテキストの各行を取得（原文と1対1で対応）
  const rubyStrippedLines = textWithoutRuby.split('\n');

  originalLines.forEach((line, index) => {
    // 簡易的なセリフ判定: 原文の行頭がカギ括弧系（「 または 『）であるか
    const isDialogueLine = NOVEL_PATTERNS.DIALOGUE_LINE_START.test(line);
    
    const strippedLine = rubyStrippedLines[index] || '';
    
    // 空白類を完全に除外した文字列
    const cleanLine = stripWhitespace(strippedLine);
    
    // 空白類を含む文字数（行末の改行は含めず、その行の中の文字数）
    const lineCharsWithSpaces = strippedLine.length;

    if (isDialogueLine) {
      dialogueChars += cleanLine.length;
      dialogueCharsWithSpaces += lineCharsWithSpaces;
      dialogueLines++;
    } else {
      narrativeChars += cleanLine.length;
      narrativeCharsWithSpaces += lineCharsWithSpaces;
      narrativeLines++;
    }
  });

  // 改行コード自体の数をセリフ/地の文の「空白・改行含む」カウントに分配
  originalLines.forEach((line, index) => {
    if (index < originalLines.length - 1) {
      const isDialogueLine = NOVEL_PATTERNS.DIALOGUE_LINE_START.test(line);
      if (isDialogueLine) {
        dialogueCharsWithSpaces += 1; // 改行コード分
      } else {
        narrativeCharsWithSpaces += 1; // 改行コード分
      }
    }
  });

  // 3. 全体文字数の計算
  // 基本文字数（ルビ除外、空白・改行除外）
  const charCount = stripWhitespace(textWithoutRuby).length;
  // 空白・改行含む文字数（ルビ除外、空白・改行含む）
  const charCountWithSpaces = textWithoutRuby.length;

  // 4. 原稿用紙換算（全角・半角スペースや改行による行消費を考慮）
  let totalLinesConsumed = 0;
  rubyStrippedLines.forEach(line => {
    const lineLen = line.length;
    // 改行により最低でも1行消費するが、空行でない場合は文字数による行消費も考慮する
    totalLinesConsumed += lineLen === 0 ? 1 : Math.ceil(lineLen / charsPerLine);
  });
  const manuscriptSheets = totalLinesConsumed / linesPerSheet;

  return {
    rawLength,
    charCount,
    charCountWithSpaces,
    lineCount: originalLines.length,
    spaces: {
      halfWidth: halfWidthSpaces,
      fullWidth: fullWidthSpaces,
      total: halfWidthSpaces + fullWidthSpaces,
    },
    newlines,
    dialogue: {
      charCount: dialogueChars,
      charCountWithSpaces: dialogueCharsWithSpaces,
      lineCount: dialogueLines,
    },
    narrative: {
      charCount: narrativeChars,
      charCountWithSpaces: narrativeCharsWithSpaces,
      lineCount: narrativeLines,
    },
    manuscriptSheets,
  };
}
