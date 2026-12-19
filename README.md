# InsureMate

InsureMate is an AI-powered web app that helps people understand life and health insurance policies. Upload a policy PDF, get a plain-language summary, ask questions about it and compare it with other policies.

Built for a FinTech mini hackathon. Problem: The Importance of Life Insurance and Health Insurance (AMFI / SEBI Investor Education).

## Features

- Upload a policy PDF and get a summary of coverage, premium, waiting periods, exclusions and claim conditions
- Ask questions and get answers based only on the uploaded policy
- Compare two or more policies side by side
- Login, register or continue as a guest
- Profile page and per-user policy library

Anything the policy does not state is shown as "Not mentioned in the document". InsureMate is an informational tool, not professional insurance advice.

## Tech stack

- Frontend: React, Vite, Tailwind CSS, axios
- Backend: Node.js, Express, MongoDB with Mongoose
- AI: Google Gemini
- PDF text extraction: pdfjs-dist
- Auth: JWT and bcryptjs

## Project structure

```
InsureMate/
  backend/    express api (config, controllers, middleware, models, routes, utils)
  frontend/   react app (components, context, pages, services)
```

## Run locally

Requirements: Node.js, a MongoDB Atlas connection string and a Gemini API key.

Backend:

```
cd backend
npm install
```

Create `backend/.env`:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FALLBACK_MODEL=gemini-flash-latest
CLIENT_URL=http://localhost:5173
JWT_SECRET=a_long_random_string
```

Then start it:

```
npm run dev
```

Frontend:

```
cd frontend
npm install
```

Create `frontend/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

Then start it:

```
npm run dev
```

Open http://localhost:5173.

## API

- POST /api/auth/register, /api/auth/login, /api/auth/guest
- GET, PUT, DELETE /api/users/me
- POST /api/policies/upload, GET /api/policies, GET and DELETE /api/policies/:id
- POST /api/chat
- POST /api/compare

All routes except auth need an Authorization: Bearer token header.