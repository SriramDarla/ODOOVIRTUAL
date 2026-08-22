import { useState, useEffect } from "react";
import api from "./api.js";

/**
 * TIME OFF
 * Admin/HR: Time Off requests queue (approve/reject) + Allocation tab.
 * Employee: their own balances, a calendar of days off, and a request modal.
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

const TIME_OFF_TYPES = ["Paid Time off", "Sick Leave", "Unpaid Leaves"];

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
            const active = key === "timeoff";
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

function StatusPill({ status }) {
  const map = {
    pending: { bg: "rgba(224,178,59,0.15)", fg: "#E0B23B" },
    approved: { bg: "rgba(76,175,109,0.15)", fg: "#4CAF6D" },
    rejected: { bg: "rgba(229,72,77,0.15)", fg: "#e5484d" },
  };
  const c = map[status] || map.pending;
  return (
    <span style={{ fontSize: 11.5, fontWeight: 600, color: c.fg, background: c.bg, padding: "3px 9px", borderRadius: 999, textTransform: "capitalize" }}>
      {status}
    </span>
  );
}

function AdminView() {
  const [tab, setTab] = useState("timeoff");
  const [requests, setRequests] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [reqs, allocs] = await Promise.all([
        api.getTimeOffRequests(),
        api.getAllocations(),
      ]);
      setRequests(reqs || []);
      setAllocations(allocs || []);
    } catch (err) {
      console.error("Failed to load timeoff data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const decide = async (id, status) => {
    try {
      await api.decideTimeOffRequest(id, status);
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to update request");
    }
  };

  return (
    <div>
      <div className="hrm-toggle" style={{ marginBottom: 18 }}>
        <button className={tab === "timeoff" ? "active" : ""} onClick={() => setTab("timeoff")}>Time Off</button>
        <button className={tab === "allocation" ? "active" : ""} onClick={() => setTab("allocation")}>Allocation</button>
      </div>

      {loading ? (
        <div style={{ color: "var(--hrm-tape)", fontSize: 13, padding: 14 }}>Loading time off data…</div>
      ) : tab === "timeoff" ? (
        <div style={{ border: "1px solid var(--hrm-line)", borderRadius: 10, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr 0.8fr 1fr", background: "var(--hrm-ink-3)" }}>
            {["Name", "Start Date", "End Date", "Time Off Type", "Status", ""].map((c) => (
              <div key={c} style={{ padding: "10px 14px", fontSize: 11.5, color: "var(--hrm-tape)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>
                {c}
              </div>
            ))}
          </div>
          {requests.length === 0 ? (
            <div style={{ padding: "20px 14px", textAlign: "center", color: "var(--hrm-tape)", fontSize: 13 }}>
              No time off requests found.
            </div>
          ) : (
            requests.map((r) => (
              <div key={r.id} style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr 0.8fr 1fr", borderTop: "1px solid var(--hrm-line)", alignItems: "center" }}>
                <div style={{ padding: "12px 14px", fontSize: 13 }}>{r.name}</div>
                <div className="hrm-mono" style={{ padding: "12px 14px", fontSize: 13 }}>{r.start_date}</div>
                <div className="hrm-mono" style={{ padding: "12px 14px", fontSize: 13 }}>{r.end_date}</div>
                <div style={{ padding: "12px 14px", fontSize: 13 }}>{r.type}</div>
                <div style={{ padding: "12px 14px" }}><StatusPill status={r.status} /></div>
                <div style={{ padding: "12px 14px", display: "flex", gap: 6 }}>
                  {r.status === "pending" ? (
                    <>
                      <button onClick={() => decide(r.id, "approved")} style={pillBtn("#4CAF6D")}>✓ Approve</button>
                      <button onClick={() => decide(r.id, "rejected")} style={pillBtn("#e5484d")}>✕ Reject</button>
                    </>
                  ) : (
                    <span style={{ fontSize: 12, color: "var(--hrm-tape)" }}>—</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div style={{ border: "1px solid var(--hrm-line)", borderRadius: 10, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", background: "var(--hrm-ink-3)" }}>
            {["Name", "Paid Time Off", "Sick Time Off", "Unpaid Leaves"].map((c) => (
              <div key={c} style={{ padding: "10px 14px", fontSize: 11.5, color: "var(--hrm-tape)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>
                {c}
              </div>
            ))}
          </div>
          {allocations.length === 0 ? (
            <div style={{ padding: "20px 14px", textAlign: "center", color: "var(--hrm-tape)", fontSize: 13 }}>
              No allocations recorded.
            </div>
          ) : (
            allocations.map((a, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", borderTop: "1px solid var(--hrm-line)" }}>
                <div style={{ padding: "12px 14px", fontSize: 13 }}>{a.name}</div>
                <div className="hrm-mono" style={{ padding: "12px 14px", fontSize: 13 }}>{a.paid != null ? `${a.paid} days` : "—"}</div>
                <div className="hrm-mono" style={{ padding: "12px 14px", fontSize: 13 }}>{a.sick != null ? `${a.sick} days` : "—"}</div>
                <div className="hrm-mono" style={{ padding: "12px 14px", fontSize: 13 }}>{a.unpaid != null ? `${a.unpaid} days` : "—"}</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function pillBtn(color) {
  return {
    fontSize: 11.5,
    fontWeight: 600,
    color,
    background: "transparent",
    border: `1px solid ${color}`,
    borderRadius: 6,
    padding: "5px 9px",
    cursor: "pointer",
  };
}

function MiniCalendar({ daysOff, onPickDay, selectedDay }) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const monthName = today.toLocaleString("default", { month: "long", year: "numeric" });
  
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sun
  const firstWeekday = (firstDayIndex + 6) % 7; // Mon=0
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  return (
    <div>
      <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>{monthName}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <div key={i} style={{ fontSize: 10.5, color: "var(--hrm-tape)", textAlign: "center" }}>{d}</div>
        ))}
        {cells.map((d, i) => {
          const isOff = d && daysOff.includes(d);
          const isSelected = d === selectedDay;
          return (
            <button
              key={i}
              disabled={!d}
              onClick={() => d && onPickDay(d)}
              style={{
                aspectRatio: "1",
                fontSize: 11.5,
                borderRadius: 6,
                border: isSelected ? "1px solid var(--hrm-signal)" : "1px solid transparent",
                background: !d ? "transparent" : isOff ? "rgba(229,72,77,0.18)" : "var(--hrm-ink-3)",
                color: !d ? "transparent" : isOff ? "var(--hrm-signal)" : "var(--hrm-paper)",
                cursor: d ? "pointer" : "default",
              }}
            >
              {d || ""}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function RequestModal({ onClose, onSubmit }) {
  const [type, setType] = useState(TIME_OFF_TYPES[0]);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [allocation, setAllocation] = useState(1);
  const [fileName, setFileName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!start || !end) {
      setError("Please select start and end dates");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({
        type,
        start_date: start,
        end_date: end,
        allocation_days: Number(allocation) || 1,
        attachment_name: fileName || null,
      });
      onClose();
    } catch (err) {
      setError(err.message || "Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, background: "rgba(18,18,20,0.72)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}
    >
      <div style={{ width: 380, background: "var(--hrm-ink-2)", border: "1px solid var(--hrm-line)", borderRadius: 14, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ fontWeight: 700, fontSize: 15.5 }}>Time off Type Request</div>
          <button onClick={onClose} aria-label="Close" style={{ background: "none", border: "none", color: "var(--hrm-tape)", fontSize: 16, cursor: "pointer" }}>✕</button>
        </div>

        <form onSubmit={handleFormSubmit}>
          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Time off type</label>
            <select value={type} onChange={(e) => setType(e.target.value)} style={inputStyle}>
              {TIME_OFF_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Validity — from</label>
              <input type="date" value={start} onChange={(e) => setStart(e.target.value)} style={inputStyle} required />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>to</label>
              <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} style={inputStyle} required />
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Allocation (days)</label>
            <input type="number" min={0.5} step={0.5} value={allocation} onChange={(e) => setAllocation(e.target.value)} style={inputStyle} required />
          </div>

          {type === "Sick Leave" && (
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Attachment (sick leave certificate)</label>
              <label
                style={{
                  display: "block",
                  border: "1px dashed var(--hrm-line)",
                  borderRadius: 8,
                  padding: "10px 12px",
                  fontSize: 12.5,
                  color: "var(--hrm-tape)",
                  cursor: "pointer",
                }}
              >
                {fileName || "Click to upload a file"}
                <input
                  type="file"
                  style={{ display: "none" }}
                  onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
                />
              </label>
            </div>
          )}

          {error && <p style={{ fontSize: 12, color: "var(--hrm-signal)", marginBottom: 10 }}>{error}</p>}

          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button
              type="button"
              onClick={onClose}
              style={{ flex: 1, padding: "10px 0", borderRadius: 8, border: "1px solid var(--hrm-line)", background: "transparent", color: "var(--hrm-paper)", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{ flex: 1, padding: "10px 0", borderRadius: 8, border: "none", background: "var(--hrm-signal)", color: "#fff", fontWeight: 600, fontSize: 13, cursor: submitting ? "not-allowed" : "pointer", opacity: submitting ? 0.6 : 1 }}
            >
              {submitting ? "Submitting…" : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const labelStyle = { display: "block", fontSize: 11.5, color: "var(--hrm-tape)", marginBottom: 6, fontWeight: 600 };
const inputStyle = {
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

function EmployeeView() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [toast, setToast] = useState("");
  const [allocation, setAllocation] = useState({ paid: 0, sick: 0 });
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [alloc, reqs] = await Promise.all([
        api.getAllocations(),
        api.getTimeOffRequests(),
      ]);
      setAllocation(alloc || { paid: 0, sick: 0 });
      setRequests(reqs || []);
    } catch (err) {
      console.error("Failed to load employee time off data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateRequest = async (payload) => {
    await api.createTimeOffRequest(payload);
    setToast(`${payload.type} request submitted for approval.`);
    await loadData();
  };

  // Derive days off in the current month from approved requests
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth(); // 0-indexed

  const daysOff = [];
  requests.filter((r) => r.status === "approved").forEach((r) => {
    const s = new Date(r.start_date);
    const e = new Date(r.end_date);
    for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
      if (d.getFullYear() === currentYear && d.getMonth() === currentMonth) {
        daysOff.push(d.getDate());
      }
    }
  });

  return (
    <div>
      <div style={{ display: "flex", gap: 14, marginBottom: 22 }}>
        <div style={{ flex: 1, background: "var(--hrm-ink-2)", border: "1px solid var(--hrm-line)", borderRadius: 12, padding: 18 }}>
          <div style={{ fontSize: 12, color: "var(--hrm-tape)" }}>Paid Time off</div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>
            {loading ? "…" : allocation.paid ?? 0} <span style={{ fontSize: 12.5, fontWeight: 500, color: "var(--hrm-tape)" }}>days available</span>
          </div>
        </div>
        <div style={{ flex: 1, background: "var(--hrm-ink-2)", border: "1px solid var(--hrm-line)", borderRadius: 12, padding: 18 }}>
          <div style={{ fontSize: 12, color: "var(--hrm-tape)" }}>Sick time off</div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>
            {loading ? "…" : allocation.sick ?? 0} <span style={{ fontSize: 12.5, fontWeight: 500, color: "var(--hrm-tape)" }}>days available</span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div style={{ fontSize: 13, color: "var(--hrm-tape)" }}>Red dates mark approved time off.</div>
        <button
          onClick={() => setModalOpen(true)}
          style={{ background: "var(--hrm-signal)", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
        >
          + New Request
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 20, alignItems: "start" }}>
        <div style={{ background: "var(--hrm-ink-2)", border: "1px solid var(--hrm-line)", borderRadius: 12, padding: 18 }}>
          <MiniCalendar daysOff={daysOff} onPickDay={setSelectedDay} selectedDay={selectedDay} />
        </div>

        <div>
          <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 600, color: "var(--hrm-tape)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            My Requests
          </h3>
          <div style={{ border: "1px solid var(--hrm-line)", borderRadius: 10, overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 1fr 0.8fr", background: "var(--hrm-ink-3)" }}>
              {["Type", "Start", "End", "Days", "Status"].map((c) => (
                <div key={c} style={{ padding: "8px 12px", fontSize: 11, color: "var(--hrm-tape)", textTransform: "uppercase", fontWeight: 600 }}>
                  {c}
                </div>
              ))}
            </div>
            {requests.length === 0 ? (
              <div style={{ padding: "16px 12px", textAlign: "center", color: "var(--hrm-tape)", fontSize: 12.5 }}>
                No requests submitted yet.
              </div>
            ) : (
              requests.map((r) => (
                <div key={r.id} style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 1fr 0.8fr", borderTop: "1px solid var(--hrm-line)", alignItems: "center" }}>
                  <div style={{ padding: "10px 12px", fontSize: 12.5 }}>{r.type}</div>
                  <div className="hrm-mono" style={{ padding: "10px 12px", fontSize: 12 }}>{r.start_date}</div>
                  <div className="hrm-mono" style={{ padding: "10px 12px", fontSize: 12 }}>{r.end_date}</div>
                  <div className="hrm-mono" style={{ padding: "10px 12px", fontSize: 12 }}>{r.allocation_days}</div>
                  <div style={{ padding: "10px 12px" }}><StatusPill status={r.status} /></div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {modalOpen && (
        <RequestModal
          onClose={() => setModalOpen(false)}
          onSubmit={handleCreateRequest}
        />
      )}

      {toast && (
        <div style={{ marginTop: 16, background: "rgba(229,72,77,0.15)", border: "1px solid rgba(229,72,77,0.4)", borderRadius: 8, padding: "10px 14px", fontSize: 12.5, maxWidth: 400 }}>
          {toast}
        </div>
      )}
    </div>
  );
}

export default function TimeOff({ onBack, onNavigate, session }) {
  useHrmFonts();
  const role = session?.role || api.getSession()?.role || "employee";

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
          <h2 style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 700 }}>Time Off</h2>
          <p style={{ fontSize: 12.5, color: "var(--hrm-tape)", marginTop: 0, marginBottom: 20 }}>
            {role === "admin"
              ? "Admins and HR officers view time off records and approve/reject them for all employees."
              : "Employees can view and request only their own time off records."}
          </p>
          {role === "admin" ? <AdminView /> : <EmployeeView />}
        </div>
      </div>
    </div>
  );
}
