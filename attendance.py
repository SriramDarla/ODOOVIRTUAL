import uuid
from fastapi import APIRouter, HTTPException, Depends, Query as QueryParam
from ..database import attendance, users, Q
from ..utils import work_hours, extra_hours, today_str, now_hhmm
from ..deps import get_current_user, require_admin

router = APIRouter(prefix="/attendance", tags=["attendance"])


@router.post("/check-in")
def check_in(current=Depends(get_current_user)):
    today = today_str()
    existing = attendance.get((Q.user_id == current["id"]) & (Q.date == today))
    if existing and existing.get("check_in"):
        raise HTTPException(status_code=400, detail="Already checked in today")

    record = {
        "id": str(uuid.uuid4()),
        "company_id": current["company_id"],
        "user_id": current["id"],
        "date": today,
        "check_in": now_hhmm(),
        "check_out": None,
        "work_hours": None,
        "extra_hours": None,
    }
    if existing:
        attendance.update(record, Q.id == existing["id"])
    else:
        attendance.insert(record)

    users.update({"status": "present"}, Q.id == current["id"])
    return record


@router.post("/check-out")
def check_out(current=Depends(get_current_user)):
    today = today_str()
    existing = attendance.get((Q.user_id == current["id"]) & (Q.date == today))
    if not existing or not existing.get("check_in"):
        raise HTTPException(status_code=400, detail="You haven't checked in today")
    if existing.get("check_out"):
        raise HTTPException(status_code=400, detail="Already checked out today")

    check_out_time = now_hhmm()
    worked = work_hours(existing["check_in"], check_out_time)
    extra = extra_hours(worked)

    attendance.update({
        "check_out": check_out_time,
        "work_hours": worked,
        "extra_hours": extra,
    }, Q.id == existing["id"])

    return attendance.get(Q.id == existing["id"])


@router.get("/today-status")
def today_status(current=Depends(get_current_user)):
    today = today_str()
    existing = attendance.get((Q.user_id == current["id"]) & (Q.date == today))
    return existing or {"date": today, "check_in": None, "check_out": None}


@router.get("/me")
def my_attendance(current=Depends(get_current_user)):
    records = attendance.search(Q.user_id == current["id"])
    return sorted(records, key=lambda r: r["date"], reverse=True)


@router.get("/user/{user_id}")
def user_attendance(user_id: str, current=Depends(get_current_user)):
    if current["role"] != "admin" and current["id"] != user_id:
        raise HTTPException(status_code=403, detail="Forbidden")
    records = attendance.search((Q.company_id == current["company_id"]) & (Q.user_id == user_id))
    return sorted(records, key=lambda r: r["date"], reverse=True)


@router.get("")
def all_attendance_for_date(date: str = QueryParam(..., description="YYYY-MM-DD"), admin=Depends(require_admin)):
    company_users = {u["id"]: u for u in users.search(Q.company_id == admin["company_id"])}
    records = attendance.search((Q.company_id == admin["company_id"]) & (Q.date == date))
    by_user = {r["user_id"]: r for r in records}

    result = []
    for uid, u in company_users.items():
        r = by_user.get(uid, {})
        result.append({
            "user_id": uid,
            "name": u["name"],
            "check_in": r.get("check_in"),
            "check_out": r.get("check_out"),
            "work_hours": r.get("work_hours"),
            "extra_hours": r.get("extra_hours"),
        })
    return result


@router.get("/date/{date}")
def all_attendance_for_date_path(date: str, admin=Depends(require_admin)):
    return all_attendance_for_date(date=date, admin=admin)

