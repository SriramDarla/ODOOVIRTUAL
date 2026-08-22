import { useState, useEffect } from "react";
import api from "./api.js";
import ChangePasswordModal from "./ChangePasswordModal.jsx";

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
            const active = key === "timeoff";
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

function AdminView({ onLogout, onOpenLogin, session }) {
  const [tab, setTab] = useState("timeoff");
  const [requests, setRequests] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setFetchError("");
    try {
      const [reqs, allocs] = await Promise.all([
        api.getTimeOffRequests(),
        api.getAllocations(),
      ]);
      setRequests(reqs || []);
      setAllocations(allocs || []);
    } catch (err) {
      console.error("Failed to load timeoff data:", err);
      setFetchError(err.message || "Failed to load time off records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [session]);

  const decide = async (id, status) => {
    try {
      await api.decideTimeOffRequest(id, status);
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to update request");
    }
  };

  if (fetchError) {
    return (
      <div style={{ background: "rgba(229,72,77,0.12)", border: "1px solid rgba(229,72,77,0.3)", borderRadius: 10, padding: 18, color: "var(--hrm-paper)", fontSize: 13, marginBottom: 20 }}>
        <p style={{ margin: "0 0 10px", fontWeight: 600 }}>⚠️ {fetchError}</p>
        <p style={{ margin: "0 0 12px", color: "var(--hrm-tape)", fontSize: 12 }}>You can retry loading this page or sign in to continue.</p>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={loadData}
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
    );
  }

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

function SingleMonthCalendar({ year, month, approvedRequests, onPickDate, selectedDate }) {
  const monthDate = new Date(year, month, 1);
  const monthName = monthDate.toLocaleString("default", { month: "long", year: "numeric" });
  
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sun
  const firstWeekday = (firstDayIndex + 6) % 7; // Mon=0
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const pad = (n) => String(n).padStart(2, "0");

  return (
    <div style={{ flex: 1, minWidth: 220, background: "var(--hrm-ink-3)", border: "1px solid var(--hrm-line)", borderRadius: 10, padding: 14 }}>
      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, textAlign: "center", color: "var(--hrm-paper)" }}>
        {monthName}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <div key={i} style={{ fontSize: 10.5, color: "var(--hrm-tape)", textAlign: "center", fontWeight: 600, paddingBottom: 4 }}>
            {d}
          </div>
        ))}
        {cells.map((d, i) => {
          if (!d) {
            return <div key={i} style={{ aspectRatio: "1" }} />;
          }
          const dateStr = `${year}-${pad(month + 1)}-${pad(d)}`;
          const isOff = approvedRequests.some((r) => r.start_date <= dateStr && dateStr <= r.end_date);
          const isSelected = dateStr === selectedDate;
          
          return (
            <button
              key={i}
              onClick={() => onPickDate?.(dateStr)}
              style={{
                aspectRatio: "1",
                fontSize: 11.5,
                borderRadius: 6,
                border: isSelected ? "1px solid var(--hrm-signal)" : "1px solid transparent",
                background: isOff ? "rgba(229,72,77,0.24)" : isSelected ? "rgba(229,72,77,0.1)" : "var(--hrm-ink-2)",
                color: isOff ? "var(--hrm-signal)" : isSelected ? "var(--hrm-signal)" : "var(--hrm-paper)",
                fontWeight: isOff || isSelected ? 700 : 500,
                cursor: "pointer",
                padding: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.15s ease",
              }}
              title={isOff ? `Approved Time Off: ${dateStr}` : dateStr}
            >
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ThreeMonthCalendar({ approvedRequests, selectedDate, onPickDate }) {
  const [baseDate, setBaseDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const shiftMonths = (delta) => {
    setBaseDate((prev) => {
      const next = new Date(prev);
      next.setMonth(next.getMonth() + delta);
      return next;
    });
  };

  const months = [0, 1, 2].map((offset) => {
    const d = new Date(baseDate);
    d.setMonth(d.getMonth() + offset);
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const arrowBtnStyle = {
    width: 36,
    height: 36,
    borderRadius: 8,
    border: "1px solid var(--hrm-line)",
    background: "var(--hrm-ink-3)",
    color: "var(--hrm-paper)",
    cursor: "pointer",
    fontSize: 16,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transition: "all 0.15s ease",
  };

  return (
    <div style={{ background: "var(--hrm-ink-2)", border: "1px solid var(--hrm-line)", borderRadius: 14, padding: "20px 22px", marginBottom: 24 }}>
      {/* Calendar Header with Navigation Arrows on Either End */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
        <button
          onClick={() => shiftMonths(-1)}
          style={arrowBtnStyle}
          aria-label="Previous month"
          title="Move backward in time (←)"
        >
          ←
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: "0.02em" }}>
            3-Month Calendar
          </span>
          <span style={{ fontSize: 12, color: "var(--hrm-tape)" }}>
            (Red highlight marks approved time off)
          </span>
        </div>

        <button
          onClick={() => shiftMonths(1)}
          style={arrowBtnStyle}
          aria-label="Next month"
          title="Move forward in time (→)"
        >
          →
        </button>
      </div>

      {/* 3 Months Container */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
        {months.map(({ year, month }) => (
          <SingleMonthCalendar
            key={`${year}-${month}`}
            year={year}
            month={month}
            approvedRequests={approvedRequests}
            onPickDate={onPickDate}
            selectedDate={selectedDate}
          />
        ))}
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

  const todayStr = new Date().toISOString().slice(0, 10);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!start || !end) {
      setError("Please select start and end dates");
      return;
    }
    if (start < todayStr) {
      setError("Applying for leave in the past is not possible. Please select today or a future date.");
      return;
    }
    if (end < start) {
      setError("End date must be on or after start date.");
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
              <input type="date" min={todayStr} value={start} onChange={(e) => setStart(e.target.value)} style={inputStyle} required />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>to</label>
              <input type="date" min={start || todayStr} value={end} onChange={(e) => setEnd(e.target.value)} style={inputStyle} required />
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

function EmployeeView({ onLogout, onOpenLogin, session }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [toast, setToast] = useState("");
  const [allocation, setAllocation] = useState({ paid: 0, sick: 0 });
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setFetchError("");
    try {
      const [alloc, reqs] = await Promise.all([
        api.getAllocations(),
        api.getTimeOffRequests(),
      ]);
      setAllocation(alloc || { paid: 0, sick: 0 });
      setRequests(reqs || []);
    } catch (err) {
      console.error("Failed to load employee time off data:", err);
      setFetchError(err.message || "Failed to load time off data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [session]);

  const handleCreateRequest = async (payload) => {
    await api.createTimeOffRequest(payload);
    setToast(`${payload.type} request submitted for approval.`);
    await loadData();
  };

  const approvedRequests = requests.filter((r) => r.status === "approved");

  if (fetchError) {
    return (
      <div style={{ background: "rgba(229,72,77,0.12)", border: "1px solid rgba(229,72,77,0.3)", borderRadius: 10, padding: 18, color: "var(--hrm-paper)", fontSize: 13, marginBottom: 20 }}>
        <p style={{ margin: "0 0 10px", fontWeight: 600 }}>⚠️ {fetchError}</p>
        <p style={{ margin: "0 0 12px", color: "var(--hrm-tape)", fontSize: 12 }}>You can retry loading this page or sign in to continue.</p>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={loadData}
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
    );
  }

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

      {/* 3-Month Calendar with Navigation Arrows on Either End */}
      <ThreeMonthCalendar
        approvedRequests={approvedRequests}
        selectedDate={selectedDay}
        onPickDate={(dateStr) => setSelectedDay(dateStr)}
      />

      {/* Requests Header and Table */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "var(--hrm-tape)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          My Requests
        </h3>
        <button
          onClick={() => setModalOpen(true)}
          style={{ background: "var(--hrm-signal)", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
        >
          + New Request
        </button>
      </div>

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
            <div key={r.id} style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 0.8fr", borderTop: "1px solid var(--hrm-line)", alignItems: "center" }}>
              <div style={{ padding: "10px 12px", fontSize: 12.5 }}>{r.type}</div>
              <div className="hrm-mono" style={{ padding: "10px 12px", fontSize: 12 }}>{r.start_date}</div>
              <div className="hrm-mono" style={{ padding: "10px 12px", fontSize: 12 }}>{r.end_date}</div>
              <div className="hrm-mono" style={{ padding: "10px 12px", fontSize: 12 }}>{r.allocation_days}</div>
              <div style={{ padding: "10px 12px" }}><StatusPill status={r.status} /></div>
            </div>
          ))
        )}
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

export default function TimeOff({ onBack, onNavigate, session, onLogout, onOpenLogin }) {
  useHrmFonts();
  const role = session?.role || api.getSession()?.role || "employee";
  const [changePassOpen, setChangePassOpen] = useState(false);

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
      `}</style>

      <TopNav role={role} onBack={onBack} onNavigate={onNavigate} onChangePassword={() => setChangePassOpen(true)} />

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "28px 24px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 6,
          }}
        >
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "var(--hrm-tape)",
            }}
          >
            Time Off
          </span>
          <div style={{ flex: 1, height: 1, background: "var(--hrm-line)" }} />
        </div>
        <p style={{ fontSize: 12.5, color: "var(--hrm-tape)", marginTop: 6, marginBottom: 20 }}>
          {role === "admin"
            ? "Admins and HR officers view time off records and approve/reject them for all employees."
            : "Employees can view and request only their own time off records."}
        </p>
        {role === "admin" ? (
          <AdminView onLogout={onLogout} onOpenLogin={onOpenLogin} session={session} />
        ) : (
          <EmployeeView onLogout={onLogout} onOpenLogin={onOpenLogin} session={session} />
        )}
      </div>
      <ChangePasswordModal open={changePassOpen} onClose={() => setChangePassOpen(false)} />
    </div>
  );
}
