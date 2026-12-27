import { useMemo, useRef, useState } from "react";

// Backend API base. Change in .env with VITE_API_URL if needed.
const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default function App() {
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState(0);
  const [fileName, setFileName] = useState("No file loaded");
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState("report");
  const [chartType, setChartType] = useState("bar");
  const [preview, setPreview] = useState([]);
  const [types, setTypes] = useState({});
  const [notice, setNotice] = useState("Upload a CSV or Excel file to get started.");
  const fileRef = useRef(null);

  const chart = useMemo(() => {
    const source = result?.chart;
    if (!source || !Array.isArray(source.labels) || !Array.isArray(source.values)) return null;
    const points = source.labels.map((label, index) => ({ label: String(label), value: Number(source.values[index]) }))
      .filter((point) => Number.isFinite(point.value));
    return points.length ? points : null;
  }, [result]);

  const max = useMemo(
    () => (chart ? Math.max(...chart.map((point) => point.value), 1) : 1),
    [chart]
  );

  async function upload(file) {
    if (!file) return;
    setBusy(true);
    setResult(null);
    setColumns([]); setPreview([]); setTypes({}); setRows(0); setFileName("No file loaded");
    setNotice(`Uploading ${file.name}...`);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(`${API}/upload`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.detail || data.error || "Upload failed");
      setColumns(data.columns || []); setPreview(data.preview || []); setTypes(data.types || {});
      setRows(data.rows || 0);
      setFileName(file.name);
      setResult(null);
      setNotice(`${file.name} loaded: ${data.rows} rows. Updating the answer and visualization...`);

      if (question.trim()) {
        const answerRes = await fetch(`${API}/ask`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question }),
        });
        const answerData = await answerRes.json();
        if (!answerRes.ok || answerData.error) throw new Error(answerData.error || "Could not analyze uploaded data");
        setResult(answerData);
        setNotice(`${file.name} loaded: ${data.rows} rows. Answer and visualization updated.`);
      } else {
        setNotice(`${file.name} loaded: ${data.rows} rows. Enter a question to create an answer and visualization.`);
      }
    } catch (e) {
      setNotice(`Could not upload or analyze ${file.name}: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function ask() {
    if (busy) return;
    if (!question.trim()) return;
    if (!columns.length) {
      setNotice("Upload a file before asking a question.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`${API}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.detail || data.error || "Could not answer this question");
      setResult(data);
      setNotice("Answer ready.");
    } catch (e) {
      setNotice(`Could not get an answer: ${e.message}`);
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
          <button onClick={() => setView("report")}>Visualizations</button>
          <button onClick={() => setView("report")}>Report</button>
        </nav>
        <div className="top-right">{fileName}</div>
        <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" hidden
          onChange={(e) => { upload(e.target.files[0]); e.target.value = ""; }} />
      </header>

      <div className="body">
        <aside className="rail">
          <button className={`rail-btn ${view === "report" ? "active" : ""}`} title="Report" aria-label="Report" onClick={() => setView("report")}><RailIcon type="report" /></button>
          <button className={`rail-btn ${view === "data" ? "active" : ""}`} title="Data" aria-label="Data" onClick={() => setView("data")}><RailIcon type="data" /></button>
          <button className={`rail-btn ${view === "model" ? "active" : ""}`} title="Model" aria-label="Model" onClick={() => setView("model")}><RailIcon type="model" /></button>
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

          {view === "data" && (<section className="cards"><article className="card wide"><h3>Data: {fileName} ({rows} rows)</h3>{preview.length ? (<table><thead><tr>{columns.map(c => <th key={c}>{c}</th>)}</tr></thead><tbody>{preview.map((r, i) => <tr key={i}>{columns.map(c => <td key={c}>{r[c]}</td>)}</tr>)}</tbody></table>) : <p>Upload a CSV first, preview will appear here.</p>}</article></section>)}
          {view === "model" && (<section className="cards"><article className="card wide"><h3>Data model: {fileName}</h3><ul className="fields">{columns.map(c => <li key={c}><span className="field-mark" aria-hidden="true" />{c} <span>({types[c] || "text"})</span></li>)}</ul><p>{rows} rows, {columns.length} columns. One table model, questions run as SQL on this table.</p></article></section>)}
          {view === "report" && (<section className="cards">
            <article className="card kpi">
              <h3>Answer</h3>
              <p className="big">{result?.value ?? "-"}</p>
              <p>{result?.answer || (columns.length ? "Ask a question about the uploaded data." : "Upload a file to see an answer.")}</p>
            </article>
            <article className="card kpi">
              <h3>Rows</h3>
              <p className="big">{rows}</p>
              <p>{columns.length} columns in {fileName}</p>
            </article>
            <article className="card wide">
              <h3>{chartType[0].toUpperCase() + chartType.slice(1)} visualization</h3>
              {chart ? <Chart data={chart} type={chartType} max={max} /> : <p>{columns.length ? "No chart data for this answer. Ask a question that groups values by a category." : "Upload a file to create a visualization."}</p>}
            </article>
            <article className="card wide">
              <h3>Report</h3>
              <p>{result?.report || result?.answer || (columns.length ? "Ask a question to create a report." : "Upload a file to create a report.")}</p>
              <button className="pane-btn" onClick={() => {
                const blob = new Blob([`DataPilot Report\n\n${result?.answer || ""}\n\n${result?.report || ""}\n\nSQL: ${result?.sql || ""}`], { type: "text/plain" });
                const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "datapilot-report.txt"; a.click();
              }}>Download report</button>
              {result?.sql && <code>{result.sql}</code>}
            </article>
          </section>)}
        </main>

        <aside className="pane">
          <h3>Visualizations</h3>
          <div className="viz-grid">
            {[["bar", "Bar"], ["line", "Line"], ["pie", "Pie"]].map(([type, label]) => (
              <button key={type} type="button" aria-pressed={chartType === type} className={`viz ${chartType === type ? "active" : ""}`} onClick={() => { setChartType(type); setView("report"); }}>
                <ChartTypeIcon type={type} /><span>{label}</span>
              </button>
            ))}
          </div>
          <h3>Fields</h3>
          <ul className="fields">
            {columns.map((c) => <li key={c}><span className="field-mark" aria-hidden="true" />{c}</li>)}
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

function RailIcon({ type }) {
  const common = { className: "rail-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, focusable: false };
  if (type === "report") return <svg {...common}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>;
  if (type === "data") return <svg {...common}><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7" /></svg>;
  return <svg {...common}><path d="M4 5h16M7 5v5l5 4v5M17 5v5l-5 4" /><circle cx="7" cy="4" r="1.5" fill="currentColor" /><circle cx="17" cy="4" r="1.5" fill="currentColor" /></svg>;
}

function ChartTypeIcon({ type }) {
  const common = { className: "viz-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, focusable: false };
  if (type === "bar") return <svg {...common}><path d="M4 20V11h4v9M10 20V4h4v16M16 20v-7h4v7M3 20h18" /></svg>;
  if (type === "line") return <svg {...common}><path d="M3 18 9 12l4 3 8-9" /><circle cx="3" cy="18" r="1.5" fill="currentColor" /><circle cx="9" cy="12" r="1.5" fill="currentColor" /><circle cx="13" cy="15" r="1.5" fill="currentColor" /><circle cx="21" cy="6" r="1.5" fill="currentColor" /></svg>;
  return <svg {...common}><path d="M11 3a9 9 0 1 0 10 10H11V3Z" /><path d="M14 3.5V9h5.5A9 9 0 0 0 14 3.5Z" /></svg>;
}

function Chart({ data, type, max }) {
  const colors = ["#118dff", "#f2c811", "#e66c37", "#8764b8", "#32a06b", "#e044a7", "#6b7280"];
  if (type === "pie") {
    const total = data.reduce((sum, point) => sum + Math.max(0, point.value), 0);
    if (total <= 0) return <p>Pie charts need at least one positive value.</p>;
    let angle = 0;
    const slices = data.map((point, index) => {
      const start = angle;
      angle += Math.max(0, point.value) / total * 360;
      return { ...point, start, end: angle, color: colors[index % colors.length], percent: Math.round(Math.max(0, point.value) / total * 100) };
    }).filter((slice) => slice.end > slice.start);
    const polar = (degrees) => { const radians = (degrees - 90) * Math.PI / 180; return [100 + 82 * Math.cos(radians), 100 + 82 * Math.sin(radians)]; };
    const pathFor = (start, end) => {
      if (end - start >= 359.999) return "M 100 18 A 82 82 0 1 1 99.99 18 Z";
      const [x1, y1] = polar(start); const [x2, y2] = polar(end);
      return `M 100 100 L ${x1} ${y1} A 82 82 0 ${end - start > 180 ? 1 : 0} 1 ${x2} ${y2} Z`;
    };
    return <div className="pie-layout"><svg className="pie-chart" viewBox="0 0 200 200" role="img" aria-label="Pie chart of values by category">
      {slices.map((slice) => <path key={`${slice.label}-${slice.start}`} d={pathFor(slice.start, slice.end)} fill={slice.color}><title>{slice.label}: {slice.value} ({slice.percent}%)</title></path>)}
    </svg><ul className="chart-legend">{slices.map((slice) => <li key={`${slice.label}-${slice.start}`}><span className="legend-swatch" style={{ background: slice.color }} />{slice.label}<strong>{slice.value} ({slice.percent}%)</strong></li>)}</ul></div>;
  }
  if (type === "line") {
    const width = 700; const height = 240; const pad = { top: 26, right: 24, bottom: 50, left: 48 };
    const min = Math.min(0, ...data.map((point) => point.value)); const range = max - min || 1;
    const x = (index) => data.length === 1 ? width / 2 : pad.left + index * (width - pad.left - pad.right) / (data.length - 1);
    const y = (value) => height - pad.bottom - (value - min) / range * (height - pad.top - pad.bottom);
    const line = data.map((point, index) => `${index ? "L" : "M"} ${x(index)} ${y(point.value)}`).join(" ");
    return <div className="line-wrap"><svg className="line-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Line chart of values by category">
      <line x1={pad.left} y1={height - pad.bottom} x2={width - pad.right} y2={height - pad.bottom} className="chart-axis" />
      <line x1={pad.left} y1={pad.top} x2={pad.left} y2={height - pad.bottom} className="chart-axis" />
      <path d={line} className="line-path" />
      {data.map((point, index) => <g key={`${point.label}-${index}`}><circle cx={x(index)} cy={y(point.value)} r="5" className="line-point"><title>{point.label}: {point.value}</title></circle><text x={x(index)} y={height - 16} textAnchor="middle" className="chart-label">{point.label.length > 14 ? `${point.label.slice(0, 12)}…` : point.label}</text><text x={x(index)} y={y(point.value) - 10} textAnchor="middle" className="chart-value">{point.value}</text></g>)}
    </svg></div>;
  }
  return <div className="bars" role="img" aria-label="Bar chart of values by category">{data.map((point, index) => (
    <div className="bar-col" key={`${point.label}-${index}`} title={`${point.label}: ${point.value}`}>
      <span className="bar-value">{point.value}</span><div className="bar" style={{ height: `${Math.max(2, (point.value / max) * 160)}px`, background: colors[index % colors.length] }} /><span className="bar-label">{point.label}</span>
    </div>
  ))}</div>;
}
