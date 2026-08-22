import { useState, useEffect } from "react";

/**
 * LEDGER LOGIN MODAL
 * Popup with three views:
 *   1. "gateway"  — pick Employee Login or HR Login
 *   2. "hr"       — HR / admin sign in + company sign up ("HR Ledger")
 *   3. "employee" — employee sign in only ("Employee Ledger")
 *
 * Self-contained: brings its own font, styles (scoped under .ldg-*),
 * and CSS variables matched to the main site's palette (ink / paper /
 * tape / signal) so it drops straight into the Odooui page.
 */

function useLedgerFonts() {
  useEffect(() => {
    const id = "ledger-fonts";
    if (document.getElementById(id)) return;

    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap";
    document.head.appendChild(link);
  }, []);
}

function genId(name, year, serial) {
  const parts = name.trim().split(" ");
  const first = parts[0] || "";
  const last = parts[1] || first;
  const nn = (first.slice(0, 2) + last.slice(0, 2)).toUpperCase();
  return `OI\u00B7${nn}\u00B7${year}\u00B7${String(serial).padStart(4, "0")}`;
}

const HR_SAMPLE_ID = genId("Priya Nair", 2021, 1);
const EMP_SAMPLE_ID = genId("Priya Nair", 2024, 7);

export default function LoginModal({ open, onClose }) {
  useLedgerFonts();

  // 'gateway' | 'hr' | 'employee'
  const [view, setView] = useState("gateway");
  const [mode, setMode] = useState("signin"); // 'signin' | 'signup' (hr only)
  const [toast, setToast] = useState("");

  const [siId, setSiId] = useState("");
  const [siPass, setSiPass] = useState("");

  const [suCompany, setSuCompany] = useState("");
  const [suName, setSuName] = useState("");
  const [suEmail, setSuEmail] = useState("");
  const [suPhone, setSuPhone] = useState("");
  const [suPass, setSuPass] = useState("");
  const [suConfirmPass, setSuConfirmPass] = useState("");
  const [suError, setSuError] = useState("");

  // Reset back to the gateway each time the modal is opened fresh.
  useEffect(() => {
    if (open) {
      setView("gateway");
      setMode("signin");
      setToast("");
      setSuError("");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  if (!open) return null;

  const handleSignIn = (e) => {
    e.preventDefault();
    setToast("Signed in. Welcome back.");
    setTimeout(() => onClose?.(), 900);
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    if (suPass !== suConfirmPass) {
      setSuError("Passwords don't match.");
      return;
    }
    setSuError("");
    const role = view === "hr" ? "HR" : "EMP";
    const name = suName.trim() || (role === "HR" ? "New Admin" : "New Employee");
    const newId = genId(name, new Date().getFullYear(), 1);
    setToast(
      role === "HR"
        ? `Organization created. Login ID: ${newId}`
        : `Account created. Login ID: ${newId}`
    );
    setSiId(newId);
    setSuConfirmPass("");
    setMode("signin");
  };

  const isHr = view === "hr";
  const isEmployee = view === "employee";
  const inPortal = isHr || isEmployee;

  const brandTitle = isHr ? (
    <>
      HR
      <br />
      Ledger
    </>
  ) : (
    <>
      Employee
      <br />
      Ledger
    </>
  );

  const sampleId = isHr ? HR_SAMPLE_ID : EMP_SAMPLE_ID;

  return (
    <div
      className="ldg-scope"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 999,
        background: "rgba(18,18,20,0.72)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <style>{`
        .ldg-scope {
          --ldg-ink: #121214;
          --ldg-ink-2: #17181b;
          --ldg-ink-3: #1f2024;
          --ldg-paper: #f3eee6;
          --ldg-tape: #8a8578;
          --ldg-signal: #e5484d;
          --ldg-line: rgba(243,238,230,0.14);
          font-family: 'Inter', sans-serif;
          color: var(--ldg-paper);
          animation: ldg-fade 0.18s ease;
        }
        @keyframes ldg-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes ldg-rise {
          from { transform: translateY(10px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .ldg-scope h1, .ldg-scope h2, .ldg-scope h3, .ldg-display {
          font-family: 'Inter', sans-serif;
          font-weight: 700;
          letter-spacing: -0.01em;
          margin: 0;
        }
        .ldg-mono { font-family: 'IBM Plex Mono', monospace; }
        .ldg-scope *:focus-visible {
          outline: 2px solid var(--ldg-signal);
          outline-offset: 2px;
        }
        .ldg-field label {
          display: block;
          font-size: 12.5px;
          font-weight: 600;
          color: var(--ldg-tape);
          margin-bottom: 6px;
        }
        .ldg-field input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid var(--ldg-line);
          border-radius: 8px;
          font-size: 14px;
          background: var(--ldg-ink-3);
          color: var(--ldg-paper);
          font-family: inherit;
        }
        .ldg-field input::placeholder { color: #55564f; }
        .ldg-field input:focus {
          border-color: var(--ldg-signal);
          background: #23242a;
        }
        .ldg-row2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .ldg-btn-primary {
          background: var(--ldg-signal);
          color: #fff;
          border: none;
          padding: 12px 20px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 14.5px;
          width: 100%;
          transition: background 0.15s;
          cursor: pointer;
        }
        .ldg-btn-primary:hover { background: #c93338; }
        .ldg-toggle {
          display: flex;
          gap: 4px;
          background: var(--ldg-ink-3);
          border: 1px solid var(--ldg-line);
          border-radius: 999px;
          padding: 4px;
          margin-bottom: 24px;
          width: max-content;
        }
        .ldg-toggle button {
          border: none;
          background: transparent;
          padding: 8px 18px;
          border-radius: 999px;
          font-size: 13.5px;
          font-weight: 600;
          color: var(--ldg-tape);
          cursor: pointer;
          font-family: inherit;
        }
        .ldg-toggle button.active { background: var(--ldg-signal); color: #fff; }
        .ldg-switch-line {
          text-align: center;
          margin-top: 16px;
          font-size: 13px;
          color: var(--ldg-tape);
        }
        .ldg-switch-line button {
          background: none;
          border: none;
          color: var(--ldg-signal);
          font-weight: 600;
          text-decoration: underline;
          padding: 0;
          cursor: pointer;
          font-family: inherit;
        }
        .ldg-note {
          font-size: 12px;
          color: var(--ldg-tape);
          margin-top: 10px;
          line-height: 1.5;
        }
        .ldg-back-btn {
          position: absolute;
          top: 16px;
          left: 16px;
          border: none;
          background: none;
          color: var(--ldg-tape);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .ldg-back-btn:hover { color: var(--ldg-paper); }
        .ldg-portal-card {
          text-align: left;
          background: var(--ldg-ink-3);
          border: 1px solid var(--ldg-line);
          border-radius: 12px;
          padding: 22px;
          cursor: pointer;
          transition: border-color 0.15s, transform 0.15s;
          font-family: inherit;
          color: var(--ldg-paper);
        }
        .ldg-portal-card:hover {
          border-color: var(--ldg-signal);
          transform: translateY(-2px);
        }
        @media (max-width: 760px) {
          .ldg-wrap { grid-template-columns: 1fr !important; }
          .ldg-brand { display: none !important; }
          .ldg-gateway-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {view === "gateway" ? (
        <div
          style={{
            width: "100%",
            maxWidth: 880,
            maxHeight: "92vh",
            overflowY: "auto",
            background: "var(--ldg-ink-2)",
            border: "1px solid var(--ldg-line)",
            borderRadius: 16,
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
            padding: "56px 48px",
            position: "relative",
            animation: "ldg-rise 0.22s ease",
          }}
        >
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              border: "none",
              background: "none",
              fontSize: 18,
              color: "var(--ldg-tape)",
              cursor: "pointer",
            }}
          >
            ✕
          </button>

          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 12,
                overflow: "hidden",
                background: "var(--ldg-ink-3)",
                border: "1px solid var(--ldg-line)",
                margin: "0 auto 20px",
              }}
            >
              <img
                src="/ledger-logo.png"
                alt="Ledger HR"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <h1 style={{ fontSize: 30 }}>Ledger HR</h1>
            <p style={{ color: "var(--ldg-tape)", fontSize: 13.5, lineHeight: 1.6, marginTop: 10 }}>
              One record for every hire — attendance, time off, and pay, kept in step.
            </p>
          </div>

          <div className="ldg-gateway-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <button
              className="ldg-portal-card"
              onClick={() => {
                setMode("signin");
                setView("employee");
              }}
            >
              <div className="ldg-mono" style={{ fontSize: 11, color: "var(--ldg-signal)", letterSpacing: "0.08em", marginBottom: 10 }}>
                PORTAL
              </div>
              <h3 style={{ fontSize: 19, marginBottom: 8 }}>Employee login</h3>
              <p style={{ fontSize: 13, color: "var(--ldg-tape)", lineHeight: 1.55 }}>
                Sign in to view your attendance, time off, and payslips.
              </p>
            </button>

            <button
              className="ldg-portal-card"
              onClick={() => {
                setMode("signin");
                setView("hr");
              }}
            >
              <div className="ldg-mono" style={{ fontSize: 11, color: "var(--ldg-signal)", letterSpacing: "0.08em", marginBottom: 10 }}>
                PORTAL
              </div>
              <h3 style={{ fontSize: 19, marginBottom: 8 }}>HR login</h3>
              <p style={{ fontSize: 13, color: "var(--ldg-tape)", lineHeight: 1.55 }}>
                Sign in as an admin, or set up a new organization.
              </p>
            </button>
          </div>
        </div>
      ) : (
        <div
          className="ldg-wrap"
          style={{
            width: "100%",
            maxWidth: 880,
            maxHeight: "92vh",
            overflowY: "auto",
            background: "var(--ldg-ink-2)",
            border: "1px solid var(--ldg-line)",
            borderRadius: 16,
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            animation: "ldg-rise 0.22s ease",
          }}
        >
          {/* BRAND SIDE */}
          <div
            className="ldg-brand"
            style={{
              background: "linear-gradient(160deg, var(--ldg-ink) 0%, #08090a 100%)",
              color: "var(--ldg-paper)",
              padding: "40px 36px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              position: "relative",
              borderRight: "1px solid var(--ldg-line)",
            }}
          >
            <div>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  overflow: "hidden",
                  background: "var(--ldg-ink-3)",
                  border: "1px solid var(--ldg-line)",
                }}
              >
                <img
                  src="/ledger-logo.png"
                  alt="Ledger HR"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
              <h1 style={{ fontSize: isEmployee ? 26 : 30, marginTop: 24, lineHeight: 1.15 }}>
                {brandTitle}
              </h1>
              <p style={{ color: "var(--ldg-tape)", fontSize: 13.5, lineHeight: 1.6, marginTop: 12, maxWidth: 280 }}>
                {isHr
                  ? "Manage attendance, time off, and pay for every hire in one place."
                  : "Check your attendance, request time off, and view your payslips."}
              </p>
            </div>
            <div style={{ borderTop: "1px solid var(--ldg-line)", paddingTop: 16, marginTop: 24 }}>
              <div style={{ fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.09em", color: "var(--ldg-tape)" }}>
                Login ID is generated automatically
              </div>
              <div className="ldg-mono" style={{ fontSize: 17, letterSpacing: "0.03em", marginTop: 6, color: "var(--ldg-paper)" }}>
                {sampleId}
              </div>
            </div>
          </div>

          {/* FORM SIDE */}
          <div style={{ padding: "36px 36px", position: "relative" }}>
            <button
              className="ldg-back-btn"
              onClick={() => {
                setMode("signin");
                setView("gateway");
              }}
            >
              ← Back
            </button>

            <button
              onClick={onClose}
              aria-label="Close"
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                border: "none",
                background: "none",
                fontSize: 18,
                color: "var(--ldg-tape)",
                cursor: "pointer",
              }}
            >
              ✕
            </button>

            <div style={{ height: 28 }} />

            {isHr && (
              <div className="ldg-toggle">
                <button
                  type="button"
                  className={mode === "signin" ? "active" : ""}
                  onClick={() => setMode("signin")}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  className={mode === "signup" ? "active" : ""}
                  onClick={() => {
                    setSuError("");
                    setMode("signup");
                  }}
                >
                  Company sign up
                </button>
              </div>
            )}

            {isEmployee || mode === "signin" ? (
              <form onSubmit={handleSignIn}>
                <div className="ldg-field" style={{ marginBottom: 16 }}>
                  <label>Login ID or email</label>
                  <input
                    placeholder="e.g. OI·PRNA·2024·0007"
                    value={siId}
                    onChange={(e) => setSiId(e.target.value)}
                    required
                  />
                </div>
                <div className="ldg-field" style={{ marginBottom: 16 }}>
                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={siPass}
                    onChange={(e) => setSiPass(e.target.value)}
                    required
                  />
                </div>
                <button className="ldg-btn-primary" type="submit">
                  {isHr ? "Sign in" : "Sign in to Employee Ledger"}
                </button>
                <p className="ldg-note">
                  Demo: any Login ID / password combination signs you in.
                </p>
                {isHr ? (
                  <div className="ldg-switch-line">
                    New company?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setSuError("");
                        setMode("signup");
                      }}
                    >
                      Set up your organization
                    </button>
                  </div>
                ) : (
                  <p className="ldg-note">
                    Don't have a Login ID yet? Ask your HR admin to add you.
                  </p>
                )}
              </form>
            ) : (
              <form onSubmit={handleSignUp}>
                <div className="ldg-field" style={{ marginBottom: 16 }}>
                  <label>Company name</label>
                  <input
                    placeholder="Acme Manufacturing"
                    value={suCompany}
                    onChange={(e) => setSuCompany(e.target.value)}
                    required
                  />
                </div>
                <div className="ldg-row2" style={{ marginBottom: 16 }}>
                  <div className="ldg-field">
                    <label>Your name</label>
                    <input
                      placeholder="Full name"
                      value={suName}
                      onChange={(e) => setSuName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="ldg-field">
                    <label>Work email</label>
                    <input
                      type="email"
                      placeholder="you@company.com"
                      value={suEmail}
                      onChange={(e) => setSuEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="ldg-row2" style={{ marginBottom: 16 }}>
                  <div className="ldg-field">
                    <label>Phone</label>
                    <input
                      placeholder="+91 90000 00000"
                      value={suPhone}
                      onChange={(e) => setSuPhone(e.target.value)}
                    />
                  </div>
                  <div className="ldg-field">
                    <label>Password</label>
                    <input
                      type="password"
                      placeholder="Set a password"
                      value={suPass}
                      onChange={(e) => setSuPass(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="ldg-field" style={{ marginBottom: 6 }}>
                  <label>Confirm password</label>
                  <input
                    type="password"
                    placeholder="Re-enter password"
                    value={suConfirmPass}
                    onChange={(e) => setSuConfirmPass(e.target.value)}
                    required
                  />
                </div>
                {suError && (
                  <p style={{ fontSize: 12, color: "var(--ldg-signal)", marginTop: 6, marginBottom: 10 }}>
                    {suError}
                  </p>
                )}
                <div style={{ marginTop: suError ? 4 : 16 }} />
                <button className="ldg-btn-primary" type="submit">
                  {isHr ? "Create organization" : "Create account"}
                </button>
                <p className="ldg-note">
                  {isHr
                    ? "You're set up as the HR Admin. Employee Login IDs are generated automatically."
                    : "You'll join the company above as an employee. Your HR admin can verify your details later."}
                </p>
                <div className="ldg-switch-line">
                  Already set up?{" "}
                  <button type="button" onClick={() => setMode("signin")}>
                    Sign in instead
                  </button>
                </div>
              </form>
            )}

            {toast && (
              <div
                style={{
                  marginTop: 16,
                  background: "rgba(229,72,77,0.15)",
                  border: "1px solid rgba(229,72,77,0.4)",
                  color: "var(--ldg-paper)",
                  fontSize: 12.5,
                  fontWeight: 500,
                  padding: "10px 14px",
                  borderRadius: 8,
                }}
              >
                {toast}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
