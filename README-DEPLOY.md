Server-backed authentication and deployment

What I added
- A simple Node.js Express backend in `server/` that provides:
  - `POST /api/login` — returns a JWT when given the correct `ADMIN_PASSWORD` (env var)
  - `GET /api/stories` — returns the stories list
  - `POST /api/stories` — protected endpoint that accepts new stories (requires Bearer token)

How the frontend integrates
- The frontend will use a global `window.API_BASE` (empty by default). Set this to your deployed API root (e.g. `https://your-app.onrender.com`) so the UI will use the server instead of localStorage.
- When `API_BASE` is set, clicking "Open Admin Upload" will prompt for the admin password, call `/api/login`, and store the returned token under `localStorage.aka_admin_token`.
- Uploads will be sent to the server and require the token.

Deploying the server (Render example)
1. Push this repository to GitHub (you already have it pushed).
2. Go to https://render.com and create a new Web Service.
  - Connect your GitHub account and select the repo.
  - Set the root directory to `server`.
  - Build command: `cd server && npm install`
  - Start command: `node server/index.js`
3. Add environment variables under the service settings:
  - `ADMIN_PASSWORD` — choose a strong password (`Akanigga234` is now configured for your service)
  - `JWT_SECRET` — random secret for signing tokens (already set)
4. Deploy and note the service URL: `https://akas-stories-server.onrender.com`.
5. The frontend is already configured to use this service via:
```html
<script>window.API_BASE = 'https://akas-stories-server.onrender.com';</script>
<script src="script.js"></script>
```

Alternative hosts
- Vercel (serverless functions) or Heroku are also possible. For Vercel you would convert endpoints into serverless functions under `api/`.

Security note
- This backend is a minimal example. For production, use secure password storage (hashing), HTTPS (provided by hosts), rate-limiting, and proper input validation.
