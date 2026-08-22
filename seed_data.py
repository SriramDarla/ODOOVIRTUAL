"""
Database Seeder for Ledger HR.
Populates realistic demo data:
- Keeps existing HR admin if present, or creates one
- Seeds 6 diverse employees with full profiles (Personal, Private, Salary)
- Seeds attendance records for the current week for all employees
- Seeds time off allocations and time off requests (pending, approved, rejected)
"""

import uuid
from datetime import date, timedelta
from pathlib import Path
from tinydb import TinyDB, Query
from tinydb.storages import JSONStorage

# Security & utilities
from app.security import hash_password, generate_temp_password
from app.utils import generate_login_id, company_code_from_name, work_hours, extra_hours, calc_salary_breakdown

DB_PATH = Path(__file__).resolve().parent / "hrm_db.json"
db = TinyDB(DB_PATH, storage=JSONStorage)

companies = db.table("companies")
users = db.table("users")
attendance = db.table("attendance")
timeoff_requests = db.table("timeoff_requests")
timeoff_allocations = db.table("timeoff_allocations")
Q = Query()

def seed():
    print("🌱 Starting Ledger HR Database Seeding...")

    # 1. Find or create company
    existing_companies = companies.all()
    if existing_companies:
        company = existing_companies[0]
        company_id = company["id"]
        company_code = company.get("code", "LD")
        print(f"🏢 Using existing company: {company.get('name')} (Code: {company_code})")
    else:
        company_id = str(uuid.uuid4())
        company_code = "LD"
        company = {
            "id": company_id,
            "name": "Ledger Soundworks",
            "code": company_code,
            "logo_url": None
        }
        companies.insert(company)
        print(f"🏢 Created company: {company['name']} (Code: {company_code})")

    # 2. Check for existing admin, or create one
    admin_users = users.search((Q.company_id == company_id) & (Q.role == "admin"))
    if admin_users:
        admin = admin_users[0]
        admin_id = admin["id"]
        print(f"👑 Found existing HR Admin: {admin['name']} (Login ID: {admin['login_id']})")
    else:
        admin_id = str(uuid.uuid4())
        admin_login_id = generate_login_id(company_code, "Priya", "Nair", 2024, 1)
        admin = {
            "id": admin_id,
            "company_id": company_id,
            "login_id": admin_login_id,
            "first_name": "Priya",
            "last_name": "Nair",
            "name": "Priya Nair",
            "email": "priya.nair@ledgersound.com",
            "phone": "+91 98765 00001",
            "password_hash": hash_password("Password123!"),
            "role": "admin",
            "job_title": "Head of People & Culture",
            "department": "Human Resources",
            "date_of_joining": "2022-03-15",
            "monthly_wage": 95000,
            "status": "present",
            "personal_info": {
                "about": "Passionate about building creative teams and supporting sound designers & engineers.",
                "skills": ["Talent Acquisition", "People Ops", "Conflict Resolution", "Performance Mgmt"],
                "love_about_job": "Connecting talented audio artists with projects they love.",
                "interests": ["Ceramics", "Trail Running", "Jazz Vinyl"],
                "certifications": ["SHRM-SCP", "CIPD Level 7"]
            },
            "private_info": {
                "address": "42 Palm Grove, Indiranagar, Bengaluru, KA 560038",
                "personal_email": "priya.personal@gmail.com",
                "personal_phone": "+91 98765 00001",
                "dob": "1991-06-14",
                "marital_status": "Married",
                "emergency_contact": "Arjun Nair (Spouse) · +91 98765 99991"
            }
        }
        users.insert(admin)
        print(f"👑 Created HR Admin: Priya Nair (Login ID: {admin_login_id}, Password: Password123!)")

    # Ensure admin has time off allocation
    if not timeoff_allocations.get(Q.user_id == admin_id):
        timeoff_allocations.insert({
            "id": str(uuid.uuid4()),
            "company_id": company_id,
            "user_id": admin_id,
            "paid": 22,
            "sick": 7,
            "unpaid": None
        })

    # 3. Employee definitions
    employee_seeds = [
        {
            "first_name": "Rahul",
            "last_name": "Menon",
            "email": "rahul.menon@ledgersound.com",
            "phone": "+91 98765 00002",
            "job_title": "Lead Sound Engineer",
            "department": "Studio Operations",
            "date_of_joining": "2023-01-10",
            "monthly_wage": 72000,
            "about": "Specializes in surround sound mixing, Atmos mastering, and dynamic game audio implementation.",
            "skills": ["Pro Tools Ultimate", "Dolby Atmos", "Logic Pro", "Foley Recording", "Wwise"],
            "love_about_job": "Hearing a film score come alive in full spatial audio for the first time.",
            "interests": ["Analog Synthesizers", "Coffee Roasting", "Cycling"],
            "certifications": ["Avid Certified Pro Tools Operator", "Dolby Atmos Certified"],
            "address": "18 Church Street, Central Residency, Bengaluru, KA 560001",
            "dob": "1994-11-20",
            "marital_status": "Single",
            "emergency_contact": "Sunita Menon (Mother) · +91 98765 99992",
            "paid_leaves": 19,
            "sick_leaves": 5,
        },
        {
            "first_name": "Fatima",
            "last_name": "Sheikh",
            "email": "fatima.sheikh@ledgersound.com",
            "phone": "+91 98765 00003",
            "job_title": "Original Score Composer",
            "department": "Creative Audio",
            "date_of_joining": "2023-05-02",
            "monthly_wage": 68000,
            "about": "Classical pianist turned contemporary film composer. Scores commercials, feature films, and indie games.",
            "skills": ["Orchestration", "Cubase", "String Arrangements", "Piano", "Ableton Live"],
            "love_about_job": "Finding that exact melodic motif that captures a character's emotion.",
            "interests": ["Chess", "Film Noir", "Acoustic Guitars"],
            "certifications": ["Trinity College London Piano Grade 8", "Berklee Film Scoring Specialization"],
            "address": "104 Lakeview Manor, Ulsoor, Bengaluru, KA 560008",
            "dob": "1996-03-12",
            "marital_status": "Single",
            "emergency_contact": "Dr. Yusuf Sheikh (Father) · +91 98765 99993",
            "paid_leaves": 21,
            "sick_leaves": 6,
        },
        {
            "first_name": "Dev",
            "last_name": "Kapoor",
            "email": "dev.kapoor@ledgersound.com",
            "phone": "+91 98765 00004",
            "job_title": "Foley & Sound Designer",
            "department": "Creative Audio",
            "date_of_joining": "2024-02-15",
            "monthly_wage": 48000,
            "about": "Creates custom sound effects, creature voices, and realistic textures from scratch.",
            "skills": ["Field Recording", "Reaper", "Soundminer", "Microphone Placement", "Modular Synthesis"],
            "love_about_job": "Turning everyday objects like celery and dry leaves into monster footstep sounds.",
            "interests": ["Wildlife Photography", "Vintage Mics", "Board Games"],
            "certifications": ["Sound Design for Interactive Media (NYFA)"],
            "address": "77 4th Cross, Koramangala 3rd Block, Bengaluru, KA 560034",
            "dob": "1998-08-25",
            "marital_status": "Single",
            "emergency_contact": "Meera Kapoor (Sister) · +91 98765 99994",
            "paid_leaves": 23,
            "sick_leaves": 7,
        },
        {
            "first_name": "Ananya",
            "last_name": "Rao",
            "email": "ananya.rao@ledgersound.com",
            "phone": "+91 98765 00005",
            "job_title": "Audio Producer & Client Lead",
            "department": "Production Management",
            "date_of_joining": "2023-08-01",
            "monthly_wage": 62000,
            "about": "Keeps recording sessions on schedule, coordinates agency clients, and manages post-production budgets.",
            "skills": ["Project Management", "Budgeting", "Client Relations", "Session Scheduling", "Asana/Notion"],
            "love_about_job": "The rush of delivering a high-stakes campaign mix right on deadline.",
            "interests": ["Rock Climbing", "Podcasting", "Contemporary Art"],
            "certifications": ["PMP - Project Management Professional", "Agile Certified Practitioner"],
            "address": "12 Richmond Town Heights, Bengaluru, KA 560025",
            "dob": "1995-09-18",
            "marital_status": "Married",
            "emergency_contact": "Karthik Rao (Spouse) · +91 98765 99995",
            "paid_leaves": 18,
            "sick_leaves": 4,
        },
        {
            "first_name": "Vikram",
            "last_name": "Sethi",
            "email": "vikram.sethi@ledgersound.com",
            "phone": "+91 98765 00006",
            "job_title": "Voiceover & ADR Recordist",
            "department": "Studio Operations",
            "date_of_joining": "2024-04-10",
            "monthly_wage": 52000,
            "about": "Directs and records voice actors for animation dubbing, localization, and national commercial spots.",
            "skills": ["ADR Tracking", "Voice Direction", "Izotope RX Audio Repair", "Neumann Mic Chains", "Source Connect"],
            "love_about_job": "Extracting the perfect emotional inflection from voice talent.",
            "interests": ["Voice Acting", "Stand-up Comedy", "Theatre"],
            "certifications": ["Izotope Certified RX Audio Repair Specialist"],
            "address": "5B Green Glen Layout, Bellandur, Bengaluru, KA 560103",
            "dob": "1997-12-05",
            "marital_status": "Single",
            "emergency_contact": "Rohan Sethi (Brother) · +91 98765 99996",
            "paid_leaves": 24,
            "sick_leaves": 7,
        },
        {
            "first_name": "Maya",
            "last_name": "Deshmukh",
            "email": "maya.deshmukh@ledgersound.com",
            "phone": "+91 98765 00007",
            "job_title": "Junior Audio Post Assistant",
            "department": "Studio Operations",
            "date_of_joining": "2024-06-01",
            "monthly_wage": 36000,
            "about": "Supports session setup, track cleanup, session archival, and quality control listening passes.",
            "skills": ["Session Prep", "Cable Management", "QC Listening", "DAW Templates", "Metadata Tagging"],
            "love_about_job": "Learning every day from industry veterans across diverse mixing projects.",
            "interests": ["Indie Rock", "Synthwave", "Guitar Effects Pedals"],
            "certifications": ["Diploma in Audio Engineering (SAE Institute)"],
            "address": "88 HSR Layout Sector 1, Bengaluru, KA 560102",
            "dob": "2001-04-19",
            "marital_status": "Single",
            "emergency_contact": "Anil Deshmukh (Father) · +91 98765 99997",
            "paid_leaves": 22,
            "sick_leaves": 6,
        },
    ]

    created_employees = []
    current_year = date.today().year

    for idx, e in enumerate(employee_seeds, start=2):
        # Check if user already exists with this email
        existing = users.get(Q.email == e["email"])
        if existing:
            created_employees.append(existing)
            continue

        user_id = str(uuid.uuid4())
        login_id = generate_login_id(company_code, e["first_name"], e["last_name"], current_year, idx)
        temp_pass = "Dayflow2026!"

        user_doc = {
            "id": user_id,
            "company_id": company_id,
            "login_id": login_id,
            "first_name": e["first_name"],
            "last_name": e["last_name"],
            "name": f"{e['first_name']} {e['last_name']}",
            "email": e["email"],
            "phone": e["phone"],
            "password_hash": hash_password(temp_pass),
            "role": "employee",
            "job_title": e["job_title"],
            "department": e["department"],
            "date_of_joining": e["date_of_joining"],
            "monthly_wage": e["monthly_wage"],
            "status": "present" if idx % 4 != 0 else "leave",
            "personal_info": {
                "about": e["about"],
                "skills": e["skills"],
                "love_about_job": e["love_about_job"],
                "interests": e["interests"],
                "certifications": e["certifications"]
            },
            "private_info": {
                "address": e["address"],
                "personal_email": e["email"].replace("ledgersound", "personal"),
                "personal_phone": e["phone"],
                "dob": e["dob"],
                "marital_status": e["marital_status"],
                "emergency_contact": e["emergency_contact"]
            }
        }
        users.insert(user_doc)
        created_employees.append(user_doc)

        # Time off allocation
        timeoff_allocations.insert({
            "id": str(uuid.uuid4()),
            "company_id": company_id,
            "user_id": user_id,
            "paid": e["paid_leaves"],
            "sick": e["sick_leaves"],
            "unpaid": None
        })

        print(f"  👤 Added Employee: {user_doc['name']} | ID: {login_id} | Password: {temp_pass}")

    # 4. Seed Attendance records for the past 7 days
    all_users = [admin] + created_employees
    today = date.today()

    sample_schedules = [
        ("09:02", "18:05"),
        ("08:58", "18:12"),
        ("09:15", "18:30"),
        ("09:00", "17:55"),
        ("09:20", "18:25"),
        ("08:50", "18:00"),
        ("09:05", "18:10"),
    ]

    for day_offset in range(7):
        curr_date = (today - timedelta(days=day_offset))
        curr_date_str = curr_date.isoformat()

        # Skip Sunday
        if curr_date.weekday() == 6:
            continue

        for i, u in enumerate(all_users):
            # Don't duplicate if already recorded
            if attendance.get((Q.user_id == u["id"]) & (Q.date == curr_date_str)):
                continue

            # Some employees might have different check-in times
            sched = sample_schedules[(i + day_offset) % len(sample_schedules)]
            check_in_time = sched[0]
            # If it's today, some might still be checked in (no checkout yet)
            check_out_time = sched[1] if (day_offset > 0 or i % 2 == 0) else None

            worked = work_hours(check_in_time, check_out_time) if check_out_time else None
            extra = extra_hours(worked) if worked else None

            attendance.insert({
                "id": str(uuid.uuid4()),
                "company_id": company_id,
                "user_id": u["id"],
                "date": curr_date_str,
                "check_in": check_in_time,
                "check_out": check_out_time,
                "work_hours": worked,
                "extra_hours": extra
            })

    print("📅 Seeded attendance history for all employees across the past week.")

    # 5. Seed Time Off Requests
    sample_requests = [
        {
            "user": created_employees[0], # Rahul Menon
            "type": "Paid Time off",
            "start_date": (today + timedelta(days=3)).isoformat(),
            "end_date": (today + timedelta(days=5)).isoformat(),
            "allocation_days": 3,
            "status": "pending"
        },
        {
            "user": created_employees[1], # Fatima Sheikh
            "type": "Paid Time off",
            "start_date": (today - timedelta(days=2)).isoformat(),
            "end_date": (today + timedelta(days=1)).isoformat(),
            "allocation_days": 4,
            "status": "approved"
        },
        {
            "user": created_employees[2], # Dev Kapoor
            "type": "Sick Leave",
            "start_date": (today + timedelta(days=6)).isoformat(),
            "end_date": (today + timedelta(days=6)).isoformat(),
            "allocation_days": 1,
            "attachment_name": "medical_prescription.pdf",
            "status": "pending"
        },
        {
            "user": created_employees[3], # Ananya Rao
            "type": "Paid Time off",
            "start_date": (today - timedelta(days=12)).isoformat(),
            "end_date": (today - timedelta(days=10)).isoformat(),
            "allocation_days": 3,
            "status": "approved"
        },
        {
            "user": created_employees[4], # Vikram Sethi
            "type": "Unpaid Leaves",
            "start_date": (today - timedelta(days=20)).isoformat(),
            "end_date": (today - timedelta(days=18)).isoformat(),
            "allocation_days": 3,
            "status": "rejected"
        },
    ]

    for req_data in sample_requests:
        u = req_data["user"]
        # Check if identical request exists
        if not timeoff_requests.get((Q.user_id == u["id"]) & (Q.start_date == req_data["start_date"])):
            timeoff_requests.insert({
                "id": str(uuid.uuid4()),
                "company_id": company_id,
                "user_id": u["id"],
                "name": u["name"],
                "type": req_data["type"],
                "start_date": req_data["start_date"],
                "end_date": req_data["end_date"],
                "allocation_days": req_data["allocation_days"],
                "attachment_name": req_data.get("attachment_name"),
                "status": req_data["status"]
            })

    print("🌴 Seeded sample time-off requests (Pending approvals, Approved calendar leaves, Rejected).")
    print("\n✨ Database seeding completed successfully!")

if __name__ == "__main__":
    seed()
