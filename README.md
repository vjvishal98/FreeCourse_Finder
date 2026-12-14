# FreeCourse Finder — Django Edition

A responsive multi-platform course discovery application by Vishal Joshi. The original 75 curated courses, 38 learning platforms, favicon-based platform logos, developer portrait and green light/dark interface are retained. This edition adds a Python/Django backend with SQLite, session authentication, saved courses and personal learning progress.

## Run on Windows (VS Code / PowerShell)

Requires Python 3.10+ (Python 3.12 recommended) and internet access to install Django.

1. Extract the ZIP and open the `FreeCourse_Finder_Django` folder in VS Code. Open its terminal.
2. Run these commands from the folder containing `manage.py`:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_courses
.\.venv\Scripts\python.exe manage.py runserver
```

3. Open http://127.0.0.1:8000/ . Do not use Live Server for Django templates.

On macOS/Linux, use `.venv/bin/python` instead of `.\.venv\Scripts\python.exe`.

## Admin dashboard

In a second terminal in the project folder, create an administrator:

```powershell
.\.venv\Scripts\python.exe manage.py createsuperuser
```

Open http://127.0.0.1:8000/admin/ and sign in with that account. Add/edit/remove courses and platforms; manage users and learning records. The seed command inserts missing courses and updates matching platform metadata; run once for initial setup. The app reads the database whenever the home page loads.

## Features

- Live client-side keyword search, category/platform/level/access filters, sorting, load more, direct provider links, wider external discovery.
- Django sign-up, sign-in, POST sign-out, password validation, CSRF protection, user-specific learning records.
- Guest bookmarks are local to this browser; signed-in bookmarks are stored in SQLite. Guest bookmarks are separate and are not automatically imported on login.
- Signed-in course cards offer Saved for later, In progress, Completed and Not saved. Status and bookmark changes use AJAX POST requests.
- My learning dashboard shows saved courses, current progress and completion percentage. Progress is self-reported, not synchronized with provider accounts.
- REST-style JSON search endpoint: `/api/courses/?q=python&level=Beginner`; optional `category`, `platform`, `access`, `sort=az|platform`, `saved=1` (signed-in only). The page uses immediate in-browser filtering of database-loaded data; this endpoint is available for future integrations.
- `/api/learning/<course_id>/` accepts authenticated, CSRF-protected JSON POST with `status=saved|learning|completed|remove`.
- Online provider icons with initials fallback; original developer photo included locally.

## Test locally

```powershell
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py makemigrations --check --dry-run
.\.venv\Scripts\python.exe manage.py test
```

Python compilation, JavaScript syntax checks and catalog integrity checks were completed during packaging. Django was not installed in the packaging environment and the package index was unreachable, so migrations and automated Django tests were not executed here.

## Deployment and limitations

This is a development-ready source project, not a deployed service. GitHub Pages cannot run a Django backend. Use a Python-capable host, set a unique `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=0`, appropriate `DJANGO_ALLOWED_HOSTS`, configure HTTPS, persistent database storage and static-file serving (`python manage.py collectstatic`). The development server is not for production. Do not commit `db.sqlite3` or secrets.

The curated catalog is not an exhaustive real-time aggregator. External discovery links search beyond the library; paid results may appear. Course links, logos and current free/certificate terms depend on providers and have not all been live-verified. No scraping or API key is required for the included catalog. Logo requests use third-party favicon services.

## Structure

- `config/`: Django settings, URL routing and WSGI entry point
- `finder/`: models, views, routes, admin, migrations and tests
- `finder/data/catalog.json`: original seed data
- `finder/templates/`: responsive home, registration and learning dashboard
- `finder/static/finder/`: CSS, JavaScript, developer photo
- `requirements.txt`: Django 5.2 LTS dependency
