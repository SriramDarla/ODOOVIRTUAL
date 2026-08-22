import { useState, useEffect } from "react";
import api from "./api.js";
import ChangePasswordModal from "./ChangePasswordModal.jsx";

/**
 * ATTENDANCE
 * Admin/HR: day-wise attendance for every employee, with date navigation.
 * Employee: their own attendance history across days, plus a summary strip.
 *
 * Connected to backend API.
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

function TopNav({ role, onBack, onNavigate, onChangePassword }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "10px 28px",
        borderBottom: "1px solid var(--hrm-line)",
        background: "var(--hrm-ink)",
        position: "sticky",
        top: 0,
        zIndex: 20,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <button
          onClick={onBack}
          aria-label="Back to home"
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 5,
            padding: 6,
          }}
        >
          <span style={{ width: 20, height: 2, background: "var(--hrm-paper)" }} />
          <span style={{ width: 20, height: 2, background: "var(--hrm-paper)" }} />
          <span style={{ width: 20, height: 2, background: "var(--hrm-paper)" }} />
        </button>
        <nav style={{ display: "flex", gap: 24 }}>
          {NAV_ITEMS.map(({ label, key }) => {
            const active = key === "attendance";
            return (
              <button
                key={key}
                onClick={() => !active && onNavigate(key)}
                className={active ? "hrm-nav-link active" : "hrm-nav-link"}
                style={{
                  padding: "4px 0",
                  fontSize: 12,
                  fontWeight: 600,
                  border: "none",
                  fontFamily: "'IBM Plex Mono', monospace",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: active ? "var(--hrm-paper)" : "var(--hrm-tape)",
                  background: "transparent",
                  cursor: active ? "default" : "pointer",
                  transition: "color 0.2s ease",
                }}
              >
                {label}
              </button>
            );
          })}
        </nav>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span
          className="hrm-mono"
          style={{
            fontSize: 10.5,
            padding: "4px 9px",
            borderRadius: 5,
            border: "1px solid var(--hrm-line)",
            background: "var(--hrm-ink-3)",
            color: "var(--hrm-tape)",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          {role === "admin" ? "Admin" : "Employee"}
        </span>
        <button
          onClick={onChangePassword}
          title="Change Password"
          style={{
            background: "var(--hrm-ink-3)",
            border: "1px solid var(--hrm-line)",
            color: "var(--hrm-tape)",
            borderRadius: 6,
            padding: "4px 10px",
            fontSize: 11.5,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          🔑 Password
        </button>
      </div>
    </div>
  );
}

function DateNav({ date, setDate }) {
  const shiftDay = (delta) => {
    const dt = new Date(date);
    dt.setDate(dt.getDate() + delta);
    setDate(dt.toISOString().slice(0, 10));
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
      <button onClick={() => shiftDay(-1)} style={navArrowStyle}>←</button>
      <button onClick={() => shiftDay(1)} style={navArrowStyle}>→</button>
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="hrm-mono"
        style={{
          background: "var(--hrm-ink-3)",
          border: "1px solid var(--hrm-line)",
          borderRadius: 8,
          color: "var(--hrm-paper)",
          padding: "5px 10px",
          fontSize: 13,
          fontFamily: "inherit"
        }}
      />
    </div>
  );
}

const navArrowStyle = {
  width: 30,
  height: 30,
  borderRadius: 8,
  border: "1px solid var(--hrm-line)",
  background: "var(--hrm-ink-3)",
  color: "var(--hrm-paper)",
  cursor: "pointer",
  fontSize: 14,
};

function Table({ columns, rows }) {
  return (
    <div style={{ border: "1px solid var(--hrm-line)", borderRadius: 10, overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: `1.4fr repeat(${columns.length - 1}, 1fr)`, background: "var(--hrm-ink-3)" }}>
        {columns.map((c) => (
          <div key={c} style={{ padding: "10px 14px", fontSize: 11.5, color: "var(--hrm-tape)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>
            {c}
          </div>
        ))}
      </div>
      {rows.length === 0 ? (
        <div style={{ padding: "20px 14px", textAlign: "center", color: "var(--hrm-tape)", fontSize: 13 }}>
          No records found.
        </div>
      ) : (
        rows.map((row, i) => (
          <div
            key={i}
            style={{
              display: "grid",
              gridTemplateColumns: `1.4fr repeat(${columns.length - 1}, 1fr)`,
              borderTop: "1px solid var(--hrm-line)",
            }}
          >
            {row.map((cell, j) => (
              <div key={j} className={j === 0 ? "" : "hrm-mono"} style={{ padding: "12px 14px", fontSize: 13 }}>
                {cell !== undefined && cell !== null && cell !== "" ? cell : "—"}
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}

function SummaryStat({ label, value }) {
  return (
    <div style={{ background: "var(--hrm-ink-2)", border: "1px solid var(--hrm-line)", borderRadius: 10, padding: "14px 18px", flex: 1 }}>
      <div style={{ fontSize: 11, color: "var(--hrm-tape)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{value}</div>
    </div>
  );
}

export default function Attendance({ onBack, onNavigate, session, onLogout, onOpenLogin }) {
  useHrmFonts();
  const role = session?.role || api.getSession()?.role || "employee";
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [adminRecords, setAdminRecords] = useState([]);
  const [myHistory, setMyHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [empFilterDate, setEmpFilterDate] = useState("");
  const [changePassOpen, setChangePassOpen] = useState(false);

  // Admin drilldown into specific employee attendance history
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employeeHistory, setEmployeeHistory] = useState([]);
  const [loadingEmpHistory, setLoadingEmpHistory] = useState(false);

  const loadAttendanceData = async () => {
    setLoading(true);
    setFetchError("");
    try {
      if (role === "admin") {
        const data = await api.attendanceForDate(selectedDate);
        setAdminRecords(data || []);
      } else {
        const data = await api.myAttendance();
        setMyHistory(data || []);
      }
    } catch (err) {
      console.error("Failed to load attendance:", err);
      setFetchError(err.message || "Failed to load attendance records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttendanceData();
  }, [role, selectedDate, session]);

  // Admin: load specific employee history when clicked
  useEffect(() => {
    if (!selectedEmployee?.id) return;
    let cancelled = false;
    setLoadingEmpHistory(true);
    (async () => {
      try {
        const data = await api.userAttendance(selectedEmployee.id);
        if (!cancelled) setEmployeeHistory(data || []);
      } catch (err) {
        console.error("Failed to load employee history:", err);
      } finally {
        if (!cancelled) setLoadingEmpHistory(false);
      }
    })();
    return () => { cancelled = true; };
  }, [selectedEmployee]);

  const daysPresent = myHistory.filter((r) => r.check_in).length;
  const empDaysPresent = employeeHistory.filter((r) => r.check_in).length;

  return (
    <div
      className="hrm-scope"
      style={{
        minHeight: "calc(100vh - 20px)",
        background: "var(--hrm-ink)",
        borderRadius: 10,
        border: "1px solid var(--hrm-line)",
        overflow: "hidden",
        position: "relative",
      }}
    >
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

        /* Odooui-style nav underline */
        .hrm-nav-link { position: relative; }
        .hrm-nav-link::after {
          content: '';
          position: absolute;
          left: 0; right: 0; bottom: -4px;
          height: 1px;
          background: var(--hrm-paper);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.25s ease;
        }
        .hrm-nav-link.active::after { transform: scaleX(1); }
        .hrm-nav-link:not(.active):hover { color: var(--hrm-paper) !important; }
        .hrm-nav-link:not(.active):hover::after { transform: scaleX(1); background: var(--hrm-tape); }

        /* Focus rings */
        .hrm-scope a:focus-visible,
        .hrm-scope button:focus-visible {
          outline: 2px solid var(--hrm-signal);
          outline-offset: 3px;
        }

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
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 12.5px;
          font-weight: 600;
          color: var(--hrm-tape);
          cursor: pointer;
          font-family: inherit;
          transition: color 0.15s;
        }
        .hrm-toggle button.active { background: var(--hrm-signal); color: #fff; }
        .emp-name-btn {
          background: none;
          border: none;
          padding: 0;
          color: var(--hrm-paper);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          transition: color 0.15s ease;
        }
        .emp-name-btn:hover {
          color: var(--hrm-signal);
          text-decoration: underline;
        }
      `}</style>

      <TopNav role={role} onBack={onBack} onNavigate={onNavigate} onChangePassword={() => setChangePassOpen(true)} />

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "28px 24px" }}>
        {role === "admin" ? (
          selectedEmployee ? (
            /* Admin view: Single Employee Attendance History */
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                <button
                  onClick={() => {
                    setSelectedEmployee(null);
                    setEmployeeHistory([]);
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "7px 14px",
                    borderRadius: 8,
                    background: "var(--hrm-ink-3)",
                    border: "1px solid var(--hrm-line)",
                    color: "var(--hrm-paper)",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  ← Back to Daily View
                </button>
                <span
                  className="hrm-mono"
                  style={{
                    fontSize: 11,
                    padding: "5px 10px",
                    borderRadius: 6,
                    background: "rgba(229,72,77,0.12)",
                    color: "var(--hrm-signal)",
                    fontWeight: 600,
                  }}
                >
                  Employee History
                </span>
              </div>

              <div style={{ marginBottom: 22 }}>
                <h2 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 700 }}>
                  {selectedEmployee.name}
                </h2>
                <p style={{ margin: 0, fontSize: 12.5, color: "var(--hrm-tape)" }}>
                  Complete attendance history and work hours log.
                </p>
              </div>

              <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
                <SummaryStat label="Days recorded" value={empDaysPresent} />
                <SummaryStat label="Total entries" value={employeeHistory.length} />
              </div>

              {loadingEmpHistory ? (
                <div style={{ color: "var(--hrm-tape)", fontSize: 13, padding: 14 }}>Loading employee history…</div>
              ) : (
                <Table
                  columns={["Date", "Check In", "Check Out", "Work Hours", "Extra Hours"]}
                  rows={employeeHistory.map((r) => [r.date, r.check_in, r.check_out, r.work_hours, r.extra_hours])}
                />
              )}
            </div>
          ) : (
            /* Admin view: All Employees for Selected Date */
            <>
              <h2 style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 700 }}>Attendance</h2>
              <p style={{ fontSize: 12.5, color: "var(--hrm-tape)", marginTop: 0, marginBottom: 18 }}>
                Daily attendance overview. Click on any employee's name to view their full attendance history.
              </p>
              <DateNav date={selectedDate} setDate={setSelectedDate} />
              {loading ? (
                <div style={{ color: "var(--hrm-tape)", fontSize: 13, padding: 14 }}>Loading records…</div>
              ) : fetchError ? (
                <div style={{ background: "rgba(229,72,77,0.12)", border: "1px solid rgba(229,72,77,0.3)", borderRadius: 10, padding: 18, color: "var(--hrm-paper)", fontSize: 13, marginBottom: 20 }}>
                  <p style={{ margin: "0 0 10px", fontWeight: 600 }}>⚠️ {fetchError}</p>
                  <p style={{ margin: "0 0 12px", color: "var(--hrm-tape)", fontSize: 12 }}>You can retry loading this page or sign in to continue.</p>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button
                      onClick={loadAttendanceData}
                      style={{ background: "var(--hrm-ink-3)", color: "var(--hrm-paper)", border: "1px solid var(--hrm-line)", borderRadius: 6, padding: "7px 14px", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}
                    >
                      🔄 Try Again
                    </button>
                    <button
                      onClick={() => (onOpenLogin ? onOpenLogin() : onLogout?.(true))}
                      style={{ background: "var(--hrm-signal)", color: "#fff", border: "none", borderRadius: 6, padding: "7px 14px", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}
                    >
                      🔑 Sign In
                    </button>
                  </div>
                </div>
              ) : (
                <Table
                  columns={["Employee", "Check In", "Check Out", "Work Hours", "Extra Hours"]}
                  rows={adminRecords.map((r) => [
                    <button
                      key={r.user_id}
                      className="emp-name-btn"
                      onClick={() => setSelectedEmployee({ id: r.user_id, name: r.name })}
                      title={`Click to view ${r.name}'s attendance history`}
                    >
                      <span>{r.name}</span>
                      <span style={{ fontSize: 11, opacity: 0.6 }}>↗</span>
                    </button>,
                    r.check_in,
                    r.check_out,
                    r.work_hours,
                    r.extra_hours,
                  ])}
                />
              )}
            </>
          )
        ) : (
          /* Employee view */
          <>
            <h2 style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 700 }}>My Attendance</h2>
            <p style={{ fontSize: 12.5, color: "var(--hrm-tape)", marginTop: 0, marginBottom: 18 }}>
              View your full attendance history or use the calendar search to find records for specific dates.
            </p>

            <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
              <SummaryStat label="Days recorded" value={daysPresent} />
              <SummaryStat label="Total entries" value={myHistory.length} />
            </div>

            {/* Calendar Search Filter */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 12.5, color: "var(--hrm-tape)", fontWeight: 500 }}>
                  📅 Search Date:
                </span>
                <input
                  type="date"
                  value={empFilterDate}
                  onChange={(e) => setEmpFilterDate(e.target.value)}
                  className="hrm-mono"
                  style={{
                    background: "var(--hrm-ink-3)",
                    border: "1px solid var(--hrm-line)",
                    borderRadius: 8,
                    color: "var(--hrm-paper)",
                    padding: "6px 12px",
                    fontSize: 13,
                    fontFamily: "inherit",
                    cursor: "pointer",
                  }}
                />
              </div>

              {empFilterDate && (
                <button
                  onClick={() => setEmpFilterDate("")}
                  style={{
                    background: "var(--hrm-ink-3)",
                    border: "1px solid var(--hrm-line)",
                    color: "var(--hrm-paper)",
                    borderRadius: 8,
                    padding: "6px 12px",
                    fontSize: 12.5,
                    fontWeight: 500,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span>✕</span> Clear Filter (Show All)
                </button>
              )}
            </div>

            {loading ? (
              <div style={{ color: "var(--hrm-tape)", fontSize: 13, padding: 14 }}>Loading history…</div>
            ) : (
              <Table
                columns={["Date", "Check In", "Check Out", "Work Hours", "Extra Hours"]}
                rows={(empFilterDate ? myHistory.filter((r) => r.date === empFilterDate) : myHistory).map((r) => [
                  r.date,
                  r.check_in,
                  r.check_out,
                  r.work_hours,
                  r.extra_hours,
                ])}
              />
            )}
          </>
        )}
      </div>
      <ChangePasswordModal open={changePassOpen} onClose={() => setChangePassOpen(false)} />
    </div>
  );
}
