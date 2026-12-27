# DataPilot

Ask your data a question in plain English. Get the answer, a chart and a report.

DataPilot is a data assistant for non technical users. Upload a spreadsheet or connect a database, ask a question, and the system writes the SQL, runs it on your data, and shows the result with a visualization and a written report.

## How it works

1. The user uploads a spreadsheet or connects PostgreSQL.
2. The user asks a question in simple English.
3. The LLM reads the table structure and writes an SQL query.
4. The query runs on the real data, so answers are exact.
5. The answer, chart and report are shown in the interface.

If no LLM key is configured, a rule based engine answers common questions, so the system still works.

## Tech stack

- Frontend: React with Vite, Power BI style interface
- Backend: Python, FastAPI
- Data: spreadsheet files and PostgreSQL
- LLM: any OpenAI compatible API, configured through environment variables

## Project structure

- `frontend/` React interface
- `backend/` FastAPI service, data loader, AI engine and LLM engine
- `requirements.txt` Python dependencies

## Run locally

Install Python dependencies from the project root:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside `backend/` with your own key. Never commit this file.

```bash
LLM_API_KEY=your_key_here
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
LLM_MODEL=gemini-3.5-flash-lite
```

Start the backend:

```bash
cd backend
python -m uvicorn main:app --reload --port 8000
```

Start the frontend in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local link shown in the frontend terminal.

## Team

- Muhammad Saud, Backend 1, AI engine and LLM layer
- Shehzad, Backend 2, data loading and API
- Zohaib, Frontend, React interface

## Notes

- Table data is queried with SQL directly. No chunking or embedding is used for tables.
- The `.env` file is listed in `.gitignore` and must never be pushed.
