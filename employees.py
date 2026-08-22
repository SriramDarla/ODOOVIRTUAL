import uuid
from datetime import date
from fastapi import APIRouter, HTTPException, Depends
from ..database import users, timeoff_allocations, timeoff_requests, Q
from ..security import hash_password, generate_temp_password
from ..utils import generate_login_id, calc_salary_breakdown
from ..schemas import EmployeeCreate, PersonalInfoUpdate, PrivateInfoUpdate, SalaryUpdate
from ..deps import get_current_user, require_admin

router = APIRouter(prefix="/employees", tags=["employees"])


def _on_leave_today(user_id: str) -> bool:
    today = date.today().isoformat()
    approved = timeoff_requests.search((Q.user_id == user_id) & (Q.status == "approved"))
    return any(r["start_date"] <= today <= r["end_date"] for r in approved)


def _public_card(u: dict) -> dict:
    status = u.get("status", "present")
    if _on_leave_today(u["id"]):
        status = "leave"
    return {
        "id": u["id"],
        "name": u["name"],
        "login_id": u["login_id"],
        "role": u["role"],
        "job_title": u["job_title"],
        "department": u["department"],
        "status": status,
        "avatar_url": u.get("avatar_url"),
    }


@router.get("")
def list_employees(current=Depends(get_current_user)):
    company_users = users.search(Q.company_id == current["company_id"])
    return [_public_card(u) for u in company_users]


@router.post("")
def create_employee(payload: EmployeeCreate, admin=Depends(require_admin)):
    if users.get(Q.email == payload.email):
        raise HTTPException(status_code=400, detail="An account with this email already exists")

    from ..database import companies
    company = companies.get(Q.id == admin["company_id"])
    year = payload.date_of_joining.year
    serial = len(users.search(Q.company_id == admin["company_id"])) + 1
    login_id = generate_login_id(company["code"], payload.first_name, payload.last_name, year, serial)
    temp_password = generate_temp_password()

    user_id = str(uuid.uuid4())
    users.insert({
        "id": user_id,
        "company_id": admin["company_id"],
        "login_id": login_id,
        "first_name": payload.first_name,
        "last_name": payload.last_name,
        "name": f"{payload.first_name} {payload.last_name}",
        "email": payload.email,
        "phone": payload.phone,
        "password_hash": hash_password(temp_password),
        "role": payload.role,
        "job_title": payload.job_title,
        "department": payload.department,
        "date_of_joining": payload.date_of_joining.isoformat(),
        "monthly_wage": payload.monthly_wage,
        "status": "absent",
        "personal_info": {"about": "", "skills": [], "love_about_job": "", "interests": [], "certifications": []},
        "private_info": {"address": "", "personal_email": payload.email, "personal_phone": payload.phone,
                          "dob": None, "marital_status": "", "emergency_contact": ""},
    })

    timeoff_allocations.insert({
        "id": str(uuid.uuid4()),
        "company_id": admin["company_id"],
        "user_id": user_id,
        "paid": 24,
        "sick": 7,
        "unpaid": None,
    })

    return {
        "id": user_id,
        "login_id": login_id,
        "temporary_password": temp_password,
        "message": "Share this login ID and temporary password with the employee. They should change it after first login.",
    }


@router.get("/{employee_id}")
def get_employee(employee_id: str, current=Depends(get_current_user)):
    emp = users.get(Q.id == employee_id)
    if not emp or emp["company_id"] != current["company_id"]:
        raise HTTPException(status_code=404, detail="Employee not found")

    is_self = emp["id"] == current["id"]
    is_admin = current["role"] == "admin"

    status = emp.get("status", "present")
    if _on_leave_today(emp["id"]):
        status = "leave"

    data = {
        "id": emp["id"],
        "name": emp["name"],
        "login_id": emp["login_id"],
        "role": emp["role"],
        "job_title": emp["job_title"],
        "department": emp["department"],
        "status": status,
        "date_of_joining": emp.get("date_of_joining"),
        "avatar_url": emp.get("avatar_url"),
        "personal_info": emp.get("personal_info", {}),
    }

    if is_self or is_admin:
        data["private_info"] = emp.get("private_info", {})
        data["editable"] = True
    else:
        data["editable"] = False

    if is_admin:
        data["salary"] = calc_salary_breakdown(emp.get("monthly_wage", 0))

    return data


@router.put("/{employee_id}/personal-info")
def update_personal_info(employee_id: str, payload: PersonalInfoUpdate, current=Depends(get_current_user)):
    emp = users.get(Q.id == employee_id)
    if not emp or emp["company_id"] != current["company_id"]:
        raise HTTPException(status_code=404, detail="Employee not found")
    if emp["id"] != current["id"] and current["role"] != "admin":
        raise HTTPException(status_code=403, detail="Not allowed")

    payload_dict = payload.model_dump(exclude_unset=True)
    if "avatar_url" in payload_dict and payload_dict["avatar_url"] is not None:
        users.update({"avatar_url": payload_dict["avatar_url"]}, Q.id == employee_id)

    info_payload = {k: v for k, v in payload_dict.items() if k != "avatar_url"}
    updated = {**emp.get("personal_info", {}), **info_payload}
    users.update({"personal_info": updated}, Q.id == employee_id)
    return {"ok": True}


@router.put("/{employee_id}/private-info")
def update_private_info(employee_id: str, payload: PrivateInfoUpdate, current=Depends(get_current_user)):
    emp = users.get(Q.id == employee_id)
    if not emp or emp["company_id"] != current["company_id"]:
        raise HTTPException(status_code=404, detail="Employee not found")
    if emp["id"] != current["id"] and current["role"] != "admin":
        raise HTTPException(status_code=403, detail="Not allowed")

    payload_dict = payload.model_dump()
    if payload_dict.get("dob"):
        payload_dict["dob"] = str(payload_dict["dob"])
    updated = {**emp.get("private_info", {}), **{k: v for k, v in payload_dict.items() if v is not None}}
    users.update({"private_info": updated}, Q.id == employee_id)
    return {"ok": True}


@router.get("/{employee_id}/salary")
def get_salary(employee_id: str, admin=Depends(require_admin)):
    emp = users.get(Q.id == employee_id)
    if not emp or emp["company_id"] != admin["company_id"]:
        raise HTTPException(status_code=404, detail="Employee not found")
    return calc_salary_breakdown(emp.get("monthly_wage", 0))


@router.put("/{employee_id}/salary")
def update_salary(employee_id: str, payload: SalaryUpdate, admin=Depends(require_admin)):
    emp = users.get(Q.id == employee_id)
    if not emp or emp["company_id"] != admin["company_id"]:
        raise HTTPException(status_code=404, detail="Employee not found")
    users.update({"monthly_wage": payload.monthly_wage}, Q.id == employee_id)
    return calc_salary_breakdown(payload.monthly_wage)
