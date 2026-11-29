from contextlib import asynccontextmanager
import json
import logging
import os
from pathlib import Path
import sys
import time
from fastapi import APIRouter, FastAPI, HTTPException, Request, Response, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from db import get_conn, init_db
from routers import apps, events, landing, needs, scoring

# --- Structured Logging Setup ---
class JSONLogFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        log_obj = {
            "timestamp": self.formatTime(record, "%Y-%m-%dT%H:%M:%S%z"),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if record.exc_info:
            log_obj["exception"] = self.formatException(record.exc_info)
        return json.dumps(log_obj)


handler = logging.StreamHandler(sys.stdout)
handler.setFormatter(JSONLogFormatter())
root_logger = logging.getLogger()
root_logger.setLevel(logging.INFO)
if not root_logger.handlers:
    root_logger.addHandler(handler)
else:
    root_logger.handlers = [handler]

logger = logging.getLogger("tractionlab")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing TractionLab database schema...")
    init_db()
    logger.info("TractionLab database initialized.")
    yield
    logger.info("TractionLab shutting down.")


app = FastAPI(
    title="TractionLab API",
    description="Backend, data, and tracking service for TractionLab pre-revenue demand tests.",
    version="2.0.0",
    lifespan=lifespan,
)

# CORS setup — exact origins (no wildcard with credentials)
cors_origins_env = os.getenv("CORS_ORIGINS", "http://localhost:3000")
allowed_origins = [o.strip() for o in cors_origins_env.split(",") if o.strip()]
if not allowed_origins:
    allowed_origins = ["http://localhost:3000"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Structured Request Logging Middleware
@app.middleware("http")
async def structured_logging_middleware(request: Request, call_next):
    start_time = time.time()
    try:
        response: Response = await call_next(request)
        duration_ms = round((time.time() - start_time) * 1000, 2)
        logger.info(
            json.dumps({
                "type": "http_request",
                "method": request.method,
                "path": request.url.path,
                "status_code": response.status_code,
                "duration_ms": duration_ms,
                "client_ip": request.client.host if request.client else "unknown",
            })
        )
        return response
    except Exception as exc:
        duration_ms = round((time.time() - start_time) * 1000, 2)
        logger.error(
            json.dumps({
                "type": "http_request_error",
                "method": request.method,
                "path": request.url.path,
                "error": str(exc),
                "duration_ms": duration_ms,
            })
        )
        raise exc


# Standardized error response contract: {"error": "message"}
@app.exception_handler(HTTPException)
async def custom_http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": str(exc.detail)},
    )


@app.exception_handler(404)
async def custom_404_handler(request: Request, exc):
    detail = getattr(exc, "detail", "Not Found")
    return JSONResponse(
        status_code=404,
        content={"error": str(detail)},
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    error_msg = "; ".join(f"{err.get('loc', '')}: {err.get('msg', '')}" for err in exc.errors())
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"error": error_msg or "Validation error"},
    )


# --- API Router with /api prefix ---
api_router = APIRouter(prefix="/api")
api_router.include_router(apps.router)
api_router.include_router(landing.router)
api_router.include_router(events.router)
api_router.include_router(scoring.router)
api_router.include_router(needs.router)


@api_router.get("/health")
@app.get("/health")
def health_check():
    """Health check endpoint to verify API and DB connectivity."""
    conn = get_conn()
    try:
        conn.execute("SELECT 1").fetchone()
        db_status = "connected"
    except Exception as exc:
        logger.error("Health check failure: %s", exc)
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"status": "unhealthy", "database": "disconnected", "error": str(exc)},
        )
    finally:
        conn.close()

    return {
        "status": "healthy",
        "service": "tractionlab",
        "database": db_status,
    }


app.include_router(api_router)


# --- SPA Production Static Serving ---
frontend_dist = Path(__file__).resolve().parent.parent / "frontend" / "dist"

if frontend_dist.exists() and (frontend_dist / "index.html").exists():
    assets_dir = frontend_dist / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="spa-assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # Do not catch /api routes
        if full_path.startswith("api/") or full_path == "api":
            raise HTTPException(status_code=404, detail="API route not found")
        file_path = frontend_dist / full_path
        if full_path and file_path.is_file():
            return FileResponse(file_path)
        return FileResponse(frontend_dist / "index.html")
else:
    @app.get("/")
    def root():
        return {
            "service": "TractionLab API",
            "status": "online",
            "api_prefix": "/api",
            "docs": "/docs",
            "health": "/health",
        }
