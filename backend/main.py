from contextlib import asynccontextmanager
import json
import logging
from pathlib import Path
import sys
import time
from fastapi import FastAPI, HTTPException, Request, Response, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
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
# Avoid duplicate handlers if reloaded
if not root_logger.handlers:
    root_logger.addHandler(handler)
else:
    root_logger.handlers = [handler]

logger = logging.getLogger("tractionlab")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing TractionLab database...")
    init_db()
    logger.info("TractionLab database initialized.")
    yield
    logger.info("TractionLab shutting down.")


app = FastAPI(
    title="TractionLab API",
    description="Backend, data, and tracking service for TractionLab pre-revenue demand tests.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS setup — allow all origins for local UI integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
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


# Mount static files
static_dir = Path(__file__).parent / "static"
static_dir.mkdir(parents=True, exist_ok=True)
app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")


# Standardized error response contract: {"error": "message"}
@app.exception_handler(HTTPException)
async def custom_http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": str(exc.detail)},
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    error_msg = "; ".join(f"{err.get('loc', '')}: {err.get('msg', '')}" for err in exc.errors())
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"error": error_msg or "Validation error"},
    )


# Include all routers
app.include_router(apps.router)
app.include_router(landing.router)
app.include_router(events.router)
app.include_router(scoring.router)
app.include_router(needs.router)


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


@app.get("/")
def root():
    return {
        "service": "TractionLab API",
        "status": "online",
        "docs": "/docs",
        "health": "/health",
    }
