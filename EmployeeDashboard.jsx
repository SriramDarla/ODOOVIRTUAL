import { useState, useEffect } from "react";
import api from "./api.js";

/**
 * EMPLOYEE DASHBOARD
 * Landing page after login. Top nav + employee grid (Employees tab),
 * check-in/out widget, avatar dropdown, and the employee profile view
 * (Personal / Private / Salary tabs — Salary only visible to Admin).
 *
 * Connected to the backend API for real data.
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

function avatarPhoto(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  const num = (hash % 70) + 1;
  return `https://i.pravatar.cc/150?img=${num}`;
}

function Avatar({ name, id, avatar_url, size = 40 }) {
  const photo = avatar_url || (id ? avatarPhoto(id) : null);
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

const NAV_ITEMS = [
  { label: "Employees", key: "employees" },
  { label: "Attendance", key: "attendance" },
  { label: "Time Off", key: "timeoff" },
];

const backArrowStyle = {
  width: 30,
  height: 30,
  borderRadius: 8,
  border: "1px solid var(--hrm-line)",
  background: "var(--hrm-ink-3)",
  color: "var(--hrm-paper)",
  cursor: "pointer",
  fontSize: 15,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

function TopNav({ role, avatarOpen, setAvatarOpen, onMyProfile, currentUser, checkedIn, onBack, onNavigate, onLogout }) {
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
        <button onClick={onBack} aria-label="Back to Odooui" style={backArrowStyle}>
          ←
        </button>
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
          {NAV_ITEMS.map(({ label, key }) => {
            const active = key === "employees";
            return (
              <button
                key={key}
                onClick={() => !active && onNavigate(key)}
                style={{
                  padding: "6px 12px",
                  borderRadius: 999,
                  fontSize: 13,
                  fontWeight: 600,
                  border: "none",
                  fontFamily: "inherit",
                  color: active ? "#fff" : "var(--hrm-tape)",
                  background: active ? "var(--hrm-signal)" : "transparent",
                  cursor: active ? "default" : "pointer",
                }}
              >
                {label}
              </button>
            );
          })}
        </nav>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span
          className="hrm-mono"
          style={{
            fontSize: 11,
            padding: "6px 10px",
            borderRadius: 6,
            border: "1px solid var(--hrm-line)",
            background: "var(--hrm-ink-3)",
            color: "var(--hrm-tape)",
          }}
        >
          {role === "admin" ? "Admin" : "Employee"}
        </span>

        <div style={{ position: "relative" }}>
          <button
            onClick={() => setAvatarOpen(!avatarOpen)}
            style={{ background: "none", border: "none", cursor: "pointer", position: "relative", padding: 0 }}
            aria-label="Account menu"
          >
            <Avatar name={currentUser.name || "User"} id={currentUser.id || "u"} avatar_url={currentUser.avatar_url} size={46} />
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
                onClick={() => {
                  setAvatarOpen(false);
                  onLogout?.();
                }}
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

function CheckInWidget({ checkedIn, onToggle, loading }) {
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
        disabled={loading}
        style={{
          background: checkedIn ? "transparent" : "var(--hrm-signal)",
          color: checkedIn ? "var(--hrm-signal)" : "#fff",
          border: checkedIn ? "1px solid var(--hrm-signal)" : "none",
          borderRadius: 8,
          padding: "10px 22px",
          fontWeight: 600,
          fontSize: 13.5,
          cursor: loading ? "not-allowed" : "pointer",
          opacity: loading ? 0.6 : 1,
        }}
      >
        {loading ? "…" : checkedIn ? "Check Out →" : "Check In →"}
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
        title={STATUS_LABEL[emp.status] || "Unknown"}
        style={{
          position: "absolute",
          top: 14,
          right: 14,
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: STATUS_COLOR[emp.status] || STATUS_COLOR.absent,
        }}
      />
      <Avatar name={emp.name} id={emp.id} avatar_url={emp.avatar_url} size={72} />
      <div style={{ marginTop: 12, fontWeight: 600, fontSize: 14.5 }}>{emp.name}</div>
      <div style={{ fontSize: 12.5, color: "var(--hrm-tape)", marginTop: 2 }}>{emp.job_title || emp.role}</div>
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

function SalaryTab({ salary }) {
  if (!salary) return <div style={{ color: "var(--hrm-tape)", fontSize: 13 }}>No salary data available.</div>;

  const wage = salary.monthly_wage || 0;
  const components = salary.components || {};
  const pf = salary.provident_fund || {};

  const rows = [
    ["Basic Salary", components.basic_salary || 0, "50% of wage"],
    ["House Rent Allowance", components.house_rent_allowance || 0, "50% of Basic"],
    ["Standard Allowance", components.standard_allowance || 0, "Fixed"],
    ["Leave Travel Allowance", components.leave_travel_allowance || 0, "8.33% of wage"],
    ["Fixed Allowance", components.fixed_allowance || 0, "Remainder"],
  ];

  return (
    <div>
      <div style={{ display: "flex", gap: 24, marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 11.5, color: "var(--hrm-tape)", marginBottom: 4 }}>Monthly wage</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 10 }}>₹{wage.toLocaleString()}</div>
        </div>
        <div>
          <div style={{ fontSize: 11.5, color: "var(--hrm-tape)", marginBottom: 4 }}>Yearly wage</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 10 }}>₹{(salary.yearly_wage || wage * 12).toLocaleString()}</div>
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
          <span className="hrm-mono">₹{(pf.employee_contribution || 0).toLocaleString()}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", fontSize: 13, borderTop: "1px solid var(--hrm-line)" }}>
          <span>PF Contribution (Employer, 12% of Basic)</span>
          <span className="hrm-mono">₹{(pf.employer_contribution || 0).toLocaleString()}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", fontSize: 13, borderTop: "1px solid var(--hrm-line)" }}>
          <span>Professional Tax</span>
          <span className="hrm-mono">₹{salary.professional_tax || 200}</span>
        </div>
      </div>
    </div>
  );
}

/* ============ EDIT PROFILE MODAL ============ */
const modalLabelStyle = {
  display: "block",
  fontSize: 11.5,
  color: "var(--hrm-tape)",
  marginBottom: 5,
  fontWeight: 600,
};

