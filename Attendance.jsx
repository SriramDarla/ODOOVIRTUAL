import { useState, useEffect } from "react";
import api from "./api.js";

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

function TopNav({ role, onBack, onNavigate }) {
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
            const active = key === "attendance";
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
                {cell || "—"}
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

export default function Attendance({ onBack, onNavigate, session }) {
  useHrmFonts();
  const role = session?.role || api.getSession()?.role || "employee";
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [adminRecords, setAdminRecords] = useState([]);
  const [myHistory, setMyHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Admin: load records for selected date
  useEffect(() => {
    if (role !== "admin") return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const data = await api.attendanceForDate(selectedDate);
        if (!cancelled) setAdminRecords(data || []);
      } catch (err) {
        console.error("Failed to load attendance:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [role, selectedDate]);

  // Employee: load own history
  useEffect(() => {
    if (role === "admin") return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const data = await api.myAttendance();
        if (!cancelled) setMyHistory(data || []);
      } catch (err) {
        console.error("Failed to load history:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [role]);

  const daysPresent = myHistory.filter((r) => r.check_in).length;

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
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 12.5px;
          font-weight: 600;
          color: var(--hrm-tape);
          cursor: pointer;
          font-family: inherit;
        }
        .hrm-toggle button.active { background: var(--hrm-signal); color: #fff; }
      `}</style>

      <div
        style={{
          background: "var(--hrm-ink)",
          minHeight: "calc(100vh - 32px)",
        }}
      >
        <TopNav role={role} onBack={onBack} onNavigate={onNavigate} />

        <div style={{ maxWidth: 900, margin: "0 auto", padding: "28px 24px" }}>
          <h2 style={{ margin: "0 0 18px", fontSize: 18, fontWeight: 700 }}>Attendance</h2>

          {role === "admin" ? (
            <>
              <p style={{ fontSize: 12.5, color: "var(--hrm-tape)", marginTop: -8, marginBottom: 18 }}>
                Admins and HR officers see every employee's attendance for the selected day.
              </p>
              <DateNav date={selectedDate} setDate={setSelectedDate} />
              {loading ? (
                <div style={{ color: "var(--hrm-tape)", fontSize: 13, padding: 14 }}>Loading records…</div>
              ) : (
                <Table
                  columns={["Employee", "Check In", "Check Out", "Work Hours", "Extra Hours"]}
                  rows={adminRecords.map((r) => [r.name, r.check_in, r.check_out, r.work_hours, r.extra_hours])}
                />
              )}
            </>
          ) : (
            <>
              <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
                <SummaryStat label="Days recorded" value={daysPresent} />
                <SummaryStat label="Total entries" value={myHistory.length} />
              </div>
              <p style={{ fontSize: 12.5, color: "var(--hrm-tape)", marginTop: -8, marginBottom: 12 }}>
                You can only see your own attendance records.
              </p>
              {loading ? (
                <div style={{ color: "var(--hrm-tape)", fontSize: 13, padding: 14 }}>Loading history…</div>
              ) : (
                <Table
                  columns={["Date", "Check In", "Check Out", "Work Hours", "Extra Hours"]}
                  rows={myHistory.map((r) => [r.date, r.check_in, r.check_out, r.work_hours, r.extra_hours])}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
