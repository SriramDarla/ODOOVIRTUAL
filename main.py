from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import companies, users, attendance, timeoff_requests, timeoff_allocations
from .routers import auth, employees, attendance as att_router, timeoff

app = FastAPI(title="Ledger HR API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(employees.router)
app.include_router(att_router.router)
app.include_router(timeoff.router)


@app.on_event("startup")
def verify_database_on_startup():
    try:
        user_count = len(users.all())
        if user_count == 0:
            print("Database empty on startup. Running seeder...")
            import subprocess, sys
            from pathlib import Path
            seed_script = Path(__file__).resolve().parent.parent / "seed_data.py"
            subprocess.run([sys.executable, str(seed_script)], check=True)
    except Exception as e:
        print(f"Database startup check warning: {e}")


@app.get("/")
def root():
    return {"status": "ok", "service": "Ledger HR API"}


@app.get("/health")
def health():
    try:
        total_users = len(users.all())
        total_companies = len(companies.all())
        return {
            "status": "healthy",
            "database": "accessible",
            "companies_count": total_companies,
            "users_count": total_users,
        }
    except Exception as e:
        return {"status": "degraded", "error": str(e)}