const modalInputStyle = {
  width: "100%",
  padding: "9px 11px",
  borderRadius: 8,
  border: "1px solid var(--hrm-line)",
  background: "var(--hrm-ink-3)",
  color: "var(--hrm-paper)",
  fontSize: 13,
  fontFamily: "inherit",
  boxSizing: "border-box",
};

const safeJoin = (val) => {
  if (Array.isArray(val)) return val.join(", ");
  if (typeof val === "string") return val;
  return "";
};

function EditProfileModal({ empData, onClose, onSave }) {
  const personal = empData.personal_info || {};
  const priv = empData.private_info || {};

  const [avatarUrl, setAvatarUrl] = useState(empData.avatar_url || "");
  const [about, setAbout] = useState(personal.about || "");
  const [skillsStr, setSkillsStr] = useState(safeJoin(personal.skills));
  const [loveAboutJob, setLoveAboutJob] = useState(personal.love_about_job || "");
  const [interestsStr, setInterestsStr] = useState(safeJoin(personal.interests));
  const [certificationsStr, setCertificationsStr] = useState(safeJoin(personal.certifications));

  const [address, setAddress] = useState(priv.address || "");
  const [personalEmail, setPersonalEmail] = useState(priv.personal_email || "");
  const [personalPhone, setPersonalPhone] = useState(priv.personal_phone || "");
  const [dob, setDob] = useState(priv.dob || "");
  const [maritalStatus, setMaritalStatus] = useState(priv.marital_status || "");
  const [emergencyContact, setEmergencyContact] = useState(priv.emergency_contact || "");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Image file size must be less than 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const parseList = (val) => {
        if (!val) return [];
        if (Array.isArray(val)) return val;
        return String(val)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      };

      await api.updatePersonalInfo(empData.id, {
        avatar_url: avatarUrl,
        about,
        skills: parseList(skillsStr),
        love_about_job: loveAboutJob,
        interests: parseList(interestsStr),
        certifications: parseList(certificationsStr),
      });

      await api.updatePrivateInfo(empData.id, {
        address,
        personal_email: personalEmail,
        personal_phone: personalPhone,
        dob: dob || null,
        marital_status: maritalStatus,
        emergency_contact: emergencyContact,
      });

      await onSave();
      onClose();
    } catch (err) {
      setError(err.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, background: "rgba(18,18,20,0.72)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 120 }}
    >
      <div style={{ width: 460, maxHeight: "90vh", overflowY: "auto", background: "var(--hrm-ink-2)", border: "1px solid var(--hrm-line)", borderRadius: 14, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>Edit Profile</div>
          <button onClick={onClose} aria-label="Close" style={{ background: "none", border: "none", color: "var(--hrm-tape)", fontSize: 16, cursor: "pointer" }}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Avatar Upload */}
          <div style={{ marginBottom: 18, display: "flex", alignItems: "center", gap: 16, background: "var(--hrm-ink-3)", padding: 12, borderRadius: 10, border: "1px solid var(--hrm-line)" }}>
            <Avatar name={empData.name} id={empData.id} avatar_url={avatarUrl} size={64} />
            <div>
              <label style={{ display: "inline-block", background: "var(--hrm-signal)", border: "none", padding: "7px 13px", borderRadius: 8, fontSize: 12.5, fontWeight: 600, cursor: "pointer", color: "#fff" }}>
                📸 Upload Profile Picture
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageChange} />
              </label>
              {avatarUrl && (
                <button type="button" onClick={() => setAvatarUrl("")} style={{ display: "block", marginTop: 6, background: "none", border: "none", color: "var(--hrm-signal)", fontSize: 11.5, cursor: "pointer" }}>
                  Remove picture
                </button>
              )}
            </div>
          </div>

          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: "var(--hrm-paper)", borderBottom: "1px solid var(--hrm-line)", paddingBottom: 4 }}>
            Personal Info
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={modalLabelStyle}>About</label>
            <textarea value={about} onChange={(e) => setAbout(e.target.value)} style={{ ...modalInputStyle, minHeight: 60 }} placeholder="Short bio or summary..." />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={modalLabelStyle}>Skills (comma-separated)</label>
            <input value={skillsStr} onChange={(e) => setSkillsStr(e.target.value)} style={modalInputStyle} placeholder="Pro Tools, React, Teamwork" />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={modalLabelStyle}>What I love about my job</label>
            <input value={loveAboutJob} onChange={(e) => setLoveAboutJob(e.target.value)} style={modalInputStyle} />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={modalLabelStyle}>Interests & Hobbies (comma-separated)</label>
            <input value={interestsStr} onChange={(e) => setInterestsStr(e.target.value)} style={modalInputStyle} placeholder="Photography, Music, Cycling" />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={modalLabelStyle}>Certifications (comma-separated)</label>
            <input value={certificationsStr} onChange={(e) => setCertificationsStr(e.target.value)} style={modalInputStyle} placeholder="PMP, CIPD" />
          </div>

          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: "var(--hrm-paper)", borderBottom: "1px solid var(--hrm-line)", paddingBottom: 4 }}>
            Private Info
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={modalLabelStyle}>Home Address</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} style={modalInputStyle} />
          </div>

          <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={modalLabelStyle}>Personal Email</label>
              <input type="email" value={personalEmail} onChange={(e) => setPersonalEmail(e.target.value)} style={modalInputStyle} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={modalLabelStyle}>Personal Phone</label>
              <input value={personalPhone} onChange={(e) => setPersonalPhone(e.target.value)} style={modalInputStyle} />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={modalLabelStyle}>Date of Birth</label>
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} style={modalInputStyle} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={modalLabelStyle}>Marital Status</label>
              <select value={maritalStatus} onChange={(e) => setMaritalStatus(e.target.value)} style={modalInputStyle}>
                <option value="">Select...</option>
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={modalLabelStyle}>Emergency Contact</label>
            <input value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} style={modalInputStyle} placeholder="Name (Relation) · Phone" />
          </div>

          {error && <p style={{ fontSize: 12, color: "var(--hrm-signal)", marginBottom: 12 }}>{error}</p>}

          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: "9px 0", borderRadius: 8, border: "1px solid var(--hrm-line)", background: "transparent", color: "var(--hrm-paper)", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              Cancel
            </button>
            <button type="submit" disabled={loading} style={{ flex: 1, padding: "9px 0", borderRadius: 8, border: "none", background: "var(--hrm-signal)", color: "#fff", fontWeight: 600, fontSize: 13, cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============ EDIT SALARY MODAL (ADMIN ONLY) ============ */
function EditSalaryModal({ empData, onClose, onSave }) {
  const [monthlyWage, setMonthlyWage] = useState(empData.salary?.gross_monthly || empData.monthly_wage || 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.updateSalary(empData.id, Number(monthlyWage));
      await onSave();
      onClose();
    } catch (err) {
      setError(err.message || "Failed to update salary");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, background: "rgba(18,18,20,0.72)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 120 }}
    >
      <div style={{ width: 380, background: "var(--hrm-ink-2)", border: "1px solid var(--hrm-line)", borderRadius: 14, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>Edit Employee Salary</div>
          <button onClick={onClose} aria-label="Close" style={{ background: "none", border: "none", color: "var(--hrm-tape)", fontSize: 16, cursor: "pointer" }}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={modalLabelStyle}>Employee Name</label>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--hrm-paper)", marginBottom: 12 }}>{empData.name} ({empData.login_id})</div>
            <label style={modalLabelStyle}>Monthly Gross Wage (₹)</label>
            <input type="number" min="0" step="500" value={monthlyWage} onChange={(e) => setMonthlyWage(e.target.value)} style={modalInputStyle} required />
          </div>

          {error && <p style={{ fontSize: 12, color: "var(--hrm-signal)", marginBottom: 12 }}>{error}</p>}

          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: "9px 0", borderRadius: 8, border: "1px solid var(--hrm-line)", background: "transparent", color: "var(--hrm-paper)", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              Cancel
            </button>
            <button type="submit" disabled={loading} style={{ flex: 1, padding: "9px 0", borderRadius: 8, border: "none", background: "var(--hrm-signal)", color: "#fff", fontWeight: 600, fontSize: 13, cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? "Updating..." : "Update Salary"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ProfilePanel({ empData, role, onClose, onRefreshProfile }) {
  const [tab, setTab] = useState("personal");
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editSalaryOpen, setEditSalaryOpen] = useState(false);

  const personal = empData.personal_info || {};
  const priv = empData.private_info || {};
  const canSeeSalary = !!empData.salary;
  const editable = empData.editable;
  const isAdmin = role === "admin";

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
            <Avatar name={empData.name} id={empData.id} avatar_url={empData.avatar_url} size={80} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 18 }}>{empData.name}</div>
              <div className="hrm-mono" style={{ fontSize: 12, color: "var(--hrm-tape)", marginTop: 2 }}>{empData.login_id}</div>
              <div style={{ fontSize: 12.5, color: "var(--hrm-tape)", marginTop: 2 }}>{empData.job_title || empData.role} · {empData.department}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {editable && (
              <button
                onClick={() => setEditProfileOpen(true)}
                style={{ background: "var(--hrm-signal)", color: "#fff", border: "none", borderRadius: 8, padding: "6px 12px", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}
              >
                ✏️ Edit Profile
              </button>
            )}
            <button onClick={onClose} aria-label="Close" style={{ background: "none", border: "none", color: "var(--hrm-tape)", fontSize: 18, cursor: "pointer" }}>✕</button>
          </div>
        </div>

        {!editable && (
          <div style={{ fontSize: 11.5, color: "var(--hrm-tape)", background: "var(--hrm-ink-3)", border: "1px solid var(--hrm-line)", borderRadius: 8, padding: "8px 12px", marginBottom: 18 }}>
            Viewing in read-only mode.
          </div>
        )}

        <div className="hrm-toggle" style={{ marginBottom: 22 }}>
          {["personal", ...(priv && Object.keys(priv).length ? ["private"] : []), ...(canSeeSalary ? ["salary"] : [])].map((t) => (
            <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
              {t === "personal" ? "Personal Info" : t === "private" ? "Private Info" : "Salary Info"}
            </button>
          ))}
        </div>

        {tab === "personal" && (
          <div>
            <Field label="About" value={personal.about} />
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11.5, color: "var(--hrm-tape)", marginBottom: 6 }}>Skills</div>
              <div>{(personal.skills || []).length ? personal.skills.map((s) => <Chip key={s}>{s}</Chip>) : <span style={{ fontSize: 12.5, color: "var(--hrm-tape)" }}>None on file</span>}</div>
            </div>
            <Field label="What I love about my job" value={personal.love_about_job} />
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11.5, color: "var(--hrm-tape)", marginBottom: 6 }}>Interests &amp; hobbies</div>
              <div>{(personal.interests || []).length ? personal.interests.map((s) => <Chip key={s}>{s}</Chip>) : <span style={{ fontSize: 12.5, color: "var(--hrm-tape)" }}>None on file</span>}</div>
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: "var(--hrm-tape)", marginBottom: 6 }}>Certifications</div>
              <div>
                {(personal.certifications || []).length
                  ? personal.certifications.map((s) => <Chip key={s}>{s}</Chip>)
                  : <span style={{ fontSize: 12.5, color: "var(--hrm-tape)" }}>None on file</span>}
              </div>
            </div>
          </div>
        )}

        {tab === "private" && priv && (
          <div>
            <Field label="Home address" value={priv.address} />
            <Field label="Personal email" value={priv.personal_email} />
            <Field label="Personal phone" value={priv.personal_phone} />
            <Field label="Date of birth" value={priv.dob} />
            <Field label="Marital status" value={priv.marital_status} />
            <Field label="Emergency contact" value={priv.emergency_contact} />
          </div>
        )}

        {tab === "salary" && canSeeSalary && (
          <div>
            {isAdmin && (
              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
                <button
                  onClick={() => setEditSalaryOpen(true)}
                  style={{ background: "var(--hrm-ink-3)", border: "1px solid var(--hrm-line)", color: "var(--hrm-paper)", borderRadius: 8, padding: "6px 12px", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}
                >
                  ✏️ Edit Salary Details
                </button>
              </div>
            )}
            <SalaryTab salary={empData.salary} />
          </div>
        )}
      </div>

      {editProfileOpen && (
        <EditProfileModal
          empData={empData}
          onClose={() => setEditProfileOpen(false)}
          onSave={onRefreshProfile}
        />
      )}

      {editSalaryOpen && (
        <EditSalaryModal
          empData={empData}
          onClose={() => setEditSalaryOpen(false)}
          onSave={onRefreshProfile}
        />
      )}
    </div>
  );
}

