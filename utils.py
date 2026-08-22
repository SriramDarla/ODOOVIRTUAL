from datetime import date, datetime


def generate_login_id(company_code: str, first_name: str, last_name: str, year: int, serial: int) -> str:
    """
    Format shown in the spec:  <company code><first 2 letters of first+last name><year><4-digit serial>
    Example: OINARA20240001
    """
    f2 = (first_name[:2] or "XX").upper()
    l2 = (last_name[:2] or "XX").upper()
    return f"{company_code.upper()}{f2}{l2}{year}{serial:04d}"


def company_code_from_name(name: str) -> str:
    letters = "".join(ch for ch in name.upper() if ch.isalpha())
    return (letters[:2] or "CO")


def parse_hhmm(hhmm: str):
    h, m = hhmm.split(":")
    return int(h), int(m)


def work_hours(check_in: str, check_out: str) -> str:
    """Both are 'HH:MM' strings, returns 'HH:MM' worked."""
    ih, im = parse_hhmm(check_in)
    oh, om = parse_hhmm(check_out)
    mins = (oh * 60 + om) - (ih * 60 + im)
    if mins < 0:
        mins = 0
    h, m = divmod(mins, 60)
    return f"{h:02d}:{m:02d}"


def extra_hours(worked_hhmm: str, standard_hours: int = 8) -> str:
    h, m = parse_hhmm(worked_hhmm)
    mins = (h * 60 + m) - standard_hours * 60
    if mins <= 0:
        return "00:00"
    eh, em = divmod(mins, 60)
    return f"{eh:02d}:{em:02d}"


def calc_salary_breakdown(monthly_wage: float):
    basic = round(monthly_wage * 0.5)
    hra = round(basic * 0.5)
    standard_allowance = 4166
    lta = round(monthly_wage * 0.0833)
    fixed_allowance = max(monthly_wage - (basic + hra + standard_allowance + lta), 0)
    pf_employee = round(basic * 0.12)
    pf_employer = round(basic * 0.12)
    professional_tax = 200

    return {
        "monthly_wage": monthly_wage,
        "yearly_wage": monthly_wage * 12,
        "components": {
            "basic_salary": basic,
            "house_rent_allowance": hra,
            "standard_allowance": standard_allowance,
            "leave_travel_allowance": lta,
            "fixed_allowance": round(fixed_allowance),
        },
        "provident_fund": {
            "employee_contribution": pf_employee,
            "employer_contribution": pf_employer,
        },
        "professional_tax": professional_tax,
    }


def today_str() -> str:
    return date.today().isoformat()  # YYYY-MM-DD


def now_hhmm() -> str:
    return datetime.now().strftime("%H:%M")


def evaluate_password_strength(password: str) -> tuple[bool, str, str]:
    """
    Evaluates password strength.
    Returns: (is_acceptable: bool, level: 'weak'|'medium'|'strong', reason: str)
    Requirement: At least 'medium' strength (minimum 8 chars + at least 3 character classes).
    """
    if not password or len(password) < 8:
        return False, "weak", "Password must be at least 8 characters long."

    has_lower = any(c.islower() for c in password)
    has_upper = any(c.isupper() for c in password)
    has_digit = any(c.isdigit() for c in password)
    has_special = any(not c.isalnum() for c in password)

    score = sum([has_lower, has_upper, has_digit, has_special])

    if score < 3:
        missing = []
        if not has_lower: missing.append("lowercase letter")
        if not has_upper: missing.append("uppercase letter")
        if not has_digit: missing.append("number")
        if not has_special: missing.append("special character")
        return False, "weak", f"Password is too weak. Please include at least 3 types (missing: {', '.join(missing)})."

    if score >= 4 and len(password) >= 10:
        return True, "strong", "Strong password."

    return True, "medium", "Medium password strength."
