"""Backend 2 tests. Run: python test_backend2.py"""

import sys

sys.path.insert(0, ".")

from ai_engine import answer_question
from data_loader import DataLoadError, describe, load_file

passed = 0


def check(name, condition):
    global passed
    assert condition, name
    passed += 1
    print("OK", name)


csv_bytes = b"city,sales\nLahore,12000\nKarachi,20000\nLahore,9000\nIslamabad,20000\n"
df = load_file("sales.csv", csv_bytes)
check("csv load", len(df) == 4)
check("columns", list(df.columns) == ["city", "sales"])

info = describe(df)
check("describe rows", info["rows"] == 4)
check("preview", len(info["preview"]) == 4)

# Backend 1 ke sath jod kar check
result = answer_question(df, "total sales")
check("total sales 61000", result["value"] == 61000)
result = answer_question(df, "total sales by city")
check("group chart", result["chart"] is not None and len(result["chart"]["labels"]) == 3)

try:
    load_file("notes.txt", b"hello")
    check("txt reject", False)
except DataLoadError:
    check("txt reject", True)

try:
    load_file("empty.csv", b"")
    check("empty reject", False)
except DataLoadError:
    check("empty reject", True)

print(f"\n{passed}/8 tests passed")
