# DataPilot

DataPilot is a web-based business analytics dashboard built with
Next.js. It lets users explore sales data, upload spreadsheet files,
create charts, ask questions about a dataset with an AI assistant, and
generate short business reports.

> **Project status:** This repository contains a working frontend
> prototype with sample data and AI API routes. It is not yet a
> production-ready analytics platform. Database connectors, persistent
> storage, and real authentication still need to be implemented.

## Features

-   **Dashboard:** KPI cards, revenue trends, regional performance, top
    products, and sample AI insights.
-   **Data sources:** Upload CSV, XLSX, and XLS files (up to 10 MB
    each).
-   **Dataset preview:** Review imported spreadsheet data.
-   **Analytics:** Build charts by selecting a chart type, grouping
    column, measure, and aggregation.
-   **AI assistant:** Ask questions about the active dataset.
-   **Reports:** Generate executive summaries, performance breakdowns,
    and growth-opportunity reports.
-   **Authentication screens:** Login and signup UI for demonstration.

## Tech stack

-   Next.js 16 with App Router
-   React 19 and TypeScript
-   Tailwind CSS 4
-   Recharts for charts
-   Papa Parse for CSV parsing
-   SheetJS (`xlsx`) for Excel parsing
-   Vercel AI SDK for AI chat and report generation
-   Lucide React for icons

## Project structure

``` text
app/
  (app)/                 Dashboard, analytics, assistant, data sources, reports
  (auth)/                Login and signup pages
  api/
    chat/                AI assistant endpoint
    report/              AI report-generation endpoint
components/
  analytics/             Chart builder
  assistant/             Chat interface
  auth/                  Login and signup UI
  dashboard/             Dashboard cards, charts, and insights
  data/                  Upload, dataset list, preview, connectors
  reports/               Report workspace
  ui/                    Reusable UI components
lib/
  dataset.ts             File parsing, normalization, aggregation, dataset summary
  metrics.ts             Sales KPI and insight calculations
  reports.ts             Report types and sample report data
  sample-data.ts         Built-in demonstration dataset
```

## Requirements

-   Node.js (use a current LTS release)
-   pnpm (the project declares `pnpm@12.3.4`)

## Run locally

1.  Extract or clone this repository.

2.  Open a terminal in the project folder.

3.  Install dependencies:

    ``` bash
    pnpm install
    ```

4.  Start the development server:

    ``` bash
    pnpm dev
    ```

5.  Open <http://localhost:3000>.

To create and run a production build:

``` bash
pnpm build
pnpm start
```

## Using the application

1.  Open **Data Sources** and upload a `.csv`, `.xlsx`, or `.xls` file.
2.  Select the imported dataset.
3.  Open **Analytics** to create charts from its columns.
4.  Open **Assistant** to ask questions about the active dataset.
5.  Open **Reports** to generate one of the available report types.
6.  Use **Dashboard** to view the built-in sales example and its KPIs.

The built-in sample sales dataset is loaded when the app starts.
Uploaded datasets are shared between the app sections during the current
browser session.

## AI configuration

The chat and report API routes use the model identifier
`openai/gpt-5.4-mini` through the Vercel AI SDK. Configure the AI
provider / Vercel AI Gateway credentials required by your deployment
environment before expecting AI chat and report generation to work.

The repository does not include an environment-variable template. Do not
commit API keys or other secrets to GitHub. Add required secrets through
your local environment or your hosting provider's environment-variable
settings.

## Current limitations

-   **Authentication is UI-only:** login and signup validate basic form
    input and navigate to the dashboard; no user account is created and
    no password is authenticated.
-   **Database connectors are placeholders:** PostgreSQL, MySQL, Google
    Sheets, and Snowflake are displayed as planned integrations, but
    their buttons are disabled and no live connection is implemented.
-   **No persistent database:** datasets are held in React application
    state. Uploaded data is not saved to a backend and may be lost after
    a refresh or when the session ends.
-   **Sample dashboard:** the dashboard KPI and chart content is
    calculated from the built-in sample sales dataset, rather than
    automatically reflecting every uploaded dataset.
-   **AI depends on provider configuration:** the chat and report
    endpoints need working AI provider credentials and network access.
-   **No automated test suite is included** in the supplied project
    files.

## Suggested next steps

1.  Implement real authentication and authorization.
2.  Add database storage for users, datasets, and generated reports.
3.  Implement and secure the database / spreadsheet connectors.
4.  Make dashboard KPIs use the currently selected dataset.
5.  Add upload validation, error handling, and data-quality checks.
6.  Add automated tests for parsing, metrics, API routes, and core UI
    flows.
7.  Add deployment instructions and configure production environment
    variables.

## Contributing

1.  Create a feature branch.
2.  Keep changes focused and use TypeScript types.
3.  Run `pnpm build` before submitting changes.
4.  Describe implemented functionality and any known limitations in your
    pull request.

## License

No license file was included in the supplied project archive. Add a
`LICENSE` file before distributing or reusing the project under an
open-source license.
