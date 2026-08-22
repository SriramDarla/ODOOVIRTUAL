import { useState, useEffect } from "react";
import api from "./api.js";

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

function getPasswordStrength(password) {
  if (!password) {
    return { score: 0, level: "none", label: "", color: "#8a8578", isAcceptable: false, checks: { length: false, lower: false, upper: false, number: false, special: false } };
  }

  const checks = {
    length: password.length >= 8,
    lower: /[a-z]/.test(password),
    upper: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const classesCount = [checks.lower, checks.upper, checks.number, checks.special].filter(Boolean).length;

  if (!checks.length || classesCount < 3) {
    return {
      score: checks.length ? 1 : 0,
      level: "weak",
      label: "Weak",
      color: "#e5484d",
      isAcceptable: false,
      checks,
    };
  }

  if (classesCount >= 4 && password.length >= 10) {
    return {
      score: 3,
      level: "strong",
      label: "Strong",
      color: "#4CAF6D",
      isAcceptable: true,
      checks,
    };
  }

  return {
    score: 2,
    level: "medium",
    label: "Medium",
    color: "#E0B23B",
    isAcceptable: true,
    checks,
  };
}

export default function LoginModal({ open, onClose, onLoginSuccess }) {
  useLedgerFonts();

  // 'gateway' | 'hr' | 'employee'
  const [view, setView] = useState("gateway");
  const [mode, setMode] = useState("signin"); // 'signin' | 'signup' (hr only)
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [siId, setSiId] = useState("");
  const [siPass, setSiPass] = useState("");

  const [suCompany, setSuCompany] = useState("");
  const [suName, setSuName] = useState("");
  const [suEmail, setSuEmail] = useState("");
  const [suPhone, setSuPhone] = useState("");
  const [suPass, setSuPass] = useState("");
  const [suConfirmPass, setSuConfirmPass] = useState("");
  const [suError, setSuError] = useState("");

  const suStrength = getPasswordStrength(suPass);

  // Reset back to the gateway each time the modal is opened fresh.
  useEffect(() => {
    if (open) {
      setView("gateway");
      setMode("signin");
      setToast("");
      setSuError("");
      setError("");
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

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.login(siId, siPass);
      setToast("Signed in. Welcome back.");
      setTimeout(() => {
        onClose?.();
        onLoginSuccess?.();
      }, 900);
    } catch (err) {
      setError(err.message || "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (!suStrength.isAcceptable) {
      setSuError("Password strength must be at least Medium (minimum 8 characters with lowercase, uppercase, numbers/symbols).");
      return;
    }
    if (suPass !== suConfirmPass) {
      setSuError("Passwords don't match.");
      return;
    }
    setSuError("");
    setLoading(true);
    try {
      const nameParts = suName.trim().split(" ");
      const firstName = nameParts[0] || "Admin";
      const lastName = nameParts.slice(1).join(" ") || firstName;

      const data = await api.signup({
        companyName: suCompany,
        firstName,
        lastName,
        email: suEmail,
        phone: suPhone || "",
        password: suPass,
        confirmPassword: suConfirmPass,
      });

      setToast(`Organization created! Login ID: ${data.login_id}`);
      setTimeout(() => {
        onClose?.();
        onLoginSuccess?.();
      }, 1800);
    } catch (err) {
      setSuError(err.message || "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  const isHr = view === "hr";
  const isEmployee = view === "employee";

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
        .ldg-brand-title {
          font-family: 'Tusker Grotesk', 'Anton', 'Inter', sans-serif;
          font-weight: 800;
          text-transform: uppercase;
          line-height: 0.86;
          letter-spacing: -0.01em;
          margin: 0;
        }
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
        .ldg-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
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
        .ldg-error {
          font-size: 12.5px;
          color: var(--ldg-signal);
          margin-top: 8px;
          margin-bottom: 4px;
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
            minHeight: 460,
            maxHeight: "92vh",
            overflowY: "auto",
            background: "var(--ldg-ink-2)",
            border: "1px solid var(--ldg-line)",
            borderRadius: 16,
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
            padding: "48px",
            position: "relative",
            animation: "ldg-rise 0.22s ease",
            display: "flex",
            flexDirection: "column",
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

          <div className="ldg-gateway-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, flex: 1 }}>
            <button
              className="ldg-portal-card"
              style={{ display: "flex", alignItems: "flex-start", justifyContent: "flex-end", flexDirection: "column", textAlign: "left" }}
              onClick={() => {
                setMode("signin");
                setView("employee");
              }}
            >
              <h3
                style={{
                  fontFamily: "'Tusker Grotesk', 'Anton', 'Inter', sans-serif",
                  fontWeight: 800,
                  fontSize: "clamp(36px, 8vw, 64px)",
                  lineHeight: 0.92,
                  letterSpacing: "-0.01em",
                  textTransform: "uppercase",
                  margin: 0,
                  width: "100%",
                }}
              >
                Employee
                <br />
                Login
              </h3>
            </button>

            <button
              className="ldg-portal-card"
              style={{ display: "flex", alignItems: "flex-start", justifyContent: "flex-end", flexDirection: "column", textAlign: "left" }}
              onClick={() => {
                setMode("signin");
                setView("hr");
              }}
            >
              <h3
                style={{
                  fontFamily: "'Tusker Grotesk', 'Anton', 'Inter', sans-serif",
                  fontWeight: 800,
                  fontSize: "clamp(36px, 8vw, 64px)",
                  lineHeight: 0.92,
                  letterSpacing: "-0.01em",
                  textTransform: "uppercase",
                  margin: 0,
                  width: "100%",
                }}
              >
                HR
                <br />
                Login
              </h3>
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
            <div style={{ flex: 1, display: "flex", alignItems: "flex-end" }}>
              <h1 className="ldg-brand-title" style={{ fontSize: isEmployee ? 52 : 62 }}>
                {isHr ? (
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
                )}
              </h1>
            </div>
            <div style={{ borderTop: "1px solid var(--ldg-line)", paddingTop: 16, marginTop: 24 }}>
              <div style={{ fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.09em", color: "var(--ldg-tape)" }}>
                Login ID is generated automatically
              </div>
              <div className="ldg-mono" style={{ fontSize: 17, letterSpacing: "0.03em", marginTop: 6, color: "var(--ldg-paper)" }}>
                e.g. OIPRNA20240001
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
                setError("");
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
                  onClick={() => { setMode("signin"); setError(""); }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  className={mode === "signup" ? "active" : ""}
                  onClick={() => {
                    setSuError("");
                    setError("");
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
                  <label>Login ID</label>
                  <input
                    placeholder="e.g. OIPRNA20240001"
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
                {error && <p className="ldg-error">{error}</p>}
                <button className="ldg-btn-primary" type="submit" disabled={loading}>
                  {loading ? "Signing in…" : isHr ? "Sign in" : "Sign in to Employee Ledger"}
                </button>
                {isHr ? (
                  <div className="ldg-switch-line">
                    New company?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setSuError("");
                        setError("");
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

                {suPass && (
                  <div style={{ marginBottom: 14, background: "var(--ldg-ink-3)", border: "1px solid var(--ldg-line)", borderRadius: 8, padding: "10px 12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <span style={{ fontSize: 11.5, color: "var(--ldg-tape)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>
                        Password Strength
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: suStrength.color }}>
                        {suStrength.label}
                      </span>
                    </div>
                    {/* Strength Progress Bar */}
                    <div style={{ display: "flex", gap: 4, height: 4, borderRadius: 2, overflow: "hidden", marginBottom: 8 }}>
                      <div style={{ flex: 1, background: suStrength.score >= 1 ? suStrength.color : "rgba(255,255,255,0.1)", borderRadius: 2, transition: "background 0.2s" }} />
                      <div style={{ flex: 1, background: suStrength.score >= 2 ? suStrength.color : "rgba(255,255,255,0.1)", borderRadius: 2, transition: "background 0.2s" }} />
                      <div style={{ flex: 1, background: suStrength.score >= 3 ? suStrength.color : "rgba(255,255,255,0.1)", borderRadius: 2, transition: "background 0.2s" }} />
                    </div>
                    {/* Criteria Pills */}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, fontSize: 11 }}>
                      <span style={{ color: suStrength.checks.length ? "#4CAF6D" : "var(--ldg-tape)" }}>
                        {suStrength.checks.length ? "✓" : "○"} 8+ chars
                      </span>
                      <span style={{ color: suStrength.checks.upper ? "#4CAF6D" : "var(--ldg-tape)" }}>
                        {suStrength.checks.upper ? "✓" : "○"} Uppercase
                      </span>
                      <span style={{ color: suStrength.checks.lower ? "#4CAF6D" : "var(--ldg-tape)" }}>
                        {suStrength.checks.lower ? "✓" : "○"} Lowercase
                      </span>
                      <span style={{ color: suStrength.checks.number ? "#4CAF6D" : "var(--ldg-tape)" }}>
                        {suStrength.checks.number ? "✓" : "○"} Number
                      </span>
                      <span style={{ color: suStrength.checks.special ? "#4CAF6D" : "var(--ldg-tape)" }}>
                        {suStrength.checks.special ? "✓" : "○"} Symbol
                      </span>
                    </div>
                  </div>
                )}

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
                <button className="ldg-btn-primary" type="submit" disabled={loading}>
                  {loading ? "Creating…" : isHr ? "Create organization" : "Create account"}
                </button>
                <p className="ldg-note">
                  {isHr
                    ? "You're set up as the HR Admin. Employee Login IDs are generated automatically."
                    : "You'll join the company above as an employee. Your HR admin can verify your details later."}
                </p>
                <div className="ldg-switch-line">
                  Already set up?{" "}
                  <button type="button" onClick={() => { setMode("signin"); setError(""); }}>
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
