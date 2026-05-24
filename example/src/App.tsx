import { useState, useMemo } from 'react';
import { transformToHtml, stripRuby, extractRubyText, countCharacters } from 'novelaid-ruby';
import { SAMPLES } from './samples';
import './App.css';

function App() {
  const [input, setInput] = useState(SAMPLES[3].content);

  const htmlOutput = useMemo(() => transformToHtml(input), [input]);
  const plainText = useMemo(() => stripRuby(input), [input]);
  const rubyOnly = useMemo(() => extractRubyText(input), [input]);
  const metrics = useMemo(() => countCharacters(input), [input]);

  return (
    <div className="playground-container">
      <header className="playground-header">
        <h1>novelaid-ruby Playground</h1>
        <p>小説用ルビ・傍点処理ライブラリの動作確認用デモ</p>
      </header>

      <main className="playground-main">
        <section className="input-section">
          <div className="section-header">
            <h2>Input</h2>
            <div className="sample-buttons">
              {SAMPLES.map((sample, i) => (
                <button 
                  key={i} 
                  onClick={() => setInput(sample.content)}
                  title={sample.content}
                >
                  {sample.title}
                </button>
              ))}
            </div>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="小説のテキストを入力してください..."
            className="input-textarea"
          />
        </section>

        <section className="output-section">
          <h2>Preview</h2>
          <div 
            className="preview-box"
            dangerouslySetInnerHTML={{ __html: htmlOutput.replace(/\n/g, '<br />') }}
          />

          <h2>Word Count Metrics</h2>
          <div className="metrics-panel">
            <div className="metric-card">
              <span className="metric-label">基本文字数 (空白除外)</span>
              <span className="metric-value">{metrics.charCount.toLocaleString()}</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">文字数 (空白・改行込)</span>
              <span className="metric-value">{metrics.charCountWithSpaces.toLocaleString()}</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">原稿用紙換算</span>
              <span className="metric-value">{metrics.manuscriptSheets.toFixed(2)} 枚</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">総行数</span>
              <span className="metric-value">{metrics.lineCount.toLocaleString()} 行</span>
            </div>
          </div>

          <div className="detail-metrics-grid">
            <div className="detail-card">
              <h3>セリフと地の文</h3>
              <table className="metrics-table">
                <thead>
                  <tr>
                    <th>分類</th>
                    <th>文字数 (基本)</th>
                    <th>文字数 (空白込)</th>
                    <th>行数</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="dialogue-label">セリフ</td>
                    <td>{metrics.dialogue.charCount.toLocaleString()}</td>
                    <td>{metrics.dialogue.charCountWithSpaces.toLocaleString()}</td>
                    <td>{metrics.dialogue.lineCount.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td className="narrative-label">地の文</td>
                    <td>{metrics.narrative.charCount.toLocaleString()}</td>
                    <td>{metrics.narrative.charCountWithSpaces.toLocaleString()}</td>
                    <td>{metrics.narrative.lineCount.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="detail-card">
              <h3>空白・改行内訳</h3>
              <div className="breakdown-list">
                <div className="breakdown-item">
                  <span>半角スペース:</span>
                  <strong>{metrics.spaces.halfWidth}</strong>
                </div>
                <div className="breakdown-item">
                  <span>全角スペース:</span>
                  <strong>{metrics.spaces.fullWidth}</strong>
                </div>
                <div className="breakdown-item">
                  <span>改行コード:</span>
                  <strong>{metrics.newlines}</strong>
                </div>
                <div className="breakdown-item">
                  <span>RAWテキスト長:</span>
                  <strong>{metrics.rawLength.toLocaleString()}</strong>
                </div>
              </div>
            </div>
          </div>

          <h2>Data</h2>
          <div className="data-grid">
            <div className="data-item">
              <h3>HTML Output</h3>
              <code>{htmlOutput}</code>
            </div>
            <div className="data-item">
              <h3>Plain Text (Stripped)</h3>
              <p>{plainText}</p>
            </div>
            <div className="data-item">
              <h3>Ruby Only</h3>
              <p>{rubyOnly || '(なし)'}</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="playground-footer">
        <p>&copy; 2026 novelaid project</p>
      </footer>
    </div>
  );
}

export default App;
