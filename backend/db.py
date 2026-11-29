import os
import sqlite3
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

DEFAULT_DB_PATH = os.getenv("DB_PATH", "tractionlab.db")


def get_conn(db_path: str | None = None) -> sqlite3.Connection:
    path = db_path or os.getenv("DB_PATH", DEFAULT_DB_PATH)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    if path != ":memory:":
        conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def _ensure_columns(conn: sqlite3.Connection) -> None:
    def add_col_if_missing(table: str, col: str, col_type: str):
        try:
            cursor = conn.execute(f"PRAGMA table_info({table})")
            existing_cols = [row[1] for row in cursor.fetchall()]
            if col not in existing_cols:
                conn.execute(f"ALTER TABLE {table} ADD COLUMN {col} {col_type}")
        except Exception:
            pass

    add_col_if_missing("apps", "category", "TEXT")
    add_col_if_missing("apps", "created_at", "TEXT")
    add_col_if_missing("personas_ratings", "persona_role", "TEXT")
    add_col_if_missing("matches", "similarity", "REAL")
    add_col_if_missing("matches", "budget_fit", "REAL")
    add_col_if_missing("buyers_needs", "created_at", "TEXT")

    try:
        conn.execute("UPDATE apps SET created_at = datetime('now') WHERE created_at IS NULL")
        conn.execute("UPDATE buyers_needs SET created_at = datetime('now') WHERE created_at IS NULL")
    except Exception:
        pass

    try:
        cursor = conn.execute("SELECT sql FROM sqlite_master WHERE name='variants'")
        row = cursor.fetchone()
        if row and row[0] and "'post'" not in row[0]:
            conn.execute("ALTER TABLE variants RENAME TO _variants_old")
            conn.execute("""
            CREATE TABLE variants (
                id TEXT PRIMARY KEY,
                app_id TEXT NOT NULL,
                kind TEXT NOT NULL CHECK(kind IN ('landing', 'ad', 'post')),
                content TEXT,
                resonance_mean REAL
            )
            """)
            conn.execute("INSERT OR IGNORE INTO variants (id, app_id, kind, content, resonance_mean) SELECT id, app_id, kind, content, resonance_mean FROM _variants_old")
            conn.execute("DROP TABLE _variants_old")
    except Exception:
        pass


def init_db(db_path: str | None = None) -> None:
    schema_file = Path(__file__).parent / "schema.sql"
    schema_sql = schema_file.read_text(encoding="utf-8")
    conn = get_conn(db_path)
    try:
        conn.executescript(schema_sql)
        _ensure_columns(conn)
        conn.commit()
    finally:
        conn.close()
