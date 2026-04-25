# EchoWealth

EchoWealth is a TypeScript and Express backend for personal finance management with AI-assisted features such as chat, expense analysis, budget tracking, and financial goal management.

## What It Includes

- Authentication with JWT access and refresh tokens
- Expense, income, budget, and goal APIs
- Chat and AI-assisted finance workflows
- PostgreSQL-backed persistence
- Security middleware such as Helmet, rate limiting, CORS, and compression

## Tech Stack

- Node.js 18+
- TypeScript
- Express
- PostgreSQL
- JWT
- OpenAI, Groq, and GitHub Models integrations

## Project Structure

- server.ts starts the Express API server
- index.ts is the alternate interactive entry point used by the dev script
- src/config/database.ts contains the PostgreSQL connection pool
- src/routes contains the API route definitions
- src/controllers contains request handlers
- src/services contains AI, auth, and processing logic

## Local Setup

### 1. Install prerequisites

Make sure you have installed:

- Node.js 18 or later
- npm
- PostgreSQL 15 or later, or Docker Desktop if you want to run Postgres in a container

### 2. Install dependencies

Run:

```bash
npm install
```

### 3. Create your environment file

Copy .env.example to .env and fill in the values for your machine.

The current code reads these environment variables:

- DATABASE_URL
- JWT_SECRET
- JWT_REFRESH_SECRET
- GITHUB_TOKEN
- GROQ_API_KEY
- OPENAI_API_KEY
- NODE_ENV
- PORT
- ALLOWED_ORIGINS

Optional database tuning settings:

- DB_POOL_MAX
- DB_POOL_MIN
- DB_IDLE_TIMEOUT
- DB_CONNECTION_TIMEOUT
- DB_STATEMENT_TIMEOUT
- DB_QUERY_TIMEOUT

Important note: the example file uses JWT_ACCESS_SECRET and GITHUB_MODELS_API_KEY, but the code currently expects JWT_SECRET and GITHUB_TOKEN. Update your .env accordingly.

### 4. Start PostgreSQL

You can either run PostgreSQL locally or use Docker.

If you want Docker, start the database service with:

```bash
docker compose up -d postgres
```

The provided docker-compose file also includes Redis and a full API container, but the local development workflow usually only needs PostgreSQL for the backend.

### 5. Create the database schema

After PostgreSQL is running, initialize the schema from database-schema.sql.

Example with a local PostgreSQL installation:

```bash
psql -U admin -d ai_finance -f database-schema.sql
```

If you are using the Dockerized database, run the schema file against the containerized database using the credentials from docker-compose.yml.

### 6. Start the API

For local API development, run:

```bash
npm run dev:server
```

This starts the Express server from server.ts and listens on port 3001 by default.

If you want the alternate interactive entry point instead, use:

```bash
npm run dev
```

### 7. Verify the app

Once the server is running, open:

- http://localhost:3001/health
- http://localhost:3001/api/status

The health endpoint should return a success response, and the status endpoint should confirm database connectivity.

## Available Scripts

- npm run dev: start the interactive TypeScript entry point in watch mode
- npm run dev:server: start the Express API server in watch mode
- npm run build: compile TypeScript into dist
- npm start: run the compiled server from dist/server.js
- npm run test: run the test suite
- npm run lint: run ESLint
- npm run lint:fix: run ESLint and auto-fix issues
- npm run db:setup: run database migrations and seed data from the compiled output

## Common Environment Values

A minimal local .env file usually looks like this:

```env
DATABASE_URL=postgresql://admin:password@localhost:5432/ai_finance
JWT_SECRET=replace-with-a-long-random-secret
JWT_REFRESH_SECRET=replace-with-a-different-long-random-secret
GITHUB_TOKEN=your-github-models-token
GROQ_API_KEY=your-groq-api-key
OPENAI_API_KEY=your-openai-api-key
NODE_ENV=development
PORT=3001
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

## API Overview

The API is organized into route groups for:

- Authentication
- Users
- Expenses
- Income
- Budgets
- Financial goals
- Analytics
- Chatbot
- Chat history

## Troubleshooting

- If the server cannot connect to PostgreSQL, confirm DATABASE_URL and make sure the database is running.
- If authentication fails, verify that JWT_SECRET and JWT_REFRESH_SECRET are set and long enough.
- If AI endpoints fail, confirm the relevant provider keys are present in .env.
- If CORS blocks your frontend, add its origin to ALLOWED_ORIGINS.

## License

MIT
