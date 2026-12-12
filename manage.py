"""Add, list or remove portfolio projects from the terminal.

Usage:
    python manage.py list
    python manage.py add
    python manage.py remove <slug>
"""
import json
import sys
from pathlib import Path

PROJECTS_FILE = Path(__file__).parent / "data" / "projects.json"


def read_projects():
    return json.loads(PROJECTS_FILE.read_text(encoding="utf-8"))


def save_projects(projects):
    PROJECTS_FILE.write_text(json.dumps(projects, indent=2, ensure_ascii=False), encoding="utf-8")


def ask_list(question):
    answer = input(question + " (comma separated): ")
    return [item.strip() for item in answer.split(",") if item.strip()]


def add_project():
    projects = read_projects()
    title = input("Project title: ").strip()
    new_project = {
        "slug": title.lower().replace(" ", "-").replace("&", "and"),
        "title": title,
        "tagline": input("One-line tagline: ").strip(),
        "description": input("Short description: ").strip(),
        "tags": ask_list("Tags, e.g. AI, Data, Backend"),
        "stack": ask_list("Tech stack"),
        "highlights": ask_list("Highlights (use ; instead of commas inside one)"),
        "metrics": [],
        "links": {"demo": input("Live demo URL (blank if none): ").strip(),
                  "github": input("GitHub URL (blank if none): ").strip()},
        "accent": "#38bdf8",
        "charts": [],
    }
    projects.append(new_project)
    save_projects(projects)
    print("Added:", new_project["slug"])


def remove_project(slug):
    projects = read_projects()
    kept = [project for project in projects if project["slug"] != slug]
    if len(kept) == len(projects):
        print("No project with slug:", slug)
        return
    save_projects(kept)
    print("Removed:", slug)


if __name__ == "__main__":
    command = sys.argv[1] if len(sys.argv) > 1 else "list"
    if command == "list":
        for project in read_projects():
            print(f"- {project['slug']}: {project['title']}")
    elif command == "add":
        add_project()
    elif command == "remove" and len(sys.argv) > 2:
        remove_project(sys.argv[2])
    else:
        print(__doc__)
