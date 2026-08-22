"""
NoSQL storage layer.

Uses TinyDB (a file-based, JSON-document NoSQL store) so the whole backend
runs with zero external services -- perfect when you don't have time to
install/configure a MongoDB server. Everything lives in one file:
backend/hrm_db.json

Swapping this for real MongoDB later only means rewriting this file to use
`motor`/`pymongo` -- every router just calls the functions below, so nothing
else has to change.
"""
from pathlib import Path
from tinydb import TinyDB, Query
from tinydb.storages import JSONStorage

DB_PATH = Path(__file__).resolve().parent.parent / "hrm_db.json"

db = TinyDB(DB_PATH, storage=JSONStorage)

companies = db.table("companies")
users = db.table("users")          # employees + admins
attendance = db.table("attendance")
timeoff_requests = db.table("timeoff_requests")
timeoff_allocations = db.table("timeoff_allocations")

Q = Query()

def flush():
    db.storage.flush()
