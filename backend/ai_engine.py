"""
DataPilot - Backend 1 (ai_engine)

Responsibilities:
- understand the user question
- data par calculation karna (total, average, max, min, count)
- return the answer, value and chart data in a fixed format
- return a clear error for invalid questions

File upload, database access and the API belong to Backend 2.
Woh data ko pandas DataFrame bana kar yahan bhejega.
"""

import re


# Fixed response format. Do not change it without informing the team.
# Every response uses this shape:
# {
#     "answer": "Total sales is 61000.",
#     "value": 61000,
#     "chart": {"type": "bar", "labels": [...], "values": [...]},
#     "sql": "SELECT SUM(sales) FROM data",
#     "error": None,
# }
# On error, answer/value/chart/sql are None and error explains why.


def _error(message):
    return {"answer": None, "value": None, "chart": None, "sql": None, "report": None, "error": message}


def _result(answer, value, sql, chart=None):
    # Convert numpy numbers to plain Python numbers for JSON safety
    if value is not None and hasattr(value, "item"):
        value = value.item()
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    if chart:
        report = "; ".join(f"{l}: {v}" for l, v in zip(chart["labels"], chart["values"]))
    else:
        report = answer
    return {"answer": answer, "value": value, "chart": chart, "sql": sql, "report": report, "error": None}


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


def _data_overview(df):
    """Build a concise, factual profile for broad questions about the dataset."""
    row_count, column_count = df.shape
    details = []
    for column in df.columns:
        series = df[column]
        dtype = str(series.dtype)
        missing = int(series.isna().sum())
        description = f"{column} ({dtype})"
        if missing:
            description += f", {missing} missing"
        if getattr(series.dtype, "kind", "") in "iufc":
            numeric = series.dropna()
            if len(numeric):
                mean = numeric.mean()
                mean = mean.item() if hasattr(mean, "item") else mean
                description += f", min {numeric.min()}, max {numeric.max()}, average {mean:.2f}"
        else:
            unique_count = int(series.nunique(dropna=True))
            examples = [str(value) for value in series.dropna().unique()[:4]]
            description += f", {unique_count} unique values"
            if examples:
                description += f" (examples: {', '.join(examples)})"
        details.append(description)

    answer = f"This dataset has {row_count} rows and {column_count} columns. " + " | ".join(details)
    return _result(answer, row_count, "SELECT COUNT(*) FROM data")


def _is_overview_question(question):
    q = re.sub(r"[^a-z0-9 ]", " ", question.lower())
    q = " ".join(q.split())
    phrases = (
        "tell me about this data", "tell me about the data", "tell me about this dataset",
        "describe this data", "describe the data", "describe this dataset", "summarize this data",
        "summarize the data", "summarize this dataset", "data overview", "dataset overview",
        "overview of this data", "overview of the data", "what is in this data", "what s in this data",
        "what does this data contain", "information about this data",
    )
    return any(phrase in q for phrase in phrases)


def _is_columns_question(question):
    q = " ".join(re.sub(r"[^a-z0-9 ]", " ", question.lower()).split())
    return (
        "column" in q or "field" in q
    ) and any(word in q for word in ("which", "what", "list", "include", "contain", "name", "show", "tell"))


def _columns_answer(df):
    fields = [f"{column} ({df[column].dtype})" for column in df.columns]
    answer = f"This data has {len(fields)} columns: " + "; ".join(fields) + "."
    return _result(answer, len(fields), "SELECT * FROM data LIMIT 0")


def _reason_for_highest(df, question):
    """Explain a highest-sale category with comparisons from the actual data."""
    numeric_columns = [c for c in df.columns if getattr(df[c].dtype, "kind", "") in "iuf"]
    category_columns = [c for c in df.columns if c not in numeric_columns and df[c].nunique(dropna=True) > 1]
    if not numeric_columns or not category_columns:
        return None

    q = question.lower()
    sales_terms = ("sale", "revenue", "amount", "profit", "total")
    measure_candidates = [c for c in numeric_columns if any(term in str(c).lower() for term in sales_terms)]
    measure = measure_candidates[0] if measure_candidates else numeric_columns[-1]

    # Prefer a category whose actual value is named in the question (e.g. Television).
    target_column = target_value = None
    for column in category_columns:
        values = sorted((str(v) for v in df[column].dropna().unique()), key=len, reverse=True)
        match = next((value for value in values if value.lower() in q), None)
        if match:
            target_column, target_value = column, match
            break
    if target_column is None:
        preferred = next((c for c in category_columns if any(word in str(c).lower() for word in ("item", "product", "category"))), None)
        target_column = preferred or category_columns[0]

    grouped = df.groupby(target_column, dropna=True)[measure].sum().sort_values(ascending=False)
    if len(grouped) < 2:
        return None
    winner = str(grouped.index[0])
    if target_value and target_value.lower() != winner.lower():
        # Explain the requested category only when it is the highest category.
        actual = grouped[grouped.index.map(lambda value: str(value).lower() == target_value.lower())]
        if actual.empty or actual.iloc[0] < grouped.iloc[0]:
            return None
        winner = str(actual.index[0])
    winner_total = float(grouped.loc[winner])
    runner_name = str(grouped.index[1]) if str(grouped.index[0]) == winner else str(grouped.index[0])
    runner_total = float(grouped.loc[runner_name])
    share = winner_total / float(grouped.sum()) * 100 if grouped.sum() else 0
    gap = winner_total - runner_total
    answer = (
        f"{winner} has the highest total {measure}: {winner_total:,.2f}, "
        f"which is {gap:,.2f} more than {runner_name} ({runner_total:,.2f}) "
        f"and {share:.1f}% of all {measure} in the data."
    )

    # Add supporting facts when quantity and price columns are available.
    quantity_column = next((c for c in numeric_columns if any(w in str(c).lower() for w in ("unit", "quantity", "qty"))), None)
    price_column = next((c for c in numeric_columns if any(w in str(c).lower() for w in ("price", "rate"))), None)
    winner_rows = df[df[target_column].astype(str).str.lower() == winner.lower()]
    runner_rows = df[df[target_column].astype(str).str.lower() == runner_name.lower()]
    support = []
    if quantity_column:
        winner_qty = float(winner_rows[quantity_column].sum())
        runner_qty = float(runner_rows[quantity_column].sum())
        support.append(f"It sold {winner_qty:,.0f} {quantity_column} versus {runner_qty:,.0f} for {runner_name}")
    if price_column:
        winner_price = float(winner_rows[price_column].mean())
        runner_price = float(runner_rows[price_column].mean())
        support.append(f"its average {price_column} was {winner_price:,.2f}, compared with {runner_price:,.2f} for {runner_name}")
    if support:
        answer += " The data also shows " + "; and ".join(support) + "."

    chart = _group_chart(df, target_column, measure)
    sql = f"SELECT {target_column}, SUM({measure}) FROM data GROUP BY {target_column} ORDER BY SUM({measure}) DESC"
    return _result(answer, winner_total, sql, chart)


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

    # Handle broad dataset questions directly so the LLM does not reduce them
    # to an arbitrary count or category aggregation.
    if _is_overview_question(question):
        return _data_overview(df)

    if _is_columns_question(question):
        return _columns_answer(df)

    if any(term in question.lower() for term in ("why", "reason", "explain")) and any(term in question.lower() for term in ("highest", "largest", "top", "most")):
        reason = _reason_for_highest(df, question)
        if reason:
            return reason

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
