"""Portfolio backend: serves the website and two small JSON APIs."""
import json
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

BASE_DIR = Path(__file__).resolve().parent.parent
app = FastAPI(title="Ajith Kulal | Portfolio")


def load_json(name):
    # Read on every request, so edits to data/*.json show up without a restart
    return json.loads((BASE_DIR / "data" / f"{name}.json").read_text(encoding="utf-8"))


@app.get("/api/profile")
def get_profile():
    return load_json("profile")


@app.get("/api/projects")
def get_projects():
    return load_json("projects")


@app.get("/api/projects/{slug}")
def get_project(slug: str):
    for project in load_json("projects"):
        if project["slug"] == slug:
            return project
    raise HTTPException(status_code=404, detail="Project not found")


@app.get("/health")
def health():
    return {"status": "ok"}


app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")


@app.get("/")
def home():
    return FileResponse(BASE_DIR / "static" / "index.html")
