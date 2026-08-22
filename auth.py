import uuid
from datetime import date
from fastapi import APIRouter, HTTPException, Depends
from ..database import companies, users, Q
from ..security import hash_password, verify_password, create_access_token, generate_temp_password
from ..utils import generate_login_id, company_code_from_name, evaluate_password_strength
from ..schemas import SignupRequest, LoginRequest, TokenResponse, ChangePasswordRequest
from ..deps import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=TokenResponse)
def signup(payload: SignupRequest):
    if payload.password != payload.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")

    is_ok, level, reason = evaluate_password_strength(payload.password)
    if not is_ok:
        raise HTTPException(status_code=400, detail=reason)

    if users.get(Q.email == payload.email):
        raise HTTPException(status_code=400, detail="An account with this email already exists")

    company_id = str(uuid.uuid4())
    company_code = company_code_from_name(payload.company_name)
    companies.insert({
        "id": company_id,
        "name": payload.company_name,
        "code": company_code,
        "logo_url": None,
    })

    year = date.today().year
    login_id = generate_login_id(company_code, payload.admin_first_name, payload.admin_last_name, year, 1)

    user_id = str(uuid.uuid4())
    users.insert({
        "id": user_id,
        "company_id": company_id,
        "login_id": login_id,
        "first_name": payload.admin_first_name,
        "last_name": payload.admin_last_name,
        "name": f"{payload.admin_first_name} {payload.admin_last_name}",
        "email": payload.email,
        "phone": payload.phone,
        "password_hash": hash_password(payload.password),
        "role": "admin",
        "job_title": "HR Admin",
        "department": "Human Resources",
        "date_of_joining": date.today().isoformat(),
        "monthly_wage": 0,
        "status": "present",
        "personal_info": {"about": "", "skills": [], "love_about_job": "", "interests": [], "certifications": []},
        "private_info": {"address": "", "personal_email": payload.email, "personal_phone": payload.phone,
                          "dob": None, "marital_status": "", "emergency_contact": ""},
    })

    token = create_access_token({"sub": user_id})
    return TokenResponse(
        access_token=token,
        login_id=login_id,
        role="admin",
        user_id=user_id,
        name=f"{payload.admin_first_name} {payload.admin_last_name}",
        avatar_url=None,
    )


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest):
    user = users.get(Q.login_id == payload.login_id)
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid login ID or password")

    token = create_access_token({"sub": user["id"]})
    return TokenResponse(
        access_token=token,
        login_id=user["login_id"],
        role=user["role"],
        user_id=user["id"],
        name=user["name"],
        avatar_url=user.get("avatar_url"),
    )


@router.get("/me")
def me(user=Depends(get_current_user)):
    safe = {k: v for k, v in user.items() if k != "password_hash"}
    return safe


@router.post("/change-password")
def change_password(payload: ChangePasswordRequest, user=Depends(get_current_user)):
    if not verify_password(payload.old_password, user["password_hash"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")

    is_ok, level, reason = evaluate_password_strength(payload.new_password)
    if not is_ok:
        raise HTTPException(status_code=400, detail=reason)

    users.update({"password_hash": hash_password(payload.new_password)}, Q.id == user["id"])
    return {"ok": True, "message": "Password changed successfully."}
