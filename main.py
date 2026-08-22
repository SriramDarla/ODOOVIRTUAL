from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import auth, employees, attendance, timeoff

app = FastAPI(title="Ledger HR API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this once you deploy for real
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(employees.router)
app.include_router(attendance.router)
app.include_router(timeoff.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "Ledger HR API"}
