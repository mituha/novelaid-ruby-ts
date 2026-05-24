import { describe, it, expect } from 'vitest';
import { countCharacters, stripWhitespace } from '../index';

describe('novelaid-ruby counter logic', () => {
  it('should return empty result for empty input', () => {
    const result = countCharacters('');
    expect(result.rawLength).toBe(0);
    expect(result.charCount).toBe(0);
    expect(result.charCountWithSpaces).toBe(0);
    expect(result.lineCount).toBe(0);
    expect(result.spaces.total).toBe(0);
    expect(result.newlines).toBe(0);
    expect(result.dialogue.charCount).toBe(0);
    expect(result.narrative.charCount).toBe(0);
    expect(result.manuscriptSheets).toBe(0);
  });

  it('should count simple text correctly', () => {
    // 6文字
    const result = countCharacters('あいうえおか');
    expect(result.rawLength).toBe(6);
    expect(result.charCount).toBe(6);
    expect(result.charCountWithSpaces).toBe(6);
    expect(result.lineCount).toBe(1);
    expect(result.spaces.total).toBe(0);
    expect(result.newlines).toBe(0);
    expect(result.narrative.charCount).toBe(6);
    expect(result.narrative.lineCount).toBe(1);
    expect(result.dialogue.charCount).toBe(0);
    expect(result.dialogue.lineCount).toBe(0);
  });

  it('should exclude ruby syntax and markers', () => {
    // 「|親文字《ルビ》」 -> 親文字 (3文字)
    // 「漢字《かんじ》」 -> 漢字 (2文字)
    // 「《《強調》》」 -> 強調 (2文字)
    // 合計: 3 + 2 + 2 = 7文字
    const input = '|親文字《ルビ》漢字《かんじ》《《強調》》';
    const result = countCharacters(input);
    expect(result.charCount).toBe(7);
    expect(result.charCountWithSpaces).toBe(7);
    expect(result.rawLength).toBe(input.length);
  });

  it('should distinguish spaces and newlines', () => {
    // テキスト: 「あいう えお\nかきく\u3000けこ」
    // 半角スペース: 1
    // 全角スペース: 1
    // 改行: 1
    // 基本文字数: あいうえおかきくけこ (10文字)
    // 空白・改行含む文字数: あいう えお\nかきく\u3000けこ (13文字)
    const input = 'あいう えお\nかきく\u3000けこ';
    const result = countCharacters(input);

    expect(result.charCount).toBe(10);
    expect(result.charCountWithSpaces).toBe(13); // ' ' (1) + '\n' (1) + '\u3000' (1) で +3
    expect(result.spaces.halfWidth).toBe(1);
    expect(result.spaces.fullWidth).toBe(1);
    expect(result.spaces.total).toBe(2);
    expect(result.newlines).toBe(1);
    expect(result.lineCount).toBe(2);
  });

  it('should handle Windows style CRLF correctly', () => {
    const input = 'あいう\r\nえお';
    const result = countCharacters(input);
    expect(result.newlines).toBe(1);
    expect(result.lineCount).toBe(2);
    expect(result.charCount).toBe(5);
    expect(result.charCountWithSpaces).toBe(6); // 'あいう\nえお' と同じ扱いになるため
  });

  it('should split dialogue and narrative correctly', () => {
    // 1行目: 地の文: 「ある日のこと。」 (7文字)
    // 2行目: セリフ: 「「こんにちは」と彼は言った。」 -> 行頭が「なので行全体がセリフ扱い
    //       セリフ本文: 「こんにちは」と彼は言った。
    //       ルビあり: 「|こんにちは《挨拶》」
    //       ルビ除外後: 「こんにちは」と彼は言った。 (14文字)
    // 3行目: 地の文: 「  『なるほど』」 -> 行頭にスペースがあっても『で始まればセリフ
    //       ルビ除外後:   『なるほど』 (8文字、スペース2つ含む)
    //       基本文字数（スペース除外）: 『なるほど』 (6文字)
    const input = 'ある日のこと。\n「|こんにちは《挨拶》」と彼は言った。\n  『なるほど』';
    const result = countCharacters(input);

    // 地の文: 1行目 (7文字)
    // セリフ: 2行目 (14文字) + 3行目 (8文字、スペース除く6文字)
    // よって、
    // 地の文基本: 7文字
    // セリフ基本: 14 + 6 = 20文字
    // 全体基本: 7 + 20 = 27文字
    expect(result.charCount).toBe(27);

    // セリフカウント
    expect(result.dialogue.lineCount).toBe(2);
    expect(result.dialogue.charCount).toBe(20);
    // 2行目の文字数 (14) + 改行コード (1) + 3行目の文字数 (8) = 23
    expect(result.dialogue.charCountWithSpaces).toBe(23);

    // 地の文カウント
    expect(result.narrative.lineCount).toBe(1);
    expect(result.narrative.charCount).toBe(7);
    // 1行目の文字数 (7) + 改行コード (1) = 8
    expect(result.narrative.charCountWithSpaces).toBe(8);
  });

  it('should calculate manuscript sheets correctly', () => {
    // デフォルト: 20文字×20行 = 400文字
    // 1行目: 10文字 -> 1行消費
    // 2行目: 35文字 -> 2行消費 (35 / 20 = 1.75 -> 2)
    // 3行目: 0文字 (空行) -> 1行消費
    // 合計消費行数: 1 + 2 + 1 = 4行
    // 換算枚数: 4 / 20 = 0.2枚
    const input = 'あいうえおかきくけ\nあいうえおかきくけこあいうえおかきくけこあいうえおかきくけこあいうえお\n';
    const result = countCharacters(input);
    expect(result.manuscriptSheets).toBe(0.2);
  });

  it('should calculate manuscript sheets with custom options', () => {
    // オプション: 1行 10文字, 1枚 5行
    // 1行目: 15文字 -> 2行消費
    // 2行目: 5文字 -> 1行消費
    // 合計消費行数: 3行
    // 換算枚数: 3 / 5 = 0.6枚
    const input = 'あいうえおかきくけこあいうえお\nあいうえお';
    const result = countCharacters(input, {
      manuscriptCharsPerLine: 10,
      manuscriptLinesPerSheet: 5,
    });
    expect(result.manuscriptSheets).toBe(0.6);
  });

  describe('stripWhitespace', () => {
    it('should remove all half-width spaces, full-width spaces, and newlines', () => {
      const input = 'あいう えお\nかきく\u3000けこ\r\nさしす\tせそ';
      const result = stripWhitespace(input);
      expect(result).toBe('あいうえおかきくけこさしすせそ');
    });

    it('should return empty string for empty input', () => {
      expect(stripWhitespace('')).toBe('');
    });
  });
});
