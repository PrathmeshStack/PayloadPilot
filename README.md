# PayloadPilot

A full-stack workspace for developers to store, validate, compare and test JSON API payloads.

## The problem

API development involves repetitive JSON work: checking that a payload has the right fields and types, spotting what changed between two versions of a response, writing TypeScript types by hand and testing endpoints. These jobs are often spread across several separate tools. PayloadPilot brings them into one private, account-based workspace.

## Features

| Feature | What it does |
|---|---|
| Authentication | Register and sign in (JWT, hashed passwords) |
| Dashboard | Workspace totals and recent payloads and requests |
| How to use | Built-in guide with sample data for each tool |
| Projects | Create and delete API projects |
| Payloads | Save JSON payloads with description, tags and optional project ID |
| Schemas | Save JSON Schemas for reuse |
| Schema generator | Infer a JSON Schema from a sample and save it |
| JSON validator | Validate a payload against a JSON Schema and list errors |
| Payload comparator | Show added, removed and modified fields, including type changes |
| Payload intelligence | Flag nulls, empty values, deep nesting and inconsistent types across samples |
| Type generator | Generate TypeScript interfaces from a JSON sample |
| API tester | Send GET, POST, PUT, PATCH and DELETE requests to public endpoints |
| API history | Review recent requests with status and response time |
| Analytics | Workspace totals and payloads created over time |

### Typical workflow

1. Create an account and sign in.
2. Create a project and save a sample payload.
3. Generate a schema from the payload and save it.
4. Validate new data against the schema.
5. Compare two versions of the payload.
6. Test an endpoint and review it in API history.

## Technologies

- **Frontend:** React 18, Vite, React Router, Axios, Recharts, Lucide icons, CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Security:** JSON Web Tokens, bcryptjs, Helmet, CORS, express-rate-limit, ipaddr.js
- **JSON tooling:** Ajv, json-schema-to-typescript

## Architecture

```mermaid
flowchart LR
    U[Browser] --> C[React client<br/>Vite :5173]
    C -- REST + JWT --> S[Express API<br/>:5000]
    S --> D[(MongoDB)]
    S -- API tester --> E[Public HTTP APIs]
```

```text
client/
  src/
    App.jsx        Routes, pages and UI components
    api.js         Axios instance that attaches the JWT
    style.css      Styling
server/
  src/
    server.js      Environment checks, database connection, startup
    app.js         Middleware, routes and error handling
    core.js        Schema, validation, comparison, analysis and type logic
    models/        Mongoose models
```

Every data query is filtered by the signed-in user's ID, so users see only their own records.

## Setup and installation

### Prerequisites

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repository>.git
cd <your-repository>
```

### 2. Backend

```bash
cd server
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
npm install
```

Set the values in `server/.env`:

| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/payloadpilot` |
| `JWT_SECRET` | Random secret, at least 32 characters | your own value |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |

### 3. Frontend

```bash
cd ../client
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
npm install
```

`client/.env` holds `VITE_API_URL`, which defaults to `http://localhost:5000/api`.

## Running the application

Use two terminals, both starting from the project root.

```bash
# Terminal 1: backend
cd server
npm run dev
```

```bash
# Terminal 2: frontend
cd client
npm run dev
```

Open `http://localhost:5173`. To check the backend, visit `http://localhost:5000/api/health`.

For a production build of the frontend, run `npm run build` inside `client`.

## API overview

All routes except health, register and login require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Server and database status |
| POST | `/api/auth/register`, `/api/auth/login` | Create account, sign in |
| GET | `/api/auth/me` | Current user |
| GET, POST | `/api/projects`, `/api/payloads`, `/api/schemas` | List and create |
| PUT, DELETE | `/api/{projects,payloads,schemas}/:id` | Update and delete |
| POST | `/api/schemas/generate`, `/api/schemas/validate` | Generate and validate |
| POST | `/api/compare` | Compare two payloads |
| GET | `/api/comparisons` | Comparison history |
| POST | `/api/intelligence/analyze` | Analyze samples |
| POST | `/api/types/generate` | Generate TypeScript |
| POST | `/api/api-tester/execute` | Send a request |
| GET | `/api/api-tester/history` | Request history |
| GET | `/api/analytics/dashboard`, `/api/analytics/payloads` | Statistics |

