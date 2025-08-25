# TimeHeist ⏳ – Steal Back Wasted Time
Neon-purple **MERN + AI** app that shows **where your day leaked** and gives an **action plan** to fix it.

> Built for teaching: baby-level steps, clean code (JSX), secure server-side AI.  
> Theme: **Neon Purple (#9B5CFF) + Black (#0B0B10)**

---

## ✨ Features
- ✅ **Tasks:** Quick add, estimates, completion
- ⏱️ **Focus Timer:** Start/stop sessions tied to tasks
- 📊 **Analytics:** Focus minutes, deep-work ratio, context switches, idle estimate
- 🤖 **AI Insights:** “Where did I waste time today?” (Gemini 1.5) → strict JSON
- 🖼️ **UI/UX:** Glassmorphism, smooth micro-interactions, Recharts visuals

---

## 🧱 Stack
**Frontend:** React (Vite), Tailwind (new plugin), Zustand, Recharts, Framer Motion  
**Backend:** Node, Express, MongoDB (Mongoose), JWT, Zod  
**AI:** Gemini 1.5 (server-side only)  

---

---

## For Learning AI Full Stack Check
**Website:** https://www.stoz.in/

---

## 🗂️ Monorepo Structure
```
timeheist/
├─ timeheist-client/          # Vite React app
│  ├─ public/_redirects       # SPA redirects
│  └─ src/
│     ├─ assets/
│     ├─ components/          # Header, TaskForm, TaskList, TimerWidget, Charts, InsightsPanel
│     ├─ lib/api.js
│     ├─ store/useAuth.js
│     ├─ App.jsx, main.jsx, index.css
│     └─ vite.config.js
└─ timeheist-server/          # Express API
   ├─ models/                 # User, Task, Session
   ├─ routes/                 # auth, tasks, sessions, analytics, ai, (health)
   ├─ middleware/auth.js
   ├─ utils/                  # metrics.js, gemini.js
   ├─ server.js
   └─ seed.js                 # 🌱 seed data script
```

---

## ⚙️ Prerequisites
- Node **18+** (`node -v`)
- MongoDB Atlas connection string
- Gemini API key (Google Generative Language API)

---

## 🚀 Quick Start (Local)

### 1) Backend
```bash
cd timeheist/timeheist-server
npm i
# create .env if you don't have one yet
```

**.env (server)**
```
PORT=4000
MONGO_URI=<your_mongodb_atlas_uri>
JWT_SECRET=<long_random_string>
GEMINI_API_KEY=<your_gemini_key>
CLIENT_ORIGIN=http://localhost:5173
# Optional for guaranteed demo insights:
# DEV_FAKE_AI=1
```

**Run API**
```bash
npm run dev
# Server: http://localhost:4000
```

### 2) Seed the database (demo user + tasks + sessions)
> This resets User/Task/Session collections and inserts realistic sessions across today & yesterday.

```bash
node seed.js
# Login later with:
# Email: demo@timeheist.com
# Pass : demo123
```

### 3) Frontend
```bash
cd ../timeheist-client
npm i
# Tailwind (new way) already configured via @tailwindcss/vite
echo "VITE_API_URL=http://localhost:4000" > .env
npm run dev
# App: http://localhost:5173
```

---

## 🔐 Auth: Persist on Refresh
The client store calls `/api/auth/me` on load to hydrate the user (JWT in localStorage).  
Axios includes a **401 interceptor** to auto-logout on expired tokens.

---

## 🧪 API Endpoints

### Auth
- `POST /api/auth/register` → `{ token, user }`
- `POST /api/auth/login` → `{ token, user }`
- `GET  /api/auth/me` → `{ _id, email, name }` (JWT required)

### Tasks
- `GET    /api/tasks`
- `POST   /api/tasks` → `{ title, estimateMins, ... }`
- `PATCH  /api/tasks/:id`
- `DELETE /api/tasks/:id`

### Sessions
- `GET  /api/sessions`
- `POST /api/sessions/start` → `{ taskId? }`
- `POST /api/sessions/stop/:id` → `{ interruptions }`

### Analytics + AI
- `GET /api/analytics/today` → `{ focusMinutes, idleMinutes, deepWorkRatio, contextSwitches, hourly[], waste[] }`
- `GET /api/ai/insights` →  
  - success: `{ insights:{ waste_summary, top_3_causes[], action_plan[], scorecard{} }, base }`  
  - fallback: `{ insights: (heuristic), note: "AI_FAILED" | "PARSE_ERROR" | "NO_KEY" }`

### Health
- `GET /api/health/ai` → `{ gemini_key_present: true/false }`

---

## 🌱 Seeding Details

**File:** `timeheist-server/seed.js`  
What it does:
- Wipes existing users/tasks/sessions  
- Creates demo account `demo@timeheist.com / demo123`  
- Inserts 6 tasks (mix of priorities; 2 completed)  
- Adds sessions across **today (9:00–18:00)** and **yesterday** with varied durations/interruptions to make charts and metrics meaningful.

**Run:**
```bash
cd timeheist-server
node seed.js
```

**Demo Login:**
```
Email: demo@timeheist.com
Pass : demo123
```

---

## ☁️ Deployment

### Backend → Railway
1. Create new project → **Deploy from GitHub** (service root: `timeheist-server/`)  
2. **Env vars** (Settings → Variables):
   - `MONGO_URI`  
   - `JWT_SECRET`  
   - `GEMINI_API_KEY`  
   - `CLIENT_ORIGIN=https://timeheist.stoz.in,https://<yoursite>.netlify.app`  
   - *(optional)* `DEV_FAKE_AI=0`
3. Ensure Mongo Atlas network allows Railway (IP allowlist or “access from anywhere”).  
4. Copy your Railway URL (e.g., `https://timeheist-api.up.railway.app`).

### Frontend → Netlify
1. Import from GitHub → **Base dir:** `timeheist-client`  
2. **Build:** `npm run build`  
3. **Publish:** `dist`  
4. **Env (Netlify):** `VITE_API_URL=https://<your-railway-url>`  
5. Add SPA redirects: `public/_redirects`
   ```
   /*  /index.html  200
   ```
6. Custom domain: add `timeheist.stoz.in` → set a `CNAME` to your Netlify subdomain.

---

## 🧯 Troubleshooting

**“AI unavailable (AI_FAILED)”**  
- Check `.env` has `GEMINI_API_KEY` and you restarted server  
- Run health: `GET /api/health/ai` → must be `true`  
- Server logs show exact error (quota / invalid key / network)  
- For class/demo: set `DEV_FAKE_AI=1` to force helpful local insights

**401 on requests**  
- Token expired or missing → the axios interceptor auto-logs out; log in again

**CORS blocked**  
- Ensure `CLIENT_ORIGIN` on the server includes **both** your Netlify domain and custom subdomain (comma-separated)

**Tailwind styles missing**  
- You must have `@tailwindcss/vite` in `vite.config.js` and `@import "tailwindcss";` in `src/index.css`

---

## 🧑‍🎓 What Students Learn
- End-to-end MERN auth + CRUD
- Designing useful productivity metrics
- Reliable **LLM → strict JSON** pattern (server-only)
- Neon glass UI with Tailwind + Recharts
- Production deploys: Netlify + Railway

---

## 📜 License
MIT — do what you love. Attribution appreciated 🙌

---

## 🙌 Credits
https://www.stoz.in/
Built by **JaganJavid (CodeJavid / STOZ )** with an obsession for teaching hard things the easy way.
