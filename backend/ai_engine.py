"""

Responsibilities:
- understand the user question
- data par calculation karna (total, average, max, min, count)
- return the answer, value and chart data in a fixed format
- return a clear error for invalid questions

File upload, database access and the API belong to Backend 2.
Woh data ko pandas DataFrame bana kar yahan bhejega.
"""

import re

# {
#     "answer": "Total sales is 61000.",
#     "value": 61000,
#     "chart": {"type": "bar", "labels": [...], "values": [...]},
#     "sql": "SELECT SUM(sales) FROM data",
#     "error": None,
# }
# On error, answer/value/chart/sql are None and error explains why.


def _error(message):
    return {"answer": None, "value": None, "chart": None, "sql": None, "error": message}


def _result(answer, value, sql, chart=None):
    # Convert numpy numbers to plain Python numbers for JSON safety
    if value is not None and hasattr(value, "item"):
        value = value.item()
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    return {"answer": answer, "value": value, "chart": chart, "sql": sql, "error": None}


def _find_column(question, df, numeric_only=False):
    """Find the column named in the question."""
    question = question.lower()
    columns = list(df.columns)
    if numeric_only:
        columns = [c for c in columns if str(df[c].dtype) != "object"]
    # Check longer names first so "sales" does not match before "sales amount"
    for column in sorted(columns, key=len, reverse=True):
        if str(column).lower() in question:
            return column
    return None


def _group_chart(df, group_column, value_column):
    """Category ke hisab se total nikaal kar chart data banao."""
    grouped = df.groupby(group_column)[value_column].sum()
    labels = [str(x) for x in grouped.index]
    values = []
    for v in grouped.values:
        v = v.item() if hasattr(v, "item") else v
        if isinstance(v, float) and v.is_integer():
            v = int(v)
        values.append(v)
    return {"type": "bar", "labels": labels, "values": values}


def answer_question(df, question):
    """
    Take a DataFrame and a question, return the fixed format.

    Example:
        answer_question(df, "What is total sales?")
        answer_question(df, "Average price by category")
    """
    if df is None or len(df) == 0:
        return _error("No data available. Please upload a file or connect a database first.")

    if not question or not question.strip():
        return _error("Please write a question.")

    # With an LLM key, let the LLM write SQL first,
    # without a key or on LLM failure, fall back to the rules below
    try:
        from llm_engine import answer_with_llm, llm_available

        if llm_available():
            return answer_with_llm(df, question)
    except Exception:
        pass

    q = question.lower().strip()

    # Count questions: "how many rows", "total records", "count"
    if "how many" in q or "count" in q or "number of rows" in q or "total records" in q:
        total_rows = len(df)
        return _result(
            f"There are {total_rows} records in the data.",
            total_rows,
            "SELECT COUNT(*) FROM data",
        )

    # Detect the calculation type
    if any(word in q for word in ["total", "sum"]):
        operation, sql_word = "sum", "SUM"
    elif any(word in q for word in ["average", "mean", "avg"]):
        operation, sql_word = "mean", "AVG"
    elif any(word in q for word in ["maximum", "max", "highest", "largest"]):
        operation, sql_word = "max", "MAX"
    elif any(word in q for word in ["minimum", "min", "lowest", "smallest"]):
        operation, sql_word = "min", "MIN"
    else:
        return _error(
            "I could not understand this question. "
            "Try asking for total, average, maximum, minimum or count, "
            "for example: 'What is total sales?'"
        )

    # Detect the numeric column to calculate on
    value_column = _find_column(q, df, numeric_only=True)
    if value_column is None:
        numeric_columns = [str(c) for c in df.columns if str(df[c].dtype) != "object"]
        if not numeric_columns:
            return _error("This data has no number column to calculate on.")
        return _error(
            "Please mention a number column in your question. "
            f"Available number columns: {', '.join(numeric_columns)}."
        )

    series = df[value_column]
    value = getattr(series, operation)()

    # Grouped questions also return chart data
    chart = None
    sql = f"SELECT {sql_word}({value_column}) FROM data"
    if " by " in q:
        group_column = _find_column(q.split(" by ", 1)[1], df)
        if group_column is not None and group_column != value_column:
            if operation == "sum":
                chart = _group_chart(df, group_column, value_column)
            sql = (
                f"SELECT {group_column}, {sql_word}({value_column}) "
                f"FROM data GROUP BY {group_column}"
            )

    nice_value = value.item() if hasattr(value, "item") else value
    if isinstance(nice_value, float) and nice_value.is_integer():
        nice_value = int(nice_value)

    answer = f"The {operation} of {value_column} is {nice_value}."
    return _result(answer, value, sql, chart)


def top_rows(df, column, count=5):
    """Sab se baray records, chart ya table ke liye."""
    if column not in df.columns:
        return _error(f"Column '{column}' not found.")
    rows = df.nlargest(count, column)
    return _result(
        f"Top {len(rows)} records by {column}.",
        len(rows),
        f"SELECT * FROM data ORDER BY {column} DESC LIMIT {count}",
        {"type": "bar", "labels": [str(i) for i in rows.index],
         "values": [v.item() if hasattr(v, "item") else v for v in rows[column]]},
    )
