import { useState, useEffect } from "react";

/**
 * EMPLOYEE DASHBOARD
 * Landing page after login. Top nav + employee grid (Employees tab),
 * check-in/out widget, avatar dropdown, and the employee profile view
 * (Personal / Private / Salary tabs — Salary only visible to Admin).
 *
 * Self-contained demo: role is a local toggle (top-right) so you can
 * preview Admin vs Employee without real auth wired up yet.
 */

function useHrmFonts() {
  useEffect(() => {
    const id = "hrm-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap";
    document.head.appendChild(link);
  }, []);
}

const EMPLOYEES = [
  {
    id: "e1",
    name: "Priya Nair",
    loginId: "OI·PRNA·2021·0001",
    role: "HR Admin",
    department: "Human Resources",
    status: "present",
    about:
      "Priya leads the HR function, focusing on hiring, onboarding, and keeping payroll running smoothly.",
    skills: ["Recruiting", "Payroll", "Conflict resolution"],
    loveAboutJob: "Helping new hires feel at home in their first week.",
    interests: ["Pottery", "Trail running"],
    certifications: ["SHRM-CP"],
    private: {
      address: "14 Palm Grove, Bengaluru, KA",
      personalEmail: "priya.n@personal.com",
      personalPhone: "+91 90000 00001",
      dob: "1992-04-12",
      marital: "Married",
      emergencyContact: "Arjun Nair · +91 90000 00099",
    },
    salary: { monthWage: 90000 },
  },
  {
    id: "e2",
    name: "Rahul Menon",
    loginId: "OI·RAME·2022·0004",
    role: "Sound Engineer",
    department: "Studio",
    status: "present",
    about: "Rahul mixes and masters most of the studio's client work.",
    skills: ["Pro Tools", "Mixing", "Foley"],
    loveAboutJob: "The first playback of a finished mix.",
    interests: ["Vinyl collecting"],
    certifications: [],
    private: {
      address: "8 Church Street, Bengaluru, KA",
      personalEmail: "rahul.m@personal.com",
      personalPhone: "+91 90000 00002",
      dob: "1995-11-02",
      marital: "Single",
      emergencyContact: "Anita Menon · +91 90000 00098",
    },
    salary: { monthWage: 62000 },
  },
  {
    id: "e3",
    name: "Fatima Sheikh",
    loginId: "OI·FASH·2023·0011",
    role: "Composer",
    department: "Studio",
    status: "leave",
    about: "Fatima writes original scores for film and brand work.",
    skills: ["Composition", "Orchestration"],
    loveAboutJob: "Scoring a scene that had no music yet.",
    interests: ["Chess"],
    certifications: ["Trinity Grade 8"],
    private: {
      address: "22 MG Road, Bengaluru, KA",
      personalEmail: "fatima.s@personal.com",
      personalPhone: "+91 90000 00003",
      dob: "1997-02-19",
      marital: "Single",
      emergencyContact: "Yusuf Sheikh · +91 90000 00097",
    },
    salary: { monthWage: 58000 },
  },
  {
    id: "e4",
    name: "Dev Kapoor",
    loginId: "OI·DEKA·2024·0018",
    role: "Production Assistant",
    department: "Studio",
    status: "absent",
    about: "Dev coordinates sessions and keeps the studio calendar sane.",
    skills: ["Scheduling", "Client comms"],
    loveAboutJob: "No two days look the same.",
    interests: ["Photography"],
    certifications: [],
    private: {
      address: "3 Indiranagar, Bengaluru, KA",
      personalEmail: "dev.k@personal.com",
      personalPhone: "+91 90000 00004",
      dob: "1999-07-30",
      marital: "Single",
      emergencyContact: "Meera Kapoor · +91 90000 00096",
    },
    salary: { monthWage: 32000 },
  },
];

const STATUS_COLOR = {
  present: "#4CAF6D",
  leave: "#E0B23B",
  absent: "#8a8578",
};

const STATUS_LABEL = {
  present: "Present in office",
  leave: "On leave",
  absent: "Absent — no time off applied",
};

