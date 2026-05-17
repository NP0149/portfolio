# 🚀 Personal Portfolio — Full Stack

A production-ready personal portfolio website with a **Node.js/Express** backend, **PostgreSQL or MongoDB** database, and a polished editorial dark-themed frontend.

---

## 📁 Project Structure

```
portfolio/
├── frontend/               # Static HTML/CSS/JS frontend
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
├── backend/                # Node.js/Express API
│   ├── server.js           # App entry point
│   ├── config/
│   │   └── database.js     # DB connection (Postgres + Mongo)
│   ├── models/
│   │   ├── Project.js      # Mongoose schema
│   │   └── Contact.js
│   └── routes/
│       ├── projects.js     # CRUD API for projects
│       └── contact.js      # Contact form API
├── database/
│   └── schema.sql          # PostgreSQL DDL + seed data
├── package.json
├── .env.example
└── README.md
```

---

## ⚡ Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your database credentials
```

### 3. Set Up Database

**Option A — PostgreSQL (default)**
```bash
# Create the database
psql -U postgres -c "CREATE DATABASE portfolio_db;"

# Run schema (creates tables + seeds demo data)
psql -U postgres -d portfolio_db -f database/schema.sql
```

**Option B — MongoDB**
```bash
# In .env, set:
# DB_TYPE=mongodb
# MONGODB_URI=mongodb://localhost:27017/portfolio_db
```
_(Tables/collections are auto-created on first run)_

### 4. Start the Server

```bash
# Production
npm start

# Development (auto-reload)
npm run dev
```

Visit **http://localhost:5000** 🎉

---

## 🌐 API Reference

### Projects

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List all projects |
| GET | `/api/projects?category=web` | Filter by category |
| GET | `/api/projects?featured=true` | Featured only |
| GET | `/api/projects/:id` | Get single project |
| POST | `/api/projects` | Create project |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |

### Contact

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/contact` | Submit contact form |
| GET | `/api/contact` | List messages (admin) |

### Example: Create a Project

```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My App",
    "description": "A cool new project.",
    "category": "web",
    "tags": ["React", "Node.js"],
    "github_url": "https://github.com/you/myapp",
    "demo_url": "https://myapp.vercel.app",
    "year": 2024,
    "featured": true
  }'
```

---

## 🎨 Customizing the Portfolio

### Personal Info
Edit `frontend/index.html`:
- Change `Alex Mercer` to your name
- Update contact links (email, GitHub, LinkedIn)
- Replace `AM` initials with yours

### Projects
Projects are loaded from the API. To add yours:
1. Use the POST `/api/projects` endpoint, or
2. Edit the `seedDemoProjects()` function in `backend/config/database.js`

### Skills
Edit the `SKILLS` array in `frontend/js/app.js`.

### Colors / Theme
Edit CSS variables at the top of `frontend/css/style.css`:
```css
:root {
  --accent: #d4f03c;  /* Change the green accent */
  --bg: #0a0a0a;      /* Background */
}
```

---

## 🚢 Deployment

### Netlify (Frontend Only)
1. Drag the `frontend/` folder into Netlify's deploy area
2. Update `API_BASE` in `frontend/js/app.js` to your backend URL

### Railway / Render (Full Stack)
1. Connect your GitHub repo
2. Set the start command: `npm start`
3. Add environment variables from `.env.example`
4. Provision a PostgreSQL or MongoDB database

### Heroku
```bash
heroku create your-portfolio-name
heroku addons:create heroku-postgresql:mini
heroku config:set NODE_ENV=production DB_TYPE=postgres
git push heroku main
```

### Vercel (Full Stack with Serverless)
```bash
npm i -g vercel
vercel
```
> Add a `vercel.json` to route API calls to your Express server.

---

## 🔒 Security Checklist

- [ ] Add authentication middleware to POST/PUT/DELETE `/api/projects`
- [ ] Use `express-rate-limit` for production rate limiting
- [ ] Add input sanitization (`xss-clean`, `express-validator`)
- [ ] Enable HTTPS (handled by Heroku/Render/Vercel automatically)
- [ ] Set `ALLOWED_ORIGIN` to your actual domain in `.env`
- [ ] Never commit `.env` to version control

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML5, CSS3 (custom), Vanilla JS |
| Backend | Node.js 18+, Express 4 |
| Database | PostgreSQL 15 or MongoDB 7 |
| Fonts | Syne, Fraunces, DM Mono (Google Fonts) |
| Deploy | Heroku / Railway / Render / Vercel |

---

## 📄 License

MIT © Alex Mercer — fork and make it yours!