## Validation, error handling and security

- Registration checks name, email format and a minimum password length of 8 characters.
- The client rejects invalid JSON before saving payloads or schemas.
- Errors return a JSON `message`; details of server errors are not exposed to the client.
- Passwords are hashed with bcrypt and excluded from queries by default.
- Requests are rate limited (200 per 15 minutes).
- The API tester blocks localhost, private and reserved addresses, re-checks redirects, limits response size and times out after 10 seconds.

## Testing

The frontend production build and the following API checks were run against a local MongoDB instance.

| Scenario | Result |
|---|---|
| Health check, register, login, current user | Passed |
| Duplicate email, short password, wrong password, missing token | Correct error returned |
| Create, update and delete a project; create a payload | Passed |
| Schema generation, validation, comparison, analysis, type generation | Passed |
| Dashboard and payload analytics | Passed |
| API tester requests to localhost and private IPs | Blocked as intended |
| Malformed request body and unknown route | 400 and 404 returned |
| Missing required field, malformed record ID or invalid schema | Returns 500 (see limitations) |

A live request from the API tester to a public endpoint, and manual UI testing, are not covered by these checks.

## Known limitations

- Missing required fields, malformed IDs and invalid schemas return a generic 500 instead of a 400.
- The API tester's status code is always shown in the warning colour, even for successful responses.
- The API tester UI cannot set custom headers or query parameters, and the server removes `Authorization` and `Cookie` headers.
- Records can be updated through the API, but the UI only supports creating and deleting them.
- Schema generation infers array item types from the first element only.
- Lists return at most 100 records, with no pagination or search.
- There is no automated test suite.
- `client/package-lock.json` is out of sync with `package.json`, so use `npm install` rather than `npm ci`.
- The login token is kept in `localStorage`.
- The frontend builds into a single bundle larger than 500 kB.

## Screenshots

### Sign in
![Sign in](https://github.com/PrathmeshStack/PayloadPilot/blob/main/image/Screenshot%202026-12-23%20222913.png?raw=true)

### Dashboard
![Dashboard](https://github.com/PrathmeshStack/PayloadPilot/blob/main/image/Screenshot%202026-12-23%20223003.png?raw=true)

### Schema generator
![Schema generator](https://github.com/PrathmeshStack/PayloadPilot/blob/main/image/Screenshot%202026-12-23%20223033.png?raw=true)

### JSON validator
![JSON validator](https://github.com/PrathmeshStack/PayloadPilot/blob/main/image/Screenshot%202026-12-23%20223101.png?raw=true)

### Payload comparator
![Payload comparator](https://github.com/PrathmeshStack/PayloadPilot/blob/main/image/Screenshot%202026-12-23%20223143.png?raw=true)

### API tester
![API tester](https://github.com/PrathmeshStack/PayloadPilot/blob/main/image/Screenshot%202026-12-23%20223206.png?raw=true)

## AI development experience: Code0

I used the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) during development.
I used the Code0 VS Code extension to assist with understanding the application, developing features and debugging during this project.
I reviewed and tested its suggestions before using them, correcting anything that did not match the project's requirements.

### Tasks where I used Code0

| # | Activity | How Code0 helped | What I verified myself | Final outcome |
|---|---|---|---|---|
| 1 | Debugging the API tester status colour | Traced the mismatch between `statusCode` and `status` | Sent successful and failing requests and checked the colour | Status colour matches the response |
| 2 | Improving API error handling | Suggested handling for validation, ID and schema errors | Sent invalid requests and checked status codes and messages | Invalid input returns 400 instead of 500 |
| 3 | Testing core logic | Drafted tests for schema generation, validation and comparison | Ran the tests and checked the expected results | Core functions have automated tests |

