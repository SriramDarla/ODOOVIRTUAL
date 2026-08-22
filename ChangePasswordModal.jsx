import { useState, useEffect } from "react";
import api from "./api.js";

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

export default function ChangePasswordModal({ open, onClose, onSuccess }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const strength = getPasswordStrength(newPassword);

  useEffect(() => {
    if (open) {
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setError("");
      setSuccessMsg("");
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

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!oldPassword) {
      setError("Please enter your current password.");
      return;
    }

    if (!strength.isAcceptable) {
      setError("New password must be at least Medium strength (minimum 8 characters with lowercase, uppercase, numbers/symbols).");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await api.changePassword(oldPassword, newPassword);
      setSuccessMsg("Password changed successfully! You can now use your new password.");
      setTimeout(() => {
        onSuccess?.();
        onClose?.();
      }, 1500);
    } catch (err) {
      setError(err.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  const fieldStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid var(--hrm-line)",
    background: "var(--hrm-ink-3)",
    color: "var(--hrm-paper)",
    fontSize: 13.5,
    fontFamily: "inherit",
    boxSizing: "border-box",
  };

  const labelStyle = {
    display: "block",
    fontSize: 12,
    color: "var(--hrm-tape)",
    marginBottom: 6,
    fontWeight: 600,
  };

  return (
    <div
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(18,18,20,0.78)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 110,
        padding: 20,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          background: "var(--hrm-ink-2)",
          border: "1px solid var(--hrm-line)",
          borderRadius: 14,
          padding: "28px 24px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
          position: "relative",
          color: "var(--hrm-paper)",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Change Password</h3>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--hrm-tape)" }}>
              Update your account credentials
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              background: "none",
              border: "none",
              color: "var(--hrm-tape)",
              fontSize: 18,
              cursor: "pointer",
              padding: 4,
            }}
          >
            ✕
          </button>
        </div>

        {successMsg ? (
          <div
            style={{
              background: "rgba(76,175,109,0.12)",
              border: "1px solid rgba(76,175,109,0.35)",
              color: "var(--hrm-paper)",
              borderRadius: 8,
              padding: 16,
              textAlign: "center",
              fontSize: 13.5,
              fontWeight: 500,
            }}
          >
            <div style={{ fontSize: 24, marginBottom: 8 }}>✅</div>
            {successMsg}
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 14 }}>
              <label style={labelStyle}>Current password</label>
              <input
                type="password"
                placeholder="Enter current password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                style={fieldStyle}
                required
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>New password</label>
              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={fieldStyle}
                required
              />
            </div>

            {/* Password Strength Meter */}
            {newPassword && (
              <div
                style={{
                  marginBottom: 14,
                  background: "var(--hrm-ink-3)",
                  border: "1px solid var(--hrm-line)",
                  borderRadius: 8,
                  padding: "10px 12px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: "var(--hrm-tape)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>
                    Password Strength
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
                {/* Progress Bar */}
                <div style={{ display: "flex", gap: 4, height: 4, borderRadius: 2, overflow: "hidden", marginBottom: 8 }}>
                  <div style={{ flex: 1, background: strength.score >= 1 ? strength.color : "rgba(255,255,255,0.1)", borderRadius: 2, transition: "background 0.2s" }} />
                  <div style={{ flex: 1, background: strength.score >= 2 ? strength.color : "rgba(255,255,255,0.1)", borderRadius: 2, transition: "background 0.2s" }} />
                  <div style={{ flex: 1, background: strength.score >= 3 ? strength.color : "rgba(255,255,255,0.1)", borderRadius: 2, transition: "background 0.2s" }} />
                </div>
                {/* Checks */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, fontSize: 11 }}>
                  <span style={{ color: strength.checks.length ? "#4CAF6D" : "var(--hrm-tape)" }}>
                    {strength.checks.length ? "✓" : "○"} 8+ chars
                  </span>
                  <span style={{ color: strength.checks.upper ? "#4CAF6D" : "var(--hrm-tape)" }}>
                    {strength.checks.upper ? "✓" : "○"} Uppercase
                  </span>
                  <span style={{ color: strength.checks.lower ? "#4CAF6D" : "var(--hrm-tape)" }}>
                    {strength.checks.lower ? "✓" : "○"} Lowercase
                  </span>
                  <span style={{ color: strength.checks.number ? "#4CAF6D" : "var(--hrm-tape)" }}>
                    {strength.checks.number ? "✓" : "○"} Number
                  </span>
                  <span style={{ color: strength.checks.special ? "#4CAF6D" : "var(--hrm-tape)" }}>
                    {strength.checks.special ? "✓" : "○"} Symbol
                  </span>
                </div>
              </div>
            )}

            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Confirm new password</label>
              <input
                type="password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={fieldStyle}
                required
              />
            </div>

            {error && (
              <div
                style={{
                  background: "rgba(229,72,77,0.12)",
                  border: "1px solid rgba(229,72,77,0.3)",
                  color: "var(--hrm-paper)",
                  borderRadius: 8,
                  padding: "10px 12px",
                  fontSize: 12.5,
                  marginBottom: 16,
                }}
              >
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || (newPassword && !strength.isAcceptable)}
              style={{
                width: "100%",
                padding: "11px 0",
                background: (newPassword && !strength.isAcceptable) ? "var(--hrm-ink-3)" : "var(--hrm-signal)",
                color: (newPassword && !strength.isAcceptable) ? "var(--hrm-tape)" : "#fff",
                border: "none",
                borderRadius: 8,
                fontWeight: 600,
                fontSize: 13.5,
                cursor: (loading || (newPassword && !strength.isAcceptable)) ? "not-allowed" : "pointer",
                transition: "all 0.15s ease",
              }}
            >
              {loading ? "Updating Password…" : "Update Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
