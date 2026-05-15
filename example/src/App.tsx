import { useState, useMemo } from 'react';
import { transformToHtml, stripRuby, extractRubyText } from 'novelaid-ruby';
import { SAMPLES } from './samples';
import './App.css';

function App() {
  const [input, setInput] = useState(SAMPLES[3].content);

  const htmlOutput = useMemo(() => transformToHtml(input), [input]);
  const plainText = useMemo(() => stripRuby(input), [input]);
  const rubyOnly = useMemo(() => extractRubyText(input), [input]);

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
