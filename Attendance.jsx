import { useState, useEffect } from "react";

/**
 * ATTENDANCE
 * Admin/HR: day-wise attendance for every employee, with date navigation.
 * Employee: their own attendance history across days, plus a summary strip.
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

const EMPLOYEES = ["Priya Nair", "Rahul Menon", "Fatima Sheikh", "Dev Kapoor"];

function workHours(inT, outT) {
  const [ih, im] = inT.split(":").map(Number);
  const [oh, om] = outT.split(":").map(Number);
  const mins = oh * 60 + om - (ih * 60 + im);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function extraHours(worked) {
  const [h, m] = worked.split(":").map(Number);
  const mins = h * 60 + m - 8 * 60;
  if (mins <= 0) return "00:00";
  const eh = Math.floor(mins / 60);
  const em = mins % 60;
  return `${String(eh).padStart(2, "0")}:${String(em).padStart(2, "0")}`;
}

// mock: per-employee check in/out for "today"
const DAY_RECORDS = EMPLOYEES.map((name, i) => {
  const checkIn = i % 2 === 0 ? "09:00" : "09:20";
  const checkOut = i % 3 === 0 ? "18:10" : "18:00";
  const worked = workHours(checkIn, checkOut);
  return { name, checkIn, checkOut, worked, extra: extraHours(worked) };
});

// mock: current employee's history across recent days
const HISTORY = [
  { date: "22/10/2026", checkIn: "09:02", checkOut: "18:05", worked: "09:03", extra: "01:03" },
  { date: "21/10/2026", checkIn: "09:00", checkOut: "17:55", worked: "08:55", extra: "00:00" },
  { date: "20/10/2026", checkIn: "09:12", checkOut: "18:20", worked: "09:08", extra: "01:08" },
  { date: "19/10/2026", checkIn: "08:58", checkOut: "18:02", worked: "09:04", extra: "01:04" },
  { date: "18/10/2026", checkIn: "09:05", checkOut: "17:50", worked: "08:45", extra: "00:00" },
];

function TopNav({ role, setRole }) {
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
              title={label === "Attendance" ? "" : "See EmployeeDashboard.jsx / TimeOff.jsx"}
              style={{
                padding: "6px 12px",
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 600,
                color: label === "Attendance" ? "#fff" : "var(--hrm-tape)",
                background: label === "Attendance" ? "var(--hrm-signal)" : "transparent",
              }}
            >
              {label}
            </div>
          ))}
        </nav>
      </div>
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
    </div>
  );
}

function DateNav({ date, setDate, view, setView }) {
  const shiftDay = (delta) => {
    const [d, m, y] = date.split("/").map(Number);
    const dt = new Date(y, m - 1, d + delta);
    setDate(`${String(dt.getDate()).padStart(2, "0")}/${String(dt.getMonth() + 1).padStart(2, "0")}/${dt.getFullYear()}`);
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
      <button onClick={() => shiftDay(-1)} style={navArrowStyle}>←</button>
      <button onClick={() => shiftDay(1)} style={navArrowStyle}>→</button>
      <span className="hrm-mono" style={{ fontSize: 14, marginLeft: 4 }}>{date}</span>
      <div style={{ marginLeft: "auto" }} className="hrm-toggle">
        <button className={view === "date" ? "active" : ""} onClick={() => setView("date")}>Date</button>
        <button className={view === "day" ? "active" : ""} onClick={() => setView("day")}>Day</button>
      </div>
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
      {rows.map((row, i) => (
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
              {cell}
            </div>
          ))}
        </div>
      ))}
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

export default function Attendance() {
  useHrmFonts();
  const [role, setRole] = useState("employee");
  const [date, setDate] = useState("22/10/2026");
  const [view, setView] = useState("date");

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
          borderRadius: 10,
          border: "1px solid var(--hrm-line)",
          overflow: "hidden",
          background: "var(--hrm-ink)",
          minHeight: "calc(100vh - 32px)",
        }}
      >
        <TopNav role={role} setRole={setRole} />

        <div style={{ maxWidth: 900, margin: "0 auto", padding: "28px 24px" }}>
          <h2 style={{ margin: "0 0 18px", fontSize: 18, fontWeight: 700 }}>Attendance</h2>

          {role === "admin" ? (
            <>
              <p style={{ fontSize: 12.5, color: "var(--hrm-tape)", marginTop: -8, marginBottom: 18 }}>
                Admins and HR officers see every employee's attendance for the selected day.
              </p>
              <DateNav date={date} setDate={setDate} view={view} setView={setView} />
              <Table
                columns={["Employee", "Check In", "Check Out", "Work Hours", "Extra Hours"]}
                rows={DAY_RECORDS.map((r) => [r.name, r.checkIn, r.checkOut, r.worked, r.extra])}
              />
            </>
          ) : (
            <>
              <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
                <SummaryStat label="Days present" value="18" />
                <SummaryStat label="Leaves taken" value="2" />
                <SummaryStat label="Total working days" value="20" />
              </div>
              <p style={{ fontSize: 12.5, color: "var(--hrm-tape)", marginTop: -8, marginBottom: 12 }}>
                You can only see your own attendance records.
              </p>
              <Table
                columns={["Date", "Check In", "Check Out", "Work Hours", "Extra Hours"]}
                rows={HISTORY.map((r) => [r.date, r.checkIn, r.checkOut, r.worked, r.extra])}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
