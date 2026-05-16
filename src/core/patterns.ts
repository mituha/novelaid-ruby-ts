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

  /**
   * Monarch (Monaco Editor) 用のパターン
   */
  MONARCH: {
    RUBY_PIPE: /[|｜]([^|｜\n《》]+)《([^《》\n]+)》/,
    RUBY_KANJI: /([々〇\u4e00-\u9fcf\u3400-\u4dbf]+)《([^《》\n]+)》/,
    BOUTEN: /《《[^》]*》》/,
  },
};

/**
 * セリフに関する正規表現パターン
 */
export const DIALOGUE_PATTERNS = {
  /**
   * セリフ（鉤括弧）: 「セリフ」
   */
  DIALOGUE: /「(.*?)」/g,

  /**
   * セリフ（二重鉤括弧）: 『セリフ』
   */
  DIALOGUE_DOUBLE: /『(.*?)』/g,

  /**
   * Monarch (Monaco Editor) 用のパターン
   */
  MONARCH: {
    DIALOGUE_START: /「/,
    DIALOGUE_END: /」/,
    DIALOGUE_DOUBLE_START: /『/,
    DIALOGUE_DOUBLE_END: /』/,
  },
};

/**
 * 小説特有の記法を統合した正規表現パターン
 */
export const NOVEL_PATTERNS = {
  // MONARCH 以外のプロパティを統合
  RUBY_WITH_PIPE: RUBY_PATTERNS.RUBY_WITH_PIPE,
  RUBY_WITHOUT_PIPE: RUBY_PATTERNS.RUBY_WITHOUT_PIPE,
  BOUTEN: RUBY_PATTERNS.BOUTEN,
  DIALOGUE: DIALOGUE_PATTERNS.DIALOGUE,
  DIALOGUE_DOUBLE: DIALOGUE_PATTERNS.DIALOGUE_DOUBLE,

  /**
   * 全角スペース: \u3000
   */
  FULL_WIDTH_SPACE: /\u3000/g,
};

/**
 * Monaco Editor (Monarch) 用のトークナイザ定義で使いやすい形式
 * 各機能別パターンの MONARCH 定義を統合しています。
 */
export const NOVEL_MONARCH_PATTERNS = {
  ...RUBY_PATTERNS.MONARCH,
  ...DIALOGUE_PATTERNS.MONARCH,
};