function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// Deterministic "random" face photo per employee id, so the same
// employee always gets the same placeholder face across renders.
function avatarPhoto(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  const num = (hash % 70) + 1; // pravatar serves faces numbered 1–70
  return `https://i.pravatar.cc/150?img=${num}`;
}

function Avatar({ name, id, size = 40 }) {
  const photo = id ? avatarPhoto(id) : null;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        overflow: "hidden",
        background: "var(--hrm-ink-3)",
        border: "1px solid var(--hrm-line)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 600,
        fontSize: size * 0.36,
        color: "var(--hrm-paper)",
        flexShrink: 0,
      }}
    >
      {photo ? (
        <img
          src={photo}
          alt={name}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        initials(name)
      )}
    </div>
  );
}

function TopNav({ role, setRole, avatarOpen, setAvatarOpen, onMyProfile, currentUser, checkedIn }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 24px",
        borderBottom: "1px solid var(--hrm-line)",
        background: "var(--hrm-ink-2)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              overflow: "hidden",
              background: "var(--hrm-ink-3)",
              border: "1px solid var(--hrm-line)",
            }}
          >
            <img
              src="/ledger-logo.png"
              alt="Ledger HR"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <span style={{ fontWeight: 700, fontSize: 15 }}>Ledger HR</span>
        </div>
        <nav style={{ display: "flex", gap: 6 }}>
          {["Employees", "Attendance", "Time Off"].map((label) => (
            <div
              key={label}
              style={{
                padding: "6px 12px",
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 600,
                cursor: "default",
                color: label === "Employees" ? "#fff" : "var(--hrm-tape)",
                background: label === "Employees" ? "var(--hrm-signal)" : "transparent",
              }}
              title={label === "Employees" ? "" : "See Attendance.jsx / TimeOff.jsx"}
            >
              {label}
            </div>
          ))}
        </nav>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <button
          onClick={() => setRole(role === "admin" ? "employee" : "admin")}
          className="hrm-mono"
          style={{
            fontSize: 11,
            padding: "6px 10px",
            borderRadius: 6,
            border: "1px solid var(--hrm-line)",
            background: "var(--hrm-ink-3)",
            color: "var(--hrm-tape)",
            cursor: "pointer",
          }}
        >
          Viewing as: {role === "admin" ? "Admin" : "Employee"}
        </button>

        <div style={{ position: "relative" }}>
          <button
            onClick={() => setAvatarOpen(!avatarOpen)}
            style={{ background: "none", border: "none", cursor: "pointer", position: "relative", padding: 0 }}
            aria-label="Account menu"
          >
            <Avatar name={currentUser.name} id={currentUser.id} size={36} />
            <span
              style={{
                position: "absolute",
                bottom: -1,
                right: -1,
                width: 11,
                height: 11,
                borderRadius: "50%",
                background: checkedIn ? STATUS_COLOR.present : STATUS_COLOR.absent,
                border: "2px solid var(--hrm-ink-2)",
              }}
            />
          </button>
          {avatarOpen && (
            <div
              style={{
                position: "absolute",
                top: 46,
                right: 0,
                background: "var(--hrm-ink-3)",
                border: "1px solid var(--hrm-line)",
                borderRadius: 10,
                overflow: "hidden",
                minWidth: 150,
                boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
                zIndex: 20,
              }}
            >
              <button
                onClick={() => {
                  onMyProfile();
                  setAvatarOpen(false);
                }}
                style={dropdownItemStyle}
              >
                My Profile
              </button>
              <button
                onClick={() => setAvatarOpen(false)}
                style={{ ...dropdownItemStyle, color: "var(--hrm-signal)", borderTop: "1px solid var(--hrm-line)" }}
              >
                Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const dropdownItemStyle = {
  display: "block",
  width: "100%",
  textAlign: "left",
  padding: "10px 14px",
  background: "none",
  border: "none",
  color: "var(--hrm-paper)",
  fontSize: 13.5,
  fontWeight: 500,
  cursor: "pointer",
  fontFamily: "inherit",
};

function CheckInWidget({ checkedIn, onToggle }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  return (
    <div
      style={{
        background: "var(--hrm-ink-2)",
        border: "1px solid var(--hrm-line)",
        borderRadius: 12,
        padding: "16px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 20,
        marginBottom: 24,
      }}
    >
      <div>
        <div style={{ fontSize: 11, color: "var(--hrm-tape)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
          {checkedIn ? "Checked in at" : "Current time"}
        </div>
        <div className="hrm-mono" style={{ fontSize: 22, marginTop: 4 }}>{time}</div>
      </div>
      <button
        onClick={onToggle}
        style={{
          background: checkedIn ? "transparent" : "var(--hrm-signal)",
          color: checkedIn ? "var(--hrm-signal)" : "#fff",
          border: checkedIn ? "1px solid var(--hrm-signal)" : "none",
          borderRadius: 8,
          padding: "10px 22px",
          fontWeight: 600,
          fontSize: 13.5,
          cursor: "pointer",
        }}
      >
        {checkedIn ? "Check Out →" : "Check In →"}
      </button>
    </div>
  );
}

function EmployeeCard({ emp, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        textAlign: "left",
        background: "var(--hrm-ink-2)",
        border: "1px solid var(--hrm-line)",
        borderRadius: 12,
        padding: 16,
        cursor: "pointer",
        position: "relative",
        fontFamily: "inherit",
        color: "var(--hrm-paper)",
        transition: "border-color 0.15s, transform 0.15s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--hrm-signal)")}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--hrm-line)")}
    >
      <span
        title={STATUS_LABEL[emp.status]}
        style={{
          position: "absolute",
          top: 14,
          right: 14,
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: STATUS_COLOR[emp.status],
        }}
      />
      <Avatar name={emp.name} id={emp.id} size={44} />
      <div style={{ marginTop: 12, fontWeight: 600, fontSize: 14.5 }}>{emp.name}</div>
      <div style={{ fontSize: 12.5, color: "var(--hrm-tape)", marginTop: 2 }}>{emp.role}</div>
    </button>
  );
}

function Chip({ children }) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "5px 10px",
        borderRadius: 999,
        background: "var(--hrm-ink-3)",
        border: "1px solid var(--hrm-line)",
        fontSize: 12,
        color: "var(--hrm-paper)",
        marginRight: 6,
        marginBottom: 6,
      }}
    >
      {children}
    </span>
  );
}

