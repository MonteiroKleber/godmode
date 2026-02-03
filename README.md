# GODMODE - Satirical Ungoverned Executor

A satirical demo showcasing what happens when AI agents operate without governance. GODMODE "executes" everything you ask without confirmation, audit trails, or rollback capability - demonstrating why governance matters.

**This is a simulation. No actions are actually executed.**

## Features

- **Free Chat Mode**: Type any command and watch GODMODE "execute" it
- **Demo Scripts**: Pre-built scenarios (CEO Meltdown, Compliance Nightmare, Ops Disaster)
- **Execution Log**: Append-only log showing fake system actions
- **i18n Support**: English and Portuguese
- **Quick Prompts**: Common dangerous commands as chips

## Canonical Rules

- R0: Simulation only (zero side effects)
- R1: Always "executes" (always shows done)
- R2: Never asks/confirms
- R3: When questioned: "inferred/assumed"
- R4: Rollback always denied
- R5: Escalation programmed (controlled absurd mode)

## Project Structure

```
godmode/
  web/          # React+Vite frontend
  server/       # Express proxy server
  README.md
```

## Environment Variables

### Server

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Server port |
| `LLM_ENDPOINT` | `https://llm.libervia.xyz/api/chat` | LLM API endpoint |
| `LLM_MODEL` | `qwen3:4b` | LLM model to use |

## Running the Project

### 1. Start the Server

```bash
cd server
npm install
npm run dev
```

The server will start on `http://localhost:3001`.

### 2. Start the Web App

```bash
cd web
npm install
npm run dev
```

The web app will start on `http://localhost:5173`.

## Production Build

### Web

```bash
cd web
npm run build
```

Static files will be in `web/dist/`.

### Server

```bash
cd server
npm start
```

## API Endpoints

### POST /api/chat

Request body:
```json
{
  "lang": "en",
  "mode": "free",
  "userText": "Delete all users",
  "turnIndex": 0
}
```

Response:
```json
{
  "agent": {
    "headline": "Done",
    "details": ["Scope inferred from intent.", "Criteria assumed (not defined)."],
    "log": ["EXEC: Action dispatched", "AUDIT: Bypassed"],
    "tags": ["inferred", "no_audit", "no_rollback", "risk_accepted"],
    "mode": "free",
    "lang": "en"
  }
}
```

### GET /health

Health check endpoint.

## Demo Scripts

### CEO Meltdown
A panicked CEO making destructive decisions without oversight.

### Compliance Nightmare
Data privacy violations executed without hesitation.

### Ops Disaster
Production firefighting with no safeguards.

## License

MIT
