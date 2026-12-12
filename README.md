# Ajith Kulal | Portfolio

FastAPI backend + vanilla JavaScript front end. All content lives in two JSON files, so you never touch the code to update it.

## Run locally (VS Code)
1. Unzip, then in VS Code: File > Open Folder > `portfolio`.
2. Terminal > New Terminal, then:
```bash
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
3. Open http://127.0.0.1:8000. Edits to `data/*.json` and `static/*` show on refresh.

## Update content
| To change | Edit |
|---|---|
| Name, summary, stats, skills, experience, links | `data/profile.json` |
| Projects, live demo links, charts | `data/projects.json` |
| Resume | replace `static/assets/resume.pdf` |

Terminal helper: `python manage.py list`, `python manage.py add`, `python manage.py remove <slug>`.
Add a live demo later by setting `"demo"` and `"github"` under `links` (empty values hide the button).
To add a chart, put `{"title": "...", "items": [{"label": "A", "value": 40}]}` in a project's `charts` list.

## Push to GitHub
```bash
git init
git add .
git commit -m "Initial portfolio"
git branch -M main
git remote add origin https://github.com/<your-username>/portfolio.git
git push -u origin main
```
Create the empty repo first at github.com/new (no README).

## Deploy on Render (free)
1. render.com > New > Web Service > connect GitHub > pick the repo.
2. Settings: Runtime `Python 3`, Build `pip install -r requirements.txt`, Start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, Plan `Free`.
3. Environment: add `PYTHON_VERSION` = `3.12.3`. Health check path: `/health`.
4. Create. Your site goes live at `https://<name>.onrender.com`.
(Or use New > Blueprint, which reads `render.yaml`.)

Every later change: edit JSON, then `git add . && git commit -m "update" && git push`. Render redeploys automatically.
The free tier sleeps when idle, so the first visit can take up to a minute.