function Field({ label, value }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 11.5, color: "var(--hrm-tape)", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 13.5 }}>{value || "—"}</div>
    </div>
  );
}

function SalaryTab({ emp, editable }) {
  const [wage, setWage] = useState(emp.salary.monthWage);
  const basic = Math.round(wage * 0.5);
  const hra = Math.round(basic * 0.5);
  const standardAllowance = 4166;
  const lta = Math.round(wage * 0.0833);
  const fixedAllowance = Math.max(wage - (basic + hra + standardAllowance + lta), 0);
  const pf = Math.round(basic * 0.12);
  const professionalTax = 200;

  const rows = [
    ["Basic Salary", basic, "50% of wage"],
    ["House Rent Allowance", hra, "50% of Basic"],
    ["Standard Allowance", standardAllowance, "Fixed"],
    ["Leave Travel Allowance", lta, "8.33% of wage"],
    ["Fixed Allowance", fixedAllowance, "Remainder"],
  ];

  return (
    <div>
      <div style={{ display: "flex", gap: 24, marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 11.5, color: "var(--hrm-tape)", marginBottom: 4 }}>Monthly wage</div>
          <input
            type="number"
            value={wage}
            disabled={!editable}
            onChange={(e) => setWage(Number(e.target.value) || 0)}
            style={inputStyle}
          />
        </div>
        <div>
          <div style={{ fontSize: 11.5, color: "var(--hrm-tape)", marginBottom: 4 }}>Yearly wage</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 10 }}>₹{(wage * 12).toLocaleString()}</div>
        </div>
      </div>

      <div style={{ fontSize: 12, fontWeight: 600, color: "var(--hrm-tape)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        Salary components
      </div>
      <div style={{ border: "1px solid var(--hrm-line)", borderRadius: 10, overflow: "hidden", marginBottom: 20 }}>
        {rows.map(([label, amount, rule], i) => (
          <div
            key={label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "10px 14px",
              fontSize: 13,
              borderTop: i === 0 ? "none" : "1px solid var(--hrm-line)",
            }}
          >
            <span>{label} <span style={{ color: "var(--hrm-tape)", fontSize: 11.5 }}>({rule})</span></span>
            <span className="hrm-mono">₹{amount.toLocaleString()}</span>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 12, fontWeight: 600, color: "var(--hrm-tape)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        Provident Fund &amp; Tax
      </div>
      <div style={{ border: "1px solid var(--hrm-line)", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", fontSize: 13 }}>
          <span>PF Contribution (Employee, 12% of Basic)</span>
          <span className="hrm-mono">₹{pf.toLocaleString()}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", fontSize: 13, borderTop: "1px solid var(--hrm-line)" }}>
          <span>PF Contribution (Employer, 12% of Basic)</span>
          <span className="hrm-mono">₹{pf.toLocaleString()}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", fontSize: 13, borderTop: "1px solid var(--hrm-line)" }}>
          <span>Professional Tax</span>
          <span className="hrm-mono">₹{professionalTax}</span>
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  padding: "8px 10px",
  borderRadius: 8,
  border: "1px solid var(--hrm-line)",
  background: "var(--hrm-ink-3)",
  color: "var(--hrm-paper)",
  fontSize: 13.5,
  fontFamily: "inherit",
  width: 140,
};

function ProfilePanel({ emp, editable, canSeeSalary, onClose }) {
  const [tab, setTab] = useState("personal");

  return (
    <div
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(18,18,20,0.72)",
        display: "flex",
        justifyContent: "flex-end",
        zIndex: 100,
      }}
    >
      <div
        style={{
          width: "min(520px, 100%)",
          height: "100%",
          background: "var(--hrm-ink-2)",
          borderLeft: "1px solid var(--hrm-line)",
          overflowY: "auto",
          padding: "28px 28px 60px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <Avatar name={emp.name} id={emp.id} size={52} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 18 }}>{emp.name}</div>
              <div className="hrm-mono" style={{ fontSize: 12, color: "var(--hrm-tape)", marginTop: 2 }}>{emp.loginId}</div>
              <div style={{ fontSize: 12.5, color: "var(--hrm-tape)", marginTop: 2 }}>{emp.role} · {emp.department}</div>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" style={{ background: "none", border: "none", color: "var(--hrm-tape)", fontSize: 18, cursor: "pointer" }}>✕</button>
        </div>

        {!editable && (
          <div style={{ fontSize: 11.5, color: "var(--hrm-tape)", background: "var(--hrm-ink-3)", border: "1px solid var(--hrm-line)", borderRadius: 8, padding: "8px 12px", marginBottom: 18 }}>
            Viewing in read-only mode.
          </div>
        )}

        <div className="hrm-toggle" style={{ marginBottom: 22 }}>
          {["personal", "private", ...(canSeeSalary ? ["salary"] : [])].map((t) => (
            <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
              {t === "personal" ? "Personal Info" : t === "private" ? "Private Info" : "Salary Info"}
            </button>
          ))}
        </div>

        {tab === "personal" && (
          <div>
            <Field label="About" value={emp.about} />
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11.5, color: "var(--hrm-tape)", marginBottom: 6 }}>Skills</div>
              <div>{emp.skills.map((s) => <Chip key={s}>{s}</Chip>)}</div>
            </div>
            <Field label="What I love about my job" value={emp.loveAboutJob} />
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11.5, color: "var(--hrm-tape)", marginBottom: 6 }}>Interests &amp; hobbies</div>
              <div>{emp.interests.map((s) => <Chip key={s}>{s}</Chip>)}</div>
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: "var(--hrm-tape)", marginBottom: 6 }}>Certifications</div>
              <div>
                {emp.certifications.length
                  ? emp.certifications.map((s) => <Chip key={s}>{s}</Chip>)
                  : <span style={{ fontSize: 12.5, color: "var(--hrm-tape)" }}>None on file</span>}
              </div>
            </div>
          </div>
        )}

        {tab === "private" && (
          <div>
            <Field label="Home address" value={emp.private.address} />
            <Field label="Personal email" value={emp.private.personalEmail} />
            <Field label="Personal phone" value={emp.private.personalPhone} />
            <Field label="Date of birth" value={emp.private.dob} />
            <Field label="Marital status" value={emp.private.marital} />
            <Field label="Emergency contact" value={emp.private.emergencyContact} />
          </div>
        )}

        {tab === "salary" && canSeeSalary && <SalaryTab emp={emp} editable={editable || canSeeSalary} />}
      </div>
    </div>
  );
}

