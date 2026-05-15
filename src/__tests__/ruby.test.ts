import { describe, it, expect } from 'vitest';
import { transformToHtml, stripRuby, extractRubyText } from '../index';

describe('novelaid-ruby core logic', () => {
  describe('transformToHtml', () => {
    it('should transform ruby with pipe correctly', () => {
      const input = '|親文字《ルビ》';
      expect(transformToHtml(input)).toBe('<ruby>親文字<rt>ルビ</rt></ruby>');
    });

    it('should transform ruby with full-width pipe correctly', () => {
      const input = '｜親文字《ルビ》';
      expect(transformToHtml(input)).toBe('<ruby>親文字<rt>ルビ</rt></ruby>');
    });

    it('should transform kanji ruby without pipe correctly', () => {
      const input = '漢字《かんじ》';
      expect(transformToHtml(input)).toBe('<ruby>漢字<rt>かんじ</rt></ruby>');
    });

    it('should transform mixed kanji (including symbols like 々) correctly', () => {
      const input = '日々《ひび》、〇〇《まるまる》';
      expect(transformToHtml(input)).toBe('<ruby>日々<rt>ひび</rt></ruby>、<ruby>〇〇<rt>まるまる</rt></ruby>');
    });

    it('should transform bouten correctly', () => {
      const input = '《《強調》》';
      expect(transformToHtml(input)).toBe('<span class="bouten">強調</span>');
    });

    it('should handle multiple mixed syntaxes in one line', () => {
      const input = '|運命《デスティニー》の《《鍵》》を手にした漢字《かんじ》。';
      const expected = '<ruby>運命<rt>デスティニー</rt></ruby>の<span class="bouten">鍵</span>を手にした<ruby>漢字<rt>かんじ</rt></ruby>。';
      expect(transformToHtml(input)).toBe(expected);
    });

    it('should return empty string for empty input', () => {
      expect(transformToHtml('')).toBe('');
    });
  });

  describe('stripRuby', () => {
    it('should remove ruby and keep parent characters', () => {
      const input = '|親文字《ルビ》と漢字《かんじ》';
      expect(stripRuby(input)).toBe('親文字と漢字');
    });

    it('should remove bouten and keep content', () => {
      const input = '《《強調》》されたテキスト';
      expect(stripRuby(input)).toBe('強調されたテキスト');
    });
  });

  describe('extractRubyText', () => {
    it('should extract only ruby text', () => {
      const input = '|親文字《ルビ》と漢字《かんじ》';
      expect(extractRubyText(input)).toBe('ルビ かんじ');
    });

    it('should return empty string if no ruby found', () => {
      const input = 'ルビのないテキスト。《《傍点はある》》';
      expect(extractRubyText(input)).toBe('');
    });
  });
});
