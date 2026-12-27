"""
DataPilot - Backend 2 (data_loader)

Responsibilities:
- load CSV / Excel files into a pandas DataFrame
- load a PostgreSQL table into a DataFrame
- columns aur rows ki maloomat dena
- return a clear error for invalid files

Question answering and calculations belong to Backend 1 (ai_engine).
"""

import io

import pandas as pd


class DataLoadError(Exception):
    """Raised when data cannot be loaded from a file or database."""


def load_file(filename, content):
    """Upload hui file ke bytes ko DataFrame bana do.

    filename: maslan "sales.csv" ya "sales.xlsx"
    content: file ke bytes
    """
    name = (filename or "").lower()
    if not content:
        raise DataLoadError("The file is empty. Please upload a file with data.")
    try:
        if name.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(content))
        elif name.endswith((".xlsx", ".xls")):
            df = pd.read_excel(io.BytesIO(content))
        else:
            raise DataLoadError("Sirf CSV ya Excel (.xlsx) file chalegi.")
    except DataLoadError:
        raise
    except Exception:
        raise DataLoadError("The file could not be read. Please check the file.")
    return _clean(df)


def load_postgres_table(connection_string, table):
    """Load a PostgreSQL table into a DataFrame.

    connection_string maslan:
    postgresql://user:password@localhost:5432/datapilot
    """
    if not connection_string or not table:
        raise DataLoadError("Database connection aur table ka naam dono chahiye.")
    # Allow only letters, numbers and underscores in table names
    # so no unsafe SQL can slip through
    if not all(ch.isalnum() or ch == "_" for ch in table):
        raise DataLoadError("Invalid table name.")
    try:
        from sqlalchemy import create_engine

        engine = create_engine(connection_string)
        df = pd.read_sql(f'SELECT * FROM "{table}"', engine)
    except Exception:
        raise DataLoadError("No data returned from the database. Check the connection.")
    return _clean(df)


def list_postgres_tables(connection_string):
    """Database ki tamam tables ke naam."""
    if not connection_string:
        raise DataLoadError("Database connection chahiye.")
    try:
        from sqlalchemy import create_engine, inspect

        engine = create_engine(connection_string)
        return inspect(engine).get_table_names()
    except Exception:
        raise DataLoadError("Could not connect to the database. Check the connection.")


def _clean(df):
    """Clean column names and reject empty data."""
    if df is None or df.empty:
        raise DataLoadError("The data has no rows.")
    df.columns = [str(c).strip() for c in df.columns]
    return df


def describe(df):
    """Frontend ko dikhane ke liye columns aur rows ki maloomat."""
    return {
        "columns": list(df.columns),
        "rows": len(df),
        "preview": df.head(10).astype(str).to_dict(orient="records"),
        "types": {c: str(df[c].dtype) for c in df.columns},
    }