export default function EmployeeDashboard() {
  useHrmFonts();
  const [role, setRole] = useState("employee"); // 'admin' | 'employee' — demo toggle
  const currentUser = EMPLOYEES[role === "admin" ? 0 : 1];

  const [checkedIn, setCheckedIn] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const selectedEmp = EMPLOYEES.find((e) => e.id === selectedId);
  const editable = selectedEmp?.id === currentUser.id;
  const canSeeSalary = role === "admin";

  return (
    <div className="hrm-scope" style={{ minHeight: "100vh", background: "var(--hrm-ink-2)", padding: 16 }}>
      <style>{`
        .hrm-scope {
          --hrm-ink: #121214;
          --hrm-ink-2: #17181b;
          --hrm-ink-3: #1f2024;
          --hrm-paper: #f3eee6;
          --hrm-tape: #8a8578;
          --hrm-signal: #e5484d;
          --hrm-line: rgba(243,238,230,0.14);
          font-family: 'Inter', sans-serif;
          color: var(--hrm-paper);
        }
        .hrm-mono { font-family: 'IBM Plex Mono', monospace; }
        .hrm-toggle {
          display: flex;
          gap: 4px;
          background: var(--hrm-ink-3);
          border: 1px solid var(--hrm-line);
          border-radius: 999px;
          padding: 4px;
          width: max-content;
        }
        .hrm-toggle button {
          border: none;
          background: transparent;
          padding: 8px 16px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 600;
          color: var(--hrm-tape);
          cursor: pointer;
          font-family: inherit;
        }
        .hrm-toggle button.active { background: var(--hrm-signal); color: #fff; }
        .hrm-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 14px;
        }
      `}</style>

      <div
        style={{
          borderRadius: 10,
          border: "1px solid var(--hrm-line)",
          overflow: "hidden",
          background: "var(--hrm-ink)",
          minHeight: "calc(100vh - 32px)",
        }}
      >
        <TopNav
          role={role}
          setRole={setRole}
          avatarOpen={avatarOpen}
          setAvatarOpen={setAvatarOpen}
          onMyProfile={() => setSelectedId(currentUser.id)}
          currentUser={currentUser}
          checkedIn={checkedIn}
        />

        <div style={{ maxWidth: 1000, margin: "0 auto", padding: "28px 24px" }}>
          <CheckInWidget checkedIn={checkedIn} onToggle={() => setCheckedIn(!checkedIn)} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Employees</h2>
            {role === "admin" && (
              <button
                style={{
                  background: "var(--hrm-signal)",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  padding: "8px 16px",
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                + New Employee
              </button>
            )}
          </div>

          <div className="hrm-grid">
            {EMPLOYEES.map((emp) => (
              <EmployeeCard key={emp.id} emp={emp} onClick={() => setSelectedId(emp.id)} />
            ))}
          </div>
        </div>
      </div>

      {selectedEmp && (
        <ProfilePanel
          emp={selectedEmp}
          editable={editable}
          canSeeSalary={canSeeSalary}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
