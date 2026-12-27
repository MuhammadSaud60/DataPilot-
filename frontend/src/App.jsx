import { useMemo, useRef, useState } from "react";

// Backend API base. Change in .env with VITE_API_URL if needed.
const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const SAMPLE = {
  answer: "3 results found. Highest is Lahore: 21000",
  value: 21000,
  chart: { type: "bar", labels: ["Karachi", "Lahore", "Islamabad"], values: [20000, 21000, 20000] },
  sql: "SELECT city, SUM(sales) AS total FROM data GROUP BY city",
  report: "Karachi: 20000; Lahore: 21000; Islamabad: 20000",
  error: null,
};

export default function App() {
  const [columns, setColumns] = useState(["city", "sales"]);
  const [rows, setRows] = useState(4);
  const [fileName, setFileName] = useState("sales.csv");
  const [question, setQuestion] = useState("total sales by city");
  const [result, setResult] = useState(SAMPLE);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("Sample data loaded. Upload a file or connect a database to use your own data.");
  const fileRef = useRef(null);

  const max = useMemo(
    () => (result?.chart ? Math.max(...result.chart.values, 1) : 1),
    [result]
  );

  async function upload(file) {
    if (!file) return;
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(`${API}/upload`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Upload failed");
      setColumns(data.columns || []);
      setRows(data.rows || 0);
      setFileName(file.name);
      setNotice(`${file.name} loaded: ${data.rows} rows.`);
    } catch (e) {
      setNotice(`Backend not reachable (${e.message}). Start the backend, then upload again.`);
    } finally {
      setBusy(false);
    }
  }

  async function ask() {
    if (!question.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(`${API}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      setResult(data);
      setNotice(data.error ? data.error : "Answer ready.");
    } catch (e) {
      setNotice(`Backend not reachable (${e.message}). Showing the sample result.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand"><span className="logo">DP</span> DataPilot</div>
        <nav className="ribbon">
          <button onClick={() => fileRef.current?.click()}>Get data</button>
          <button onClick={ask}>Ask AI</button>
          <button>Visualizations</button>
          <button>Report</button>
        </nav>
        <div className="top-right">{fileName}</div>
        <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" hidden
          onChange={(e) => upload(e.target.files[0])} />
      </header>

      <div className="body">
        <aside className="rail">
          <button className="rail-btn active" title="Report">▦</button>
          <button className="rail-btn" title="Data">▤</button>
          <button className="rail-btn" title="Model">⬡</button>
        </aside>

        <main className="canvas">
          <div className="askbar">
            <input value={question} onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && ask()}
              placeholder="Ask about your data, for example: total sales by city" />
            <button className="primary" onClick={ask} disabled={busy}>
              {busy ? "Working..." : "Ask"}
            </button>
          </div>
          <p className="notice">{notice}</p>

          <section className="cards">
            <article className="card kpi">
              <h3>Answer</h3>
              <p className="big">{result?.value ?? "-"}</p>
              <p>{result?.answer || "Ask a question to see the answer."}</p>
            </article>
            <article className="card kpi">
              <h3>Rows</h3>
              <p className="big">{rows}</p>
              <p>{columns.length} columns in {fileName}</p>
            </article>
            <article className="card wide">
              <h3>Visualization</h3>
              {result?.chart ? (
                <div className="bars">
                  {result.chart.labels.map((label, i) => (
                    <div className="bar-col" key={label}>
                      <span className="bar-value">{result.chart.values[i]}</span>
                      <div className="bar" style={{ height: `${(result.chart.values[i] / max) * 160}px` }} />
                      <span className="bar-label">{label}</span>
                    </div>
                  ))}
                </div>
              ) : <p>No chart for this answer.</p>}
            </article>
            <article className="card wide">
              <h3>Report</h3>
              <p>{result?.report || "The report will appear here."}</p>
              {result?.sql && <code>{result.sql}</code>}
            </article>
          </section>
        </main>

        <aside className="pane">
          <h3>Visualizations</h3>
          <div className="viz-grid">
            {["▥", "▦", "◔", "◑", "▤", "⬢"].map((icon) => (
              <button key={icon} className="viz">{icon}</button>
            ))}
          </div>
          <h3>Fields</h3>
          <ul className="fields">
            {columns.map((c) => <li key={c}>▦ {c}</li>)}
          </ul>
          <h3>Data</h3>
          <button className="pane-btn" onClick={() => fileRef.current?.click()}>
            Upload CSV / Excel
          </button>
          <button className="pane-btn">Connect PostgreSQL</button>
        </aside>
      </div>

      <footer className="pages">
        <button className="page active">Page 1</button>
        <button className="page">+</button>
      </footer>
    </div>
  );
}
