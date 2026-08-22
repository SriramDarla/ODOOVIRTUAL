from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import date


# ---------- Auth ----------

class SignupRequest(BaseModel):
    company_name: str
    admin_first_name: str
    admin_last_name: str
    email: EmailStr
    phone: str
    password: str
    confirm_password: str


class LoginRequest(BaseModel):
    login_id: str
    password: str


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    login_id: str
    role: str
    user_id: str
    name: str
    avatar_url: Optional[str] = None


# ---------- Employees ----------

class EmployeeCreate(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    phone: str
    job_title: str
    department: str
    date_of_joining: date
    monthly_wage: float = 0
    role: str = "employee"  # "employee" | "admin"


class PersonalInfoUpdate(BaseModel):
    avatar_url: Optional[str] = None
    about: Optional[str] = None
    skills: Optional[List[str]] = None
    love_about_job: Optional[str] = None
    interests: Optional[List[str]] = None
    certifications: Optional[List[str]] = None



class PrivateInfoUpdate(BaseModel):
    address: Optional[str] = None
    personal_email: Optional[EmailStr] = None
    personal_phone: Optional[str] = None
    dob: Optional[date] = None
    marital_status: Optional[str] = None
    emergency_contact: Optional[str] = None


class SalaryUpdate(BaseModel):
    monthly_wage: float


# ---------- Attendance ----------

class AttendanceRecordOut(BaseModel):
    date: str
    check_in: Optional[str] = None
    check_out: Optional[str] = None
    work_hours: Optional[str] = None
    extra_hours: Optional[str] = None


# ---------- Time off ----------

class TimeOffRequestCreate(BaseModel):
    type: str  # "Paid Time off" | "Sick Leave" | "Unpaid Leaves"
    start_date: date
    end_date: date
    allocation_days: float
    attachment_name: Optional[str] = None


class TimeOffDecision(BaseModel):
    status: str  # "approved" | "rejected"