/* ============ NEW EMPLOYEE MODAL ============ */

function NewEmployeeModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    first_name: "", last_name: "", email: "", phone: "",
    job_title: "", department: "", date_of_joining: new Date().toISOString().slice(0, 10),
    monthly_wage: 0, role: "employee",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload = { ...form, monthly_wage: Number(form.monthly_wage) || 0 };
      const data = await api.createEmployee(payload);
      setResult(data);
      onCreated?.();
    } catch (err) {
      setError(err.message || "Failed to create employee");
    } finally {
      setLoading(false);
    }
  };

  const fieldStyle = {
    width: "100%", padding: "9px 11px", borderRadius: 8,
    border: "1px solid var(--hrm-line)", background: "var(--hrm-ink-3)",
    color: "var(--hrm-paper)", fontSize: 13, fontFamily: "inherit", boxSizing: "border-box",
  };
  const labelStyle = { display: "block", fontSize: 11.5, color: "var(--hrm-tape)", marginBottom: 5, fontWeight: 600 };

  return (
    <div
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, background: "rgba(18,18,20,0.72)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}
    >
      <div style={{ width: 420, maxHeight: "90vh", overflowY: "auto", background: "var(--hrm-ink-2)", border: "1px solid var(--hrm-line)", borderRadius: 14, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ fontWeight: 700, fontSize: 15.5 }}>{result ? "Employee Created" : "New Employee"}</div>
          <button onClick={onClose} aria-label="Close" style={{ background: "none", border: "none", color: "var(--hrm-tape)", fontSize: 16, cursor: "pointer" }}>✕</button>
        </div>

        {result ? (
          <div>
            <div style={{ background: "rgba(76,175,109,0.12)", border: "1px solid rgba(76,175,109,0.3)", borderRadius: 10, padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: "var(--hrm-tape)", marginBottom: 4 }}>Login ID</div>
              <div className="hrm-mono" style={{ fontSize: 16, fontWeight: 600 }}>{result.login_id}</div>
              <div style={{ fontSize: 12, color: "var(--hrm-tape)", marginBottom: 4, marginTop: 12 }}>Temporary Password</div>
              <div className="hrm-mono" style={{ fontSize: 16, fontWeight: 600 }}>{result.temporary_password}</div>
            </div>
            <p style={{ fontSize: 12, color: "var(--hrm-tape)", lineHeight: 1.6 }}>
              {result.message}
            </p>
            <button
              onClick={onClose}
              style={{ width: "100%", padding: "10px 0", borderRadius: 8, border: "none", background: "var(--hrm-signal)", color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer", marginTop: 8 }}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              <div><label style={labelStyle}>First name</label><input style={fieldStyle} value={form.first_name} onChange={set("first_name")} required /></div>
              <div><label style={labelStyle}>Last name</label><input style={fieldStyle} value={form.last_name} onChange={set("last_name")} required /></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              <div><label style={labelStyle}>Email</label><input type="email" style={fieldStyle} value={form.email} onChange={set("email")} required /></div>
              <div><label style={labelStyle}>Phone</label><input style={fieldStyle} value={form.phone} onChange={set("phone")} /></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              <div><label style={labelStyle}>Job title</label><input style={fieldStyle} value={form.job_title} onChange={set("job_title")} required /></div>
              <div><label style={labelStyle}>Department</label><input style={fieldStyle} value={form.department} onChange={set("department")} required /></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              <div><label style={labelStyle}>Date of joining</label><input type="date" style={fieldStyle} value={form.date_of_joining} onChange={set("date_of_joining")} required /></div>
              <div><label style={labelStyle}>Monthly wage (₹)</label><input type="number" style={fieldStyle} value={form.monthly_wage} onChange={set("monthly_wage")} /></div>
            </div>
            {error && <p style={{ fontSize: 12, color: "var(--hrm-signal)", marginBottom: 8 }}>{error}</p>}
            <button
              type="submit"
              disabled={loading}
              style={{ width: "100%", padding: "10px 0", borderRadius: 8, border: "none", background: "var(--hrm-signal)", color: "#fff", fontWeight: 600, fontSize: 13, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.6 : 1, marginTop: 4 }}
            >
              {loading ? "Creating…" : "Create Employee"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function EmployeeDashboard({ onBack, onNavigate, session, onLogout }) {
  useHrmFonts();

  const [userMe, setUserMe] = useState(() => session || api.getSession() || { name: "User", id: "u" });
  const currentUser = userMe;
  const role = currentUser.role || "employee";
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [checkedIn, setCheckedIn] = useState(false);
  const [checkLoading, setCheckLoading] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [selectedEmpData, setSelectedEmpData] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [newEmpOpen, setNewEmpOpen] = useState(false);

  const refreshCurrentUser = async () => {
    try {
      const meData = await api.me();
      if (meData) {
        setUserMe(meData);
        api.setSession(meData);
      }
    } catch { /* ignore */ }
  };

  useEffect(() => {
    refreshCurrentUser();
  }, []);

  // Fetch employees
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setFetchError("");
        const data = await api.getEmployees();
        if (!cancelled) setEmployees(data || []);
      } catch (err) {
        console.error("Failed to fetch employees:", err);
        if (!cancelled) setFetchError(err.message || "Failed to load employees");
      } finally {
        if (!cancelled) setLoadingEmployees(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Check today's attendance status
  useEffect(() => {
    (async () => {
      try {
        const status = await api.todayStatus();
        if (status?.check_in && !status?.check_out) {
          setCheckedIn(true);
        }
      } catch { /* ignore */ }
    })();
  }, []);

  const handleCheckToggle = async () => {
    setCheckLoading(true);
    try {
      if (checkedIn) {
        await api.checkOut();
        setCheckedIn(false);
      } else {
        await api.checkIn();
        setCheckedIn(true);
      }
    } catch (err) {
      alert(err.message || "Check in/out failed");
    } finally {
      setCheckLoading(false);
    }
  };

  const openProfile = async (employeeId, showLoading = true) => {
    if (showLoading) setProfileLoading(true);
    try {
      const data = await api.getEmployee(employeeId);
      setSelectedEmpData(data);
    } catch (err) {
      console.error("Failed to load profile:", err);
    } finally {
      if (showLoading) setProfileLoading(false);
    }
  };

  const refreshEmployees = async () => {
    try {
      const data = await api.getEmployees();
      setEmployees(data);
    } catch { /* ignore */ }
  };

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
          background: "var(--hrm-ink)",
          minHeight: "calc(100vh - 32px)",
        }}
      >
        <TopNav
          role={role}
          avatarOpen={avatarOpen}
          setAvatarOpen={setAvatarOpen}
          onMyProfile={() => openProfile(currentUser.id)}
          currentUser={currentUser}
          checkedIn={checkedIn}
          onBack={onBack}
          onNavigate={onNavigate}
          onLogout={onLogout}
        />

        <div style={{ maxWidth: 1000, margin: "0 auto", padding: "28px 24px" }}>
          <CheckInWidget checkedIn={checkedIn} onToggle={handleCheckToggle} loading={checkLoading} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Employees</h2>
            {role === "admin" && (
              <button
                onClick={() => setNewEmpOpen(true)}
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

          {loadingEmployees ? (
            <div style={{ color: "var(--hrm-tape)", fontSize: 13, padding: 20 }}>Loading employees…</div>
          ) : fetchError ? (
            <div style={{ background: "rgba(229,72,77,0.12)", border: "1px solid rgba(229,72,77,0.3)", borderRadius: 10, padding: 18, color: "var(--hrm-paper)", fontSize: 13 }}>
              <p style={{ margin: "0 0 10px", fontWeight: 600 }}>⚠️ {fetchError}</p>
              <p style={{ margin: "0 0 12px", color: "var(--hrm-tape)", fontSize: 12 }}>Your session may have expired or belongs to a previous database instance.</p>
              <button
                onClick={onLogout}
                style={{ background: "var(--hrm-signal)", color: "#fff", border: "none", borderRadius: 6, padding: "7px 14px", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}
              >
                Log In Again →
              </button>
            </div>
          ) : employees.length === 0 ? (
            <div style={{ color: "var(--hrm-tape)", fontSize: 13, padding: 20 }}>No employees found. {role === "admin" && "Click \"+ New Employee\" to add one."}</div>
          ) : (
            <div className="hrm-grid">
              {employees.map((emp) => (
                <EmployeeCard key={emp.id} emp={emp} onClick={() => openProfile(emp.id)} />
              ))}
            </div>
          )}
        </div>
      </div>

      {profileLoading && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(18,18,20,0.72)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div style={{ color: "var(--hrm-paper)", fontSize: 14 }}>Loading profile…</div>
        </div>
      )}

      {selectedEmpData && !profileLoading && (
        <ProfilePanel
          empData={selectedEmpData}
          role={role}
          onClose={() => setSelectedEmpData(null)}
          onRefreshProfile={async () => {
            await openProfile(selectedEmpData.id, false);
            await refreshEmployees();
            await refreshCurrentUser();
          }}
        />
      )}

      {newEmpOpen && (
        <NewEmployeeModal
          onClose={() => setNewEmpOpen(false)}
          onCreated={refreshEmployees}
        />
      )}
    </div>
  );
}
