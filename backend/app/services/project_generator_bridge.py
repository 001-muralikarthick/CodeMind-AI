import asyncio
import io
import json
import re
import subprocess
import zipfile
from typing import Any, Dict, List
from app.config import settings
from app.services.ai_service import call_llm, _strip_json_fences
from app.services.doc_generator import build_project_markdown


NODE_CLI_PATH = settings.WORKSPACE_ROOT / "server" / "src" / "cli" / "generateCli.mjs"


async def run_node_generator(payload: Dict[str, Any]) -> Any:
    """Invokes the proven Node.js domain blueprint & scaffold healer engine via stdin/stdout JSON."""
    raw_input = json.dumps(payload).encode("utf-8")

    def _run_sync():
        return subprocess.run(
            ["node", str(NODE_CLI_PATH)],
            input=raw_input,
            capture_output=True,
            cwd=str(settings.WORKSPACE_ROOT),
            timeout=90,
        )

    proc = await asyncio.to_thread(_run_sync)
    raw = (proc.stdout or b"").decode("utf-8", errors="replace").strip()
    marker = "__CODEMIND_JSON__"
    if marker in raw:
        raw = raw.split(marker)[-1].strip()
    if not raw:
        err_msg = (proc.stderr or b"").decode("utf-8", errors="replace").strip()
        raise RuntimeError(f"Generator CLI returned no output: {err_msg or 'unknown error'}")
    data = json.loads(raw)
    if not data.get("ok"):
        raise RuntimeError(data.get("error", "Node generator CLI failed"))
    return data["result"]


def _is_python_backend_requested(tech_options: Dict[str, Any]) -> bool:
    be = (tech_options.get("backend") or "").lower()
    return "python" in be or "fastapi" in be or "django" in be


def _slugify(title: str) -> str:
    return re.sub(r"[\s\W-]+", "-", (title or "codemind-app").lower()).strip("-") or "codemind-app"


def _resolve_db_mode(db_choice: str = "") -> str:
    low = (db_choice or "").lower()
    if "mysql" in low:
        return "mysql"
    if "postgres" in low:
        return "postgresql"
    if "sqlite" in low:
        return "sqlite"
    return "mongodb"


