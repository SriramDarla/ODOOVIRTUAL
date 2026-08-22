import uuid
from fastapi import APIRouter, HTTPException, Depends
from ..database import timeoff_requests, timeoff_allocations, users, Q
from ..schemas import TimeOffRequestCreate, TimeOffDecision
from ..deps import get_current_user, require_admin

router = APIRouter(prefix="/timeoff", tags=["timeoff"])

TIME_OFF_TYPES = ["Paid Time off", "Sick Leave", "Unpaid Leaves"]

TYPE_TO_ALLOCATION_FIELD = {
    "Paid Time off": "paid",
    "Sick Leave": "sick",
    "Unpaid Leaves": "unpaid",
}


@router.get("/types")
def get_types():
    return TIME_OFF_TYPES


@router.get("/allocations")
def get_allocations(current=Depends(get_current_user)):
    if current["role"] == "admin":
        allocs = timeoff_allocations.search(Q.company_id == current["company_id"])
        by_user = {u["id"]: u for u in users.search(Q.company_id == current["company_id"])}
        return [
            {
                "user_id": a["user_id"],
                "name": by_user.get(a["user_id"], {}).get("name", "Unknown"),
                "paid": a["paid"],
                "sick": a["sick"],
                "unpaid": a["unpaid"],
            }
            for a in allocs
        ]
    else:
        a = timeoff_allocations.get(Q.user_id == current["id"])
        return a or {"paid": 0, "sick": 0, "unpaid": None}


@router.post("/requests")
def create_request(payload: TimeOffRequestCreate, current=Depends(get_current_user)):
    from datetime import date
    if payload.type not in TIME_OFF_TYPES:
        raise HTTPException(status_code=400, detail="Invalid time off type")
    if payload.start_date < date.today():
        raise HTTPException(
            status_code=400,
            detail="Applying for leave in the past is not possible. Please select today or a future date."
        )
    if payload.end_date < payload.start_date:
        raise HTTPException(status_code=400, detail="End date must be on or after start date")

    record = {
        "id": str(uuid.uuid4()),
        "company_id": current["company_id"],
        "user_id": current["id"],
        "name": current["name"],
        "type": payload.type,
        "start_date": payload.start_date.isoformat(),
        "end_date": payload.end_date.isoformat(),
        "allocation_days": payload.allocation_days,
        "attachment_name": payload.attachment_name,
        "status": "pending",
    }
    timeoff_requests.insert(record)
    return record


@router.get("/requests")
def list_requests(current=Depends(get_current_user)):
    if current["role"] == "admin":
        records = timeoff_requests.search(Q.company_id == current["company_id"])
    else:
        records = timeoff_requests.search(Q.user_id == current["id"])
    return sorted(records, key=lambda r: r["start_date"], reverse=True)


@router.put("/requests/{request_id}/decision")
def decide_request(request_id: str, payload: TimeOffDecision, admin=Depends(require_admin)):
    if payload.status not in ("approved", "rejected"):
        raise HTTPException(status_code=400, detail="Status must be 'approved' or 'rejected'")

    req = timeoff_requests.get(Q.id == request_id)
    if not req or req["company_id"] != admin["company_id"]:
        raise HTTPException(status_code=404, detail="Request not found")
    if req["status"] != "pending":
        raise HTTPException(status_code=400, detail="This request has already been decided")

    timeoff_requests.update({"status": payload.status}, Q.id == request_id)

    if payload.status == "approved":
        field = TYPE_TO_ALLOCATION_FIELD.get(req["type"])
        if field and field != "unpaid":
            alloc = timeoff_allocations.get(Q.user_id == req["user_id"])
            if alloc and isinstance(alloc.get(field), (int, float)):
                new_balance = max(alloc[field] - req["allocation_days"], 0)
                timeoff_allocations.update({field: new_balance}, Q.user_id == req["user_id"])

    return timeoff_requests.get(Q.id == request_id)
