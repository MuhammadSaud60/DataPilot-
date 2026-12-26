"""
DataPilot - LLM layer

Flow:
- the user uploads data or connects a database, giving a DataFrame
- only columns, types and a small sample go to the LLM, never all data
- the LLM writes one SELECT SQL query
- we run the query on the data ourselves, the LLM never invents numbers
  so the answer stays correct
- the result becomes the answer, chart data and a short report

No chunking or embedding here, this is tabular data.
Those belong to PDF/document question answering.

Keep the key in .env, never in code:
LLM_API_KEY=...
LLM_BASE_URL=https://api.groq.com/openai/v1   (optional)
LLM_MODEL=llama-3.3-70b-versatile             (optional)
"""

import json
import os
import re
import sqlite3
import urllib.request


def llm_available():
    return bool(os.getenv("LLM_API_KEY"))


def _ask_llm(prompt):
    base = os.getenv("LLM_BASE_URL", "https://api.groq.com/openai/v1")
    model = os.getenv("LLM_MODEL", "llama-3.3-70b-versatile")
    body = json.dumps(
        {
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0,
        }
    ).encode()
    req = urllib.request.Request(
        base.rstrip("/") + "/chat/completions",
        data=body,
        headers={
            "Content-Type": "application/json",
            "Authorization": "Bearer " + os.getenv("LLM_API_KEY", ""),
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read())
    return data["choices"][0]["message"]["content"]


def _clean_sql(text):
    text = re.sub(r"```(?:sql)?", "", text).strip()
    match = re.search(r"SELECT\b.*", text, re.IGNORECASE | re.DOTALL)
    if not match:
        raise ValueError("The LLM did not return SQL")
    sql = match.group(0).strip().rstrip(";")
    # One SELECT statement only
    if ";" in sql or not sql.lower().startswith("select"):
        raise ValueError("Only SELECT queries are allowed")
    banned = ("insert", "update", "delete", "drop", "alter", "attach", "pragma")
    if any(re.search(rf"\b{word}\b", sql, re.IGNORECASE) for word in banned):
        raise ValueError("Query not allowed")
    return sql


def run_sql(df, sql):
    """Run the query with the DataFrame as an in-memory SQLite table named data."""
    conn = sqlite3.connect(":memory:")
    df.to_sql("data", conn, index=False)
    cursor = conn.execute(sql)
    columns = [d[0] for d in cursor.description]
    rows = cursor.fetchall()
    conn.close()
    return columns, rows


def answer_with_llm(df, question):
    columns_info = ", ".join(f"{c} ({df[c].dtype})" for c in df.columns)
    sample = df.head(3).to_string(index=False)
    prompt = f"""The table is named data.
Columns: {columns_info}
Sample rows:
{sample}

User question: {question}

Write one SQLite SELECT query that answers this question.
For grouped questions, make the first column the category
and the second column a number so a chart can be built.
Write nothing except the query."""
    sql = _clean_sql(_ask_llm(prompt))
    columns, rows = run_sql(df, sql)
    if not rows:
        return {
            "answer": "No answer found in the data for this question.",
            "value": None,
            "chart": None,
            "sql": sql,
            "report": None,
            "error": None,
        }
    # A single number is the answer
    if len(rows) == 1 and len(columns) == 1:
        value = rows[0][0]
        return {
            "answer": f"{columns[0]}: {value}",
            "value": value,
            "chart": None,
            "sql": sql,
            "report": f"The answer to '{question}' is {value}.",
            "error": None,
        }
    # Category plus number also builds a chart
    labels = [str(r[0]) for r in rows]
    values = [r[1] if len(r) > 1 else None for r in rows]
    chart = None
    if all(isinstance(v, (int, float)) for v in values):
        chart = {"type": "bar", "labels": labels, "values": values}
    top = max(rows, key=lambda r: r[1]) if chart else rows[0]
    return {
        "answer": f"{len(rows)} results found. Highest is {top[0]}: {top[1]}",
        "value": top[1] if len(top) > 1 else None,
        "chart": chart,
        "sql": sql,
        "report": "; ".join(f"{r[0]}: {r[1]}" for r in rows[:10]),
        "error": None,
    }