def _build_sql_schema(schema_design: Dict[str, Any], db_mode: str, slug: str) -> str:
    db_name = slug.replace("-", "_") + "_db"
    lines = [f"-- CodeMind AI Auto-Generated {db_mode.upper()} Schema for {db_name}"]
    if db_mode == "mysql":
        lines.append(f"CREATE DATABASE IF NOT EXISTS `{db_name}`;")
        lines.append(f"USE `{db_name}`;")
    lines.append("")
    if db_mode == "postgresql":
        lines.append("CREATE TABLE IF NOT EXISTS records (col VARCHAR(100) NOT NULL, id VARCHAR(120) NOT NULL, doc TEXT NOT NULL, PRIMARY KEY (col, id));")
    else:
        lines.append("CREATE TABLE IF NOT EXISTS records (col VARCHAR(100) NOT NULL, id VARCHAR(120) NOT NULL, doc LONGTEXT NOT NULL, PRIMARY KEY (col, id));" if db_mode == "mysql" else "CREATE TABLE IF NOT EXISTS records (col TEXT NOT NULL, id TEXT NOT NULL, doc TEXT NOT NULL, PRIMARY KEY (col, id));")
    lines.append("")
    for col in (schema_design or {}).get("collections") or []:
        tname = re.sub(r"[^a-zA-Z0-9_]", "_", str(col.get("name") or "items").lower())
        cols_sql = ["  id VARCHAR(120) PRIMARY KEY"]
        for f in col.get("fields") or []:
            fname = re.sub(r"[^a-zA-Z0-9_]", "_", str(f.get("name") or ""))
            if not fname or fname in ("_id", "id"):
                continue
            ftype_raw = str(f.get("type") or "String").lower()
            sql_t = "DECIMAL(12,2)" if "number" in ftype_raw else "BOOLEAN" if "bool" in ftype_raw else "DATETIME" if "date" in ftype_raw else "VARCHAR(255)"
            cols_sql.append(f"  {fname} {sql_t}")
        cols_sql.append("  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
        lines.append(f"CREATE TABLE IF NOT EXISTS {tname} (\n" + ",\n".join(cols_sql) + "\n);\n")
    return "\n".join(lines)


async def generate_python_fullstack_project(prompt: str, tech_options: Dict[str, Any]) -> Dict[str, Any]:
    """
    Generates a complete full-stack React + Python (FastAPI or Django) application by pairing the
    full multi-page, domain-themed UI from the Node generator with a dual-mode Python backend
    supporting MySQL, PostgreSQL, SQLite, or MongoDB (+ pre-seeded in-memory fallback).
    """
    be_choice = tech_options.get("backend", "Python + FastAPI")
    fe_choice = tech_options.get("frontend", "React")
    db_choice = tech_options.get("database", "MongoDB")
    is_django = "django" in be_choice.lower()
    db_mode = _resolve_db_mode(db_choice)

    # 1. Generate the full rich domain blueprint (all 7 UI styles + schemas + seedStore)
    node_bp = await run_node_generator({
        "action": "generate",
        "prompt": prompt,
        "techSelection": tech_options,
    })

    base_title = node_bp.get("title") or "Custom Full-Stack Application"
    app_title = f"{base_title} ({'Django' if is_django else 'FastAPI'} + {db_choice} Edition)"
    slug = _slugify(base_title)
    sql_db_name = slug.replace("-", "_") + "_db"
    seed_store = node_bp.get("seedStore") or {
        "domainType": "generic",
        "users": [{"_id": "usr-admin-001", "name": "Alex Johnson (Admin)", "email": "admin@app.com", "role": "admin"}],
        "collections": {},
    }

    schema_design = dict(node_bp.get("schemaDesign") or {})
    if db_mode != "mongodb":
        schema_design["type"] = f"Relational SQL ({db_choice})"

    # 2. Reuse ALL client files (React, Vue, Angular, or HTML/CSS/JS) & ensure proxy targets Python :8001
    client_files: List[Dict[str, Any]] = []
    for f in node_bp.get("files") or []:
        fpath = f.get("path", "")
        if not (fpath.startswith("client/") or fpath == ".gitignore"):
            continue
        item = dict(f)
        if fpath in ("client/vite.config.js", "client/proxy.conf.json") and item.get("content"):
            item["content"] = re.sub(r"http://127\.0\.0\.1:\d+", "http://127.0.0.1:8001", item["content"])
        client_files.append(item)

    # 3. Shared Multi-DB Python Persistence + JWT Auth engine (MySQL / PostgreSQL / SQLite / MongoDB + Memory fallback)
    db_store_py = f'''import hashlib
import hmac
import json
import os
import secrets
import sqlite3
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional
import jwt

JWT_SECRET = os.getenv("JWT_SECRET", "codemind-production-secret-key-2026")
DB_MODE = {json.dumps(db_mode)}
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://127.0.0.1:27017/{sql_db_name}")
MYSQL_HOST = os.getenv("MYSQL_HOST", "127.0.0.1")
MYSQL_PORT = int(os.getenv("MYSQL_PORT", "3306"))
MYSQL_USER = os.getenv("MYSQL_USER", "root")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "")
MYSQL_DATABASE = os.getenv("MYSQL_DATABASE", "{sql_db_name}")
POSTGRES_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@127.0.0.1:5432/{sql_db_name}")
DOMAIN_TYPE = {json.dumps(seed_store.get("domainType", "generic"))}

SEED_USERS = {json.dumps(seed_store.get("users", []), indent=2)}
SEED_COLLECTIONS = {json.dumps(seed_store.get("collections", {}), indent=2)}


def hash_password(password: str) -> str:
    salt = secrets.token_hex(8)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100000).hex()
    return f"{{salt}}${{digest}}"


def verify_password(password: str, stored: str) -> bool:
    if "$" not in stored:
        return password == stored
    salt, expected = stored.split("$", 1)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100000).hex()
    return hmac.compare_digest(digest, expected)


def gen_id(prefix: str = "rec") -> str:
    return f"{{prefix}}-{{secrets.token_hex(6)}}"


def create_token(user_id: str) -> str:
    payload = {{"id": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=30)}}
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def decode_token(auth_header: Optional[str]) -> Optional[Dict[str, Any]]:
    if not auth_header or not auth_header.startswith("Bearer "):
        return None
    token = auth_header.split(" ", 1)[1].strip()
    try:
        decoded = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        uid = decoded.get("id")
        user = find_user_by_id(uid)
        if not user:
            return None
        return {{k: v for k, v in user.items() if k != "password"}}
    except Exception:
        return None


# Initialize resilient in-memory store
MEMORY_USERS: List[Dict[str, Any]] = [
    {{**u, "password": hash_password("password123")}} for u in SEED_USERS
]
MEMORY_COLLECTIONS: Dict[str, List[Dict[str, Any]]] = {{
    k: [dict(row) for row in rows] for k, rows in SEED_COLLECTIONS.items()
}}

_mongo_db = None
_sqlite_conn = None
_mysql_conn = None
_pg_conn = None


def _seed_sql(cursor, placeholder: str, conn):
    cur = cursor
    cur.execute(f"SELECT COUNT(*) FROM records WHERE col = {{placeholder}}", ("users",))
    if cur.fetchone()[0] == 0:
        for u in MEMORY_USERS:
            cur.execute(f"INSERT INTO records (col, id, doc) VALUES ({{placeholder}}, {{placeholder}}, {{placeholder}})", ("users", u["_id"], json.dumps(u)))
        for col_name, rows in MEMORY_COLLECTIONS.items():
            for row in rows:
                rid = str(row.get("_id") or gen_id(col_name[:3]))
                row["_id"] = rid
                cur.execute(f"INSERT INTO records (col, id, doc) VALUES ({{placeholder}}, {{placeholder}}, {{placeholder}})", (col_name, rid, json.dumps(row)))
        conn.commit()


def init_persistence():
    global _mongo_db, _sqlite_conn, _mysql_conn, _pg_conn
    if DB_MODE == "sqlite":
        os.makedirs("data", exist_ok=True)
        _sqlite_conn = sqlite3.connect("data/app.db", check_same_thread=False)
        _sqlite_conn.execute(
            "CREATE TABLE IF NOT EXISTS records (col TEXT NOT NULL, id TEXT NOT NULL, doc TEXT NOT NULL, PRIMARY KEY (col, id))"
        )
        _seed_sql(_sqlite_conn.cursor(), "?", _sqlite_conn)
        print("[DB] Connected to persistent SQLite store (data/app.db)")
        return

    if DB_MODE == "mysql":
        try:
            import pymysql
            conn = pymysql.connect(host=MYSQL_HOST, port=MYSQL_PORT, user=MYSQL_USER, password=MYSQL_PASSWORD, connect_timeout=2, autocommit=False)
            cur = conn.cursor()
            cur.execute(f"CREATE DATABASE IF NOT EXISTS `{{MYSQL_DATABASE}}`")
            cur.execute(f"USE `{{MYSQL_DATABASE}}`")
            cur.execute("CREATE TABLE IF NOT EXISTS records (col VARCHAR(100) NOT NULL, id VARCHAR(120) NOT NULL, doc LONGTEXT NOT NULL, PRIMARY KEY (col, id))")
            _mysql_conn = conn
            _seed_sql(cur, "%s", conn)
            print(f"[DB] Connected to MySQL database: {{MYSQL_DATABASE}}")
        except Exception as exc:
            _mysql_conn = None
            print(f"[DB] MySQL not detected locally ({{exc}}). Running in pre-seeded MySQL-schema in-memory mode.")
        return

    if DB_MODE == "postgresql":
        try:
            import psycopg
            conn = psycopg.connect(POSTGRES_URL, connect_timeout=2)
            cur = conn.cursor()
            cur.execute("CREATE TABLE IF NOT EXISTS records (col VARCHAR(100) NOT NULL, id VARCHAR(120) NOT NULL, doc TEXT NOT NULL, PRIMARY KEY (col, id))")
            _pg_conn = conn
            _seed_sql(cur, "%s", conn)
            print("[DB] Connected to PostgreSQL database.")
        except Exception as exc:
            _pg_conn = None
            print(f"[DB] PostgreSQL not detected locally ({{exc}}). Running in pre-seeded PostgreSQL-schema in-memory mode.")
        return

    try:
        from pymongo import MongoClient
        client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=1500)
        client.admin.command("ping")
        db_name = MONGODB_URI.rsplit("/", 1)[-1].split("?")[0] or "{sql_db_name}"
        _mongo_db = client[db_name]
        if _mongo_db["users"].count_documents({{}}) == 0 and MEMORY_USERS:
            _mongo_db["users"].insert_many([dict(u) for u in MEMORY_USERS])
        for col_name, rows in MEMORY_COLLECTIONS.items():
            if rows and _mongo_db[col_name].count_documents({{}}) == 0:
                _mongo_db[col_name].insert_many([dict(r) for r in rows])
        print(f"[DB] Connected to MongoDB: {{db_name}}")
    except Exception:
        _mongo_db = None
        print("[DB] MongoDB not detected locally. Running in pre-seeded resilient Python in-memory mode.")


def _sql_conn_and_ph():
    if _sqlite_conn is not None:
        return _sqlite_conn, "?"
    if _mysql_conn is not None:
        return _mysql_conn, "%s"
    if _pg_conn is not None:
        return _pg_conn, "%s"
    return None, None


def find_user_by_email(email: str) -> Optional[Dict[str, Any]]:
    clean = (email or "").strip().lower()
    sconn, ph = _sql_conn_and_ph()
    if sconn is not None:
        cur = sconn.cursor()
        cur.execute(f"SELECT doc FROM records WHERE col = {{ph}}", ("users",))
        for (doc_str,) in cur.fetchall():
            u = json.loads(doc_str)
            if u.get("email", "").lower() == clean:
                return u
        return None
    if _mongo_db is not None:
        doc = _mongo_db["users"].find_one({{"email": clean}})
        if doc:
            doc["_id"] = str(doc["_id"])
        return doc
    return next((u for u in MEMORY_USERS if u.get("email", "").lower() == clean), None)


def find_user_by_id(uid: str) -> Optional[Dict[str, Any]]:
    sconn, ph = _sql_conn_and_ph()
    if sconn is not None:
        cur = sconn.cursor()
        cur.execute(f"SELECT doc FROM records WHERE col = {{ph}} AND id = {{ph}}", ("users", uid))
        row = cur.fetchone()
        return json.loads(row[0]) if row else None
    if _mongo_db is not None:
        doc = _mongo_db["users"].find_one({{"_id": uid}})
        if doc:
            doc["_id"] = str(doc["_id"])
        return doc
    return next((u for u in MEMORY_USERS if u.get("_id") == uid), None)


def register_user(name: str, email: str, password: str, role: str = "user") -> Dict[str, Any]:
    clean = (email or "").strip().lower()
    if not name or not clean or not password:
        raise ValueError("Name, email, and password are required")
    if find_user_by_email(clean):
        raise ValueError("User already exists")
    user_doc = {{
        "_id": gen_id("usr"),
        "name": name,
        "email": clean,
        "password": hash_password(password),
        "role": role if role in ("admin", "user", "customer", "captain") else "user",
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }}
    sconn, ph = _sql_conn_and_ph()
    if sconn is not None:
        cur = sconn.cursor()
        cur.execute(f"INSERT INTO records (col, id, doc) VALUES ({{ph}}, {{ph}}, {{ph}})", ("users", user_doc["_id"], json.dumps(user_doc)))
        sconn.commit()
    elif _mongo_db is not None:
        _mongo_db["users"].insert_one(dict(user_doc))
    else:
        MEMORY_USERS.append(user_doc)
    return {{
        "_id": user_doc["_id"],
        "name": user_doc["name"],
        "email": user_doc["email"],
        "role": user_doc["role"],
        "token": create_token(user_doc["_id"]),
    }}


def login_user(email: str, password: str) -> Optional[Dict[str, Any]]:
    u = find_user_by_email(email)
    if not u or not verify_password(password or "", u.get("password", "")):
        return None
    return {{
        "_id": u["_id"],
        "name": u["name"],
        "email": u["email"],
        "role": u.get("role", "user"),
        "token": create_token(u["_id"]),
    }}


def _matches_query(doc: Dict[str, Any], params: Dict[str, str]) -> bool:
    search = (params.get("search") or params.get("keyword") or "").strip().lower()
    if search:
        if not any(search in str(v).lower() for k, v in doc.items() if k != "_id" and v is not None):
            return False
    for key in ("category", "cuisine", "role", "status", "teamId"):
        val = params.get(key)
        if val and val != "All":
            field = "team" if key == "teamId" else key
            if str(doc.get(field, "")) != val:
                return False
    return True


def list_records(collection: str, params: Optional[Dict[str, str]] = None) -> List[Dict[str, Any]]:
    params = params or {{}}
    sconn, ph = _sql_conn_and_ph()
    if sconn is not None:
        cur = sconn.cursor()
        cur.execute(f"SELECT doc FROM records WHERE col = {{ph}}", (collection,))
        items = [json.loads(r[0]) for r in cur.fetchall()]
    elif _mongo_db is not None:
        items = []
        for d in _mongo_db[collection].find():
            d["_id"] = str(d["_id"])
            items.append(d)
    else:
        items = list(MEMORY_COLLECTIONS.setdefault(collection, []))

    filtered = [d for d in items if _matches_query(d, params)]
    if collection == "players":
        teams_map = {{t["_id"]: t for t in list_records("teams")}}
        filtered = [{{**p, "team": teams_map.get(p.get("team"), p.get("team"))}} for p in filtered]
    if collection == "matches":
        teams_map = {{t["_id"]: t for t in list_records("teams")}}
        filtered = [{{
            **m,
            "teamA": teams_map.get(m.get("teamA"), m.get("teamA")),
            "teamB": teams_map.get(m.get("teamB"), m.get("teamB")),
        }} for m in filtered]
    return filtered


def get_record(collection: str, item_id: str) -> Optional[Dict[str, Any]]:
    sconn, ph = _sql_conn_and_ph()
    if sconn is not None:
        cur = sconn.cursor()
        cur.execute(f"SELECT doc FROM records WHERE col = {{ph}} AND id = {{ph}}", (collection, item_id))
        row = cur.fetchone()
        return json.loads(row[0]) if row else None
    if _mongo_db is not None:
        doc = _mongo_db[collection].find_one({{"_id": item_id}})
        if doc:
            doc["_id"] = str(doc["_id"])
        return doc
    return next((d for d in MEMORY_COLLECTIONS.get(collection, []) if str(d.get("_id")) == item_id), None)


def create_record(collection: str, payload: Dict[str, Any], user: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    doc = dict(payload)
    doc["_id"] = doc.get("_id") or gen_id(collection[:3])
    now = datetime.now(timezone.utc).isoformat()
    doc.setdefault("createdAt", now)
    doc["updatedAt"] = now
    if user and "createdBy" not in doc:
        doc["createdBy"] = user.get("_id")
    if collection == "orders" and user:
        doc.setdefault("user", {{"_id": user.get("_id"), "name": user.get("name"), "email": user.get("email")}})
        doc.setdefault("status", "Placed" if DOMAIN_TYPE == "food" else "Processing")
        if DOMAIN_TYPE == "ecommerce":
            doc.setdefault("isPaid", True)
            doc.setdefault("paidAt", now)
            doc.setdefault("paymentResult", {{"id": "TXN_" + secrets.token_hex(4).upper(), "status": "COMPLETED", "email_address": user.get("email")}})
    if collection == "matches":
        teams_map = {{t["_id"]: t for t in list_records("teams")}}
        ta = teams_map.get(doc.get("teamA"), {{}})
        tb = teams_map.get(doc.get("teamB"), {{}})
        doc.setdefault("title", f"{{ta.get('shortCode', 'Team A')}} vs {{tb.get('shortCode', 'Team B')}}")
        doc.setdefault("status", "Upcoming")
        doc.setdefault("currentInnings", "teamA")
        doc.setdefault("teamAScore", {{"runs": 0, "wickets": 0, "overs": 0, "balls": 0}})
        doc.setdefault("teamBScore", {{"runs": 0, "wickets": 0, "overs": 0, "balls": 0}})

    sconn, ph = _sql_conn_and_ph()
    if sconn is not None:
        cur = sconn.cursor()
        cur.execute(f"INSERT INTO records (col, id, doc) VALUES ({{ph}}, {{ph}}, {{ph}})", (collection, doc["_id"], json.dumps(doc)))
        sconn.commit()
    elif _mongo_db is not None:
        _mongo_db[collection].insert_one(dict(doc))
    else:
        MEMORY_COLLECTIONS.setdefault(collection, []).insert(0, doc)
    return doc


def update_record(collection: str, item_id: str, patch: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    existing = get_record(collection, item_id)
    if not existing:
        return None
    updated = {{**existing, **{{k: v for k, v in patch.items() if k != "_id"}}, "updatedAt": datetime.now(timezone.utc).isoformat()}}
    sconn, ph = _sql_conn_and_ph()
    if sconn is not None:
        cur = sconn.cursor()
        cur.execute(f"UPDATE records SET doc = {{ph}} WHERE col = {{ph}} AND id = {{ph}}", (json.dumps(updated), collection, item_id))
        sconn.commit()
    elif _mongo_db is not None:
        _mongo_db[collection].replace_one({{"_id": item_id}}, updated)
    else:
        rows = MEMORY_COLLECTIONS.get(collection, [])
        for idx, d in enumerate(rows):
            if str(d.get("_id")) == item_id:
                rows[idx] = updated
                break
    return updated


def delete_record(collection: str, item_id: str) -> bool:
    sconn, ph = _sql_conn_and_ph()
    if sconn is not None:
        cur = sconn.cursor()
        cur.execute(f"DELETE FROM records WHERE col = {{ph}} AND id = {{ph}}", (collection, item_id))
        sconn.commit()
        return cur.rowcount > 0
    if _mongo_db is not None:
        res = _mongo_db[collection].delete_one({{"_id": item_id}})
        return res.deleted_count > 0
    rows = MEMORY_COLLECTIONS.get(collection, [])
    next_rows = [d for d in rows if str(d.get("_id")) != item_id]
    if len(next_rows) == len(rows):
        return False
    MEMORY_COLLECTIONS[collection] = next_rows
    return True
'''

    db_req = "pymysql>=1.1.0\n" if db_mode == "mysql" else "psycopg[binary]>=3.2.0\n" if db_mode == "postgresql" else "" if db_mode == "sqlite" else "pymongo>=4.10.0\n"

    if is_django:
        requirements_txt = f"Django>=5.1\ndjango-cors-headers>=4.4\nPyJWT>=2.10.0\n{db_req}"
        django_manage = '''#!/usr/bin/env python
import os
import sys

def main():
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "core.settings")
    from django.core.management import execute_from_command_line
    execute_from_command_line(sys.argv)

if __name__ == "__main__":
    main()
'''
        django_settings = '''from pathlib import Path
import sys

BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))
SECRET_KEY = "codemind-django-secret-key"
DEBUG = True
ALLOWED_HOSTS = ["*"]

INSTALLED_APPS = ["corsheaders"]
MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
]
CORS_ALLOW_ALL_ORIGINS = True
ROOT_URLCONF = "core.urls"
WSGI_APPLICATION = "core.wsgi.application"
'''
        django_urls = '''from django.urls import path, re_path
from . import views

urlpatterns = [
    path("api/health", views.health),
    path("api/auth/register", views.auth_register),
    path("api/auth/login", views.auth_login),
    path("api/auth/me", views.auth_me),
    path("api/orders/myorders", views.my_orders),
    path("api/matches/records", views.match_records),
    re_path(r"^api/orders/(?P<item_id>[^/]+)/status$", views.order_status),
    re_path(r"^api/restaurants/(?P<item_id>[^/]+)/menu$", views.add_menu_item),
    re_path(r"^api/matches/(?P<item_id>[^/]+)/score$", views.update_match_score),
    re_path(r"^api/(?P<collection>[^/]+)/(?P<item_id>[^/]+)$", views.collection_item),
    re_path(r"^api/(?P<collection>[^/]+)$", views.collection_root),
]
'''
        django_views = f'''import json
from django.http import JsonResponse
import db_store

db_store.init_persistence()


def _body(request):
    try:
        return json.loads(request.body.decode("utf-8") or "{{}}")
    except Exception:
        return {{}}


def health(request):
    return JsonResponse({{"status": "online", "app": {json.dumps(app_title)}, "backend": "Django"}})


def auth_register(request):
    if request.method != "POST":
        return JsonResponse({{"message": "Method not allowed"}}, status=405)
    data = _body(request)
    try:
        return JsonResponse(db_store.register_user(data.get("name", ""), data.get("email", ""), data.get("password", ""), data.get("role", "user")), status=201)
    except ValueError as e:
        return JsonResponse({{"message": str(e)}}, status=400)


def auth_login(request):
    if request.method != "POST":
        return JsonResponse({{"message": "Method not allowed"}}, status=405)
    data = _body(request)
    user = db_store.login_user(data.get("email", ""), data.get("password", ""))
    if not user:
        return JsonResponse({{"message": "Invalid email or password"}}, status=401)
    return JsonResponse(user)


def auth_me(request):
    user = db_store.decode_token(request.headers.get("Authorization"))
    if not user:
        return JsonResponse({{"message": "Not authorized"}}, status=401)
    return JsonResponse(user)


def my_orders(request):
    user = db_store.decode_token(request.headers.get("Authorization"))
    if not user:
        return JsonResponse({{"message": "Not authorized"}}, status=401)
    orders = [o for o in db_store.list_records("orders") if (o.get("user", {{}}).get("_id") if isinstance(o.get("user"), dict) else o.get("user")) == user["_id"]]
    return JsonResponse(orders, safe=False)


def order_status(request, item_id):
    if not db_store.decode_token(request.headers.get("Authorization")):
        return JsonResponse({{"message": "Not authorized"}}, status=401)
    updated = db_store.update_record("orders", item_id, {{"status": _body(request).get("status")}})
    if not updated:
        return JsonResponse({{"message": "Order not found"}}, status=404)
    return JsonResponse(updated)


def add_menu_item(request, item_id):
    if not db_store.decode_token(request.headers.get("Authorization")):
        return JsonResponse({{"message": "Not authorized"}}, status=401)
    payload = _body(request)
    payload["restaurant"] = item_id
    return JsonResponse(db_store.create_record("menuitems", payload), status=201)


def match_records(request):
    done = [m for m in db_store.list_records("matches") if m.get("status") == "Completed"]
    return JsonResponse({{"totalCompletedMatches": len(done), "records": done}})


def update_match_score(request, item_id):
    if not db_store.decode_token(request.headers.get("Authorization")):
        return JsonResponse({{"message": "Not authorized"}}, status=401)
    match = db_store.get_record("matches", item_id)
    if not match:
        return JsonResponse({{"message": "Match not found"}}, status=404)
    data = _body(request)
    match["status"] = "Live"
    innings = match.get("currentInnings", "teamA")
    score_key = "teamAScore" if innings == "teamA" else "teamBScore"
    score = dict(match.get(score_key) or {{"runs": 0, "wickets": 0, "overs": 0, "balls": 0}})
    score["runs"] += int(data.get("runsToAdd", 0) or 0)
    if data.get("isWicket") and score["wickets"] < 10:
        score["wickets"] += 1
    if not data.get("isExtra"):
        score["balls"] += 1
        if score["balls"] >= 6:
            score["overs"] += 1
            score["balls"] = 0
    match[score_key] = score
    if data.get("markCompleted"):
        match["status"] = "Completed"
        match["result"] = data.get("result") or "Match Completed"
    updated = db_store.update_record("matches", item_id, match)
    return JsonResponse(updated)


def collection_root(request, collection):
    if request.method == "GET":
        if collection == "users":
            safe_users = [{{k: v for k, v in u.items() if k != "password"}} for u in db_store.list_records("users")]
            return JsonResponse(safe_users, safe=False)
        return JsonResponse(db_store.list_records(collection, dict(request.GET.items())), safe=False)
    if request.method == "POST":
        user = db_store.decode_token(request.headers.get("Authorization"))
        if not user:
            return JsonResponse({{"message": "Not authorized, please sign in first"}}, status=401)
        return JsonResponse(db_store.create_record(collection, _body(request), user), status=201)
    return JsonResponse({{"message": "Method not allowed"}}, status=405)


def collection_item(request, collection, item_id):
    if request.method == "GET":
        doc = db_store.get_record(collection, item_id)
        if not doc:
            return JsonResponse({{"message": "Record not found"}}, status=404)
        if collection == "restaurants":
            menu = [m for m in db_store.list_records("menuitems") if m.get("restaurant") == item_id]
            return JsonResponse({{"restaurant": doc, "menu": menu}})
        if collection == "teams":
            players = [p for p in db_store.list_records("players") if (p.get("team", {{}}).get("_id") if isinstance(p.get("team"), dict) else p.get("team")) == item_id]
            return JsonResponse({{"team": doc, "players": players}})
        return JsonResponse(doc)
    user = db_store.decode_token(request.headers.get("Authorization"))
    if not user:
        return JsonResponse({{"message": "Not authorized, please sign in first"}}, status=401)
    if request.method == "PUT":
        updated = db_store.update_record(collection, item_id, _body(request))
        return JsonResponse(updated or {{"message": "Not found"}}, status=200 if updated else 404)
    if request.method == "DELETE":
        ok = db_store.delete_record(collection, item_id)
        return JsonResponse({{"message": "Removed successfully" if ok else "Not found"}}, status=200 if ok else 404)
    return JsonResponse({{"message": "Method not allowed"}}, status=405)
'''
        backend_files = [
            {"path": "backend/manage.py", "name": "manage.py", "category": "backend", "language": "python", "content": django_manage},
            {"path": "backend/db_store.py", "name": "db_store.py", "category": "backend", "language": "python", "content": db_store_py},
            {"path": "backend/core/__init__.py", "name": "__init__.py", "category": "backend", "language": "python", "content": ""},
            {"path": "backend/core/settings.py", "name": "settings.py", "category": "backend", "language": "python", "content": django_settings},
            {"path": "backend/core/urls.py", "name": "urls.py", "category": "backend", "language": "python", "content": django_urls},
            {"path": "backend/core/views.py", "name": "views.py", "category": "backend", "language": "python", "content": django_views},
            {"path": "backend/requirements.txt", "name": "requirements.txt", "category": "backend", "language": "plaintext", "content": requirements_txt},
        ]
        backend_cmd = "python backend/manage.py runserver 127.0.0.1:8001 --noreload"
    else:
        requirements_txt = f"fastapi>=0.115.0\nuvicorn[standard]>=0.32.0\npydantic>=2.9.0\nPyJWT>=2.10.0\npython-dotenv>=1.0.1\n{db_req}"
        fastapi_main = f'''from typing import Any, Dict, Optional
from fastapi import FastAPI, Header, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import db_store

db_store.init_persistence()

app = FastAPI(title={json.dumps(app_title)}, version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.get("/api/health")
def health():
    return {{"status": "online", "app": {json.dumps(app_title)}, "backend": "FastAPI"}}


@app.post("/api/auth/register")
def auth_register(body: Dict[str, Any]):
    try:
        return JSONResponse(db_store.register_user(body.get("name", ""), body.get("email", ""), body.get("password", ""), body.get("role", "user")), status_code=201)
    except ValueError as e:
        return JSONResponse({{"message": str(e)}}, status_code=400)


@app.post("/api/auth/login")
def auth_login(body: Dict[str, Any]):
    user = db_store.login_user(body.get("email", ""), body.get("password", ""))
    if not user:
        return JSONResponse({{"message": "Invalid email or password"}}, status_code=401)
    return user


@app.get("/api/auth/me")
def auth_me(authorization: Optional[str] = Header(default=None)):
    user = db_store.decode_token(authorization)
    if not user:
        return JSONResponse({{"message": "Not authorized"}}, status_code=401)
    return user


@app.get("/api/orders/myorders")
def my_orders(authorization: Optional[str] = Header(default=None)):
    user = db_store.decode_token(authorization)
    if not user:
        return JSONResponse({{"message": "Not authorized"}}, status_code=401)
    return [o for o in db_store.list_records("orders") if (o.get("user", {{}}).get("_id") if isinstance(o.get("user"), dict) else o.get("user")) == user["_id"]]


@app.put("/api/orders/{{item_id}}/status")
def update_order_status(item_id: str, body: Dict[str, Any], authorization: Optional[str] = Header(default=None)):
    if not db_store.decode_token(authorization):
        return JSONResponse({{"message": "Not authorized"}}, status_code=401)
    updated = db_store.update_record("orders", item_id, {{"status": body.get("status")}})
    if not updated:
        return JSONResponse({{"message": "Order not found"}}, status_code=404)
    return updated


@app.post("/api/restaurants/{{item_id}}/menu")
def add_menu_item(item_id: str, body: Dict[str, Any], authorization: Optional[str] = Header(default=None)):
    if not db_store.decode_token(authorization):
        return JSONResponse({{"message": "Not authorized"}}, status_code=401)
    body["restaurant"] = item_id
    return JSONResponse(db_store.create_record("menuitems", body), status_code=201)


@app.get("/api/matches/records")
def match_records():
    done = [m for m in db_store.list_records("matches") if m.get("status") == "Completed"]
    return {{"totalCompletedMatches": len(done), "records": done}}


@app.put("/api/matches/{{item_id}}/score")
def update_match_score(item_id: str, body: Dict[str, Any], authorization: Optional[str] = Header(default=None)):
    if not db_store.decode_token(authorization):
        return JSONResponse({{"message": "Not authorized"}}, status_code=401)
    match = db_store.get_record("matches", item_id)
    if not match:
        return JSONResponse({{"message": "Match not found"}}, status_code=404)
    match["status"] = "Live"
    innings = match.get("currentInnings", "teamA")
    score_key = "teamAScore" if innings == "teamA" else "teamBScore"
    score = dict(match.get(score_key) or {{"runs": 0, "wickets": 0, "overs": 0, "balls": 0}})
    score["runs"] += int(body.get("runsToAdd", 0) or 0)
    if body.get("isWicket") and score["wickets"] < 10:
        score["wickets"] += 1
    if not body.get("isExtra"):
        score["balls"] += 1
        if score["balls"] >= 6:
            score["overs"] += 1
            score["balls"] = 0
    match[score_key] = score
    if body.get("markCompleted"):
        match["status"] = "Completed"
        match["result"] = body.get("result") or "Match Completed"
    return db_store.update_record("matches", item_id, match)


@app.get("/api/{{collection}}")
def list_collection(collection: str, request: Request):
    if collection == "users":
        return [{{k: v for k, v in u.items() if k != "password"}} for u in db_store.list_records("users")]
    return db_store.list_records(collection, dict(request.query_params))


@app.get("/api/{{collection}}/{{item_id}}")
def get_collection_item(collection: str, item_id: str):
    doc = db_store.get_record(collection, item_id)
    if not doc:
        return JSONResponse({{"message": "Record not found"}}, status_code=404)
    if collection == "restaurants":
        menu = [m for m in db_store.list_records("menuitems") if m.get("restaurant") == item_id]
        return {{"restaurant": doc, "menu": menu}}
    if collection == "teams":
        players = [p for p in db_store.list_records("players") if (p.get("team", {{}}).get("_id") if isinstance(p.get("team"), dict) else p.get("team")) == item_id]
        return {{"team": doc, "players": players}}
    return doc


@app.post("/api/{{collection}}")
def create_collection_item(collection: str, body: Dict[str, Any], authorization: Optional[str] = Header(default=None)):
    user = db_store.decode_token(authorization)
    if not user:
        return JSONResponse({{"message": "Not authorized, please sign in first"}}, status_code=401)
    return JSONResponse(db_store.create_record(collection, body, user), status_code=201)


@app.put("/api/{{collection}}/{{item_id}}")
def update_collection_item(collection: str, item_id: str, body: Dict[str, Any], authorization: Optional[str] = Header(default=None)):
    if not db_store.decode_token(authorization):
        return JSONResponse({{"message": "Not authorized, please sign in first"}}, status_code=401)
    updated = db_store.update_record(collection, item_id, body)
    if not updated:
        return JSONResponse({{"message": "Record not found"}}, status_code=404)
    return updated


@app.delete("/api/{{collection}}/{{item_id}}")
def delete_collection_item(collection: str, item_id: str, authorization: Optional[str] = Header(default=None)):
    if not db_store.decode_token(authorization):
        return JSONResponse({{"message": "Not authorized, please sign in first"}}, status_code=401)
    if not db_store.delete_record(collection, item_id):
        return JSONResponse({{"message": "Record not found"}}, status_code=404)
    return {{"message": "Removed successfully"}}
'''
        backend_files = [
            {"path": "backend/main.py", "name": "main.py", "category": "backend", "language": "python", "content": fastapi_main},
            {"path": "backend/db_store.py", "name": "db_store.py", "category": "backend", "language": "python", "content": db_store_py},
            {"path": "backend/requirements.txt", "name": "requirements.txt", "category": "backend", "language": "plaintext", "content": requirements_txt},
        ]
        backend_cmd = "python -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8001"

    root_pkg = json.dumps({
        "name": slug,
        "version": "1.0.0",
        "description": f"{app_title} - Generated by CodeMind AI",
        "private": True,
        "scripts": {
            "backend": backend_cmd,
            "client": "npm run dev --prefix client",
            "dev": f"concurrently -n \"PYTHON,CLIENT\" -c \"blue,green\" \"{backend_cmd}\" \"npm run dev --prefix client\"",
        },
        "devDependencies": {"concurrently": "^8.2.2"},
    }, indent=2)

    run_bat = (
        f"@echo off\ntitle {app_title} - CodeMind AI\n"
        f"echo ========================================================\n"
        f"echo   {app_title}\n"
        f"echo ========================================================\n"
        f"pip install -r backend\\requirements.txt\n"
        f"call npm install\n"
        f"call npm install --prefix client\n"
        f"echo - Frontend: http://localhost:3000\n"
        f"echo - Backend:  http://127.0.0.1:8001\n"
        f"call npm run dev\npause\n"
    )

    readme = (
        f"# {app_title}\n\n"
        f"{(node_bp.get('requirementsAnalysis') or {}).get('overview', '')}\n\n"
        f"## Quick Start\n"
        f"1. Double-click `run.bat` (or run `pip install -r backend/requirements.txt && npm install && npm install --prefix client && npm run dev`).\n"
        f"2. Open **http://localhost:3000** (Backend API runs on **http://127.0.0.1:8001**).\n"
    )

    env_db_line = (
        f"MYSQL_HOST=127.0.0.1\nMYSQL_PORT=3306\nMYSQL_USER=root\nMYSQL_PASSWORD=\nMYSQL_DATABASE={sql_db_name}\n"
        if db_mode == "mysql"
        else f"DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/{sql_db_name}\n"
        if db_mode == "postgresql"
        else "SQLITE_PATH=data/app.db\n"
        if db_mode == "sqlite"
        else f"MONGODB_URI=mongodb://127.0.0.1:27017/{sql_db_name}\n"
    )
    extra_db_files: List[Dict[str, Any]] = []
    if db_mode != "mongodb":
        extra_db_files.append({
            "path": "database/schema.sql",
            "name": "schema.sql",
            "category": "database",
            "language": "sql",
            "content": _build_sql_schema(schema_design, db_mode, slug),
        })

    files: List[Dict[str, Any]] = [
        {"path": "package.json", "name": "package.json", "category": "root", "language": "json", "content": root_pkg},
        {"path": "run.bat", "name": "run.bat", "category": "root", "language": "bat", "content": run_bat},
        {"path": "README.md", "name": "README.md", "category": "documentation", "language": "markdown", "content": readme},
        {"path": ".env.example", "name": ".env.example", "category": "config", "language": "dotenv", "content": f"PORT=8001\n{env_db_line}JWT_SECRET=codemind-production-secret-key-2026\n"},
        *extra_db_files,
        *backend_files,
        *client_files,
    ]

    return {
        "title": app_title,
        "prompt": prompt,
        "techStack": {
            "frontend": fe_choice,
            "backend": be_choice,
            "database": db_choice,
            "auth": "JWT + PBKDF2",
            "styling": "Tailwind CSS",
        },
        "requirementsAnalysis": node_bp.get("requirementsAnalysis"),
        "projectPlan": node_bp.get("projectPlan"),
        "architecture": {
            "pattern": f"{fe_choice} Multi-Page UI + {be_choice} REST API",
            "description": (node_bp.get("requirementsAnalysis") or {}).get("overview", ""),
            "components": [
                {"name": fe_choice, "technology": fe_choice, "role": "Domain-Themed Client UI"},
                {"name": be_choice, "technology": be_choice, "role": "REST API, JWT Auth & Dual-Mode Persistence"},
            ],
        },
        "folderStructure": [
            {"name": "backend/", "type": "folder", "description": f"{be_choice} server & {db_choice} persistence store"},
            {"name": "client/", "type": "folder", "description": f"Full domain-themed {fe_choice} frontend"},
            *([{"name": "database/schema.sql", "type": "file", "description": f"{db_choice} relational SQL schema"}] if db_mode != "mongodb" else []),
        ],
        "schemaDesign": schema_design,
        "apiEndpoints": node_bp.get("apiEndpoints"),
        "visualDesign": node_bp.get("visualDesign") or tech_options.get("_visualDesign"),
        "seedStore": seed_store,
        "files": files,
        "setupGuide": {
            "steps": [{"title": "1-Click Launch", "command": "run.bat (Frontend :3000 + Python API :8001)"}],
            "defaultAccounts": (node_bp.get("setupGuide") or {}).get("defaultAccounts", []),
        },
    }


async def generate_complete_blueprint(prompt: str, tech_options: Dict[str, Any]) -> Dict[str, Any]:
    if _is_python_backend_requested(tech_options):
        return await generate_python_fullstack_project(prompt, tech_options)
    return await run_node_generator({"action": "generate", "prompt": prompt, "techSelection": tech_options})


def build_project_zip_bytes(project: Dict[str, Any]) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        seen = set()
        for f in project.get("files") or []:
            fpath = (f.get("path") or f.get("name") or "").lstrip("/")
            if not fpath or fpath in seen:
                continue
            seen.add(fpath)
            zf.writestr(fpath, f.get("content") or "")
    return buf.getvalue()


def build_bundle_zip_bytes(project: Dict[str, Any], pdf_bytes: bytes, docx_bytes: bytes) -> bytes:
    slug = _slugify(project.get("title", "project"))
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        seen = set()
        for f in project.get("files") or []:
            fpath = (f.get("path") or f.get("name") or "").lstrip("/")
            if not fpath or fpath in seen:
                continue
            seen.add(fpath)
            zf.writestr(fpath, f.get("content") or "")
        zf.writestr(f"docs/{slug}-documentation.pdf", pdf_bytes)
        zf.writestr(f"docs/{slug}-documentation.docx", docx_bytes)
        zf.writestr("docs/TECHNICAL_GUIDE.md", build_project_markdown(project))
    return buf.getvalue()
