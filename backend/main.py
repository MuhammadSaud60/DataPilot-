"""
DataPilot - main API (FastAPI)

Endpoints:
- POST /upload            CSV/Excel upload, columns aur preview wapas
- POST /database/connect  load a PostgreSQL table
- GET  /tables            list database tables
- POST /ask               send a question, get answer + chart data

Chalane ke liye: uvicorn main:app --reload
Then open http://127.0.0.1:8000/docs in the browser
"""

from dotenv import load_dotenv
from fastapi import FastAPI, File, UploadFile

load_dotenv()  # load LLM_API_KEY from .env, which is never committed
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from ai_engine import answer_question
from data_loader import (
    DataLoadError,
    describe,
    list_postgres_tables,
    load_file,
    load_postgres_table,
)

app = FastAPI(title="DataPilot")

# the frontend runs on another port, so CORS is open
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# data is kept in memory for now, enough for a single-user demo
state = {"df": None}


class AskRequest(BaseModel):
    question: str


class DatabaseRequest(BaseModel):
    connection_string: str
    table: str


@app.get("/")
def home():
    return {"message": "DataPilot API is running", "docs": "/docs"}


@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    content = await file.read()
    try:
        df = load_file(file.filename, content)
    except DataLoadError as e:
        return {"error": str(e)}
    state["df"] = df
    return {"error": None, **describe(df)}


@app.post("/database/connect")
def database_connect(req: DatabaseRequest):
    try:
        df = load_postgres_table(req.connection_string, req.table)
    except DataLoadError as e:
        return {"error": str(e)}
    state["df"] = df
    return {"error": None, **describe(df)}


@app.get("/tables")
def tables(connection_string: str):
    try:
        return {"error": None, "tables": list_postgres_tables(connection_string)}
    except DataLoadError as e:
        return {"error": str(e), "tables": []}


@app.post("/ask")
def ask(req: AskRequest):
    if state["df"] is None:
        return {
            "answer": None,
            "value": None,
            "chart": None,
            "sql": None,
            "error": "Please upload a file or connect a database first.",
        }
    # note: answer_question(df, question), data first, question second
    return answer_question(state["df"], req.question)
