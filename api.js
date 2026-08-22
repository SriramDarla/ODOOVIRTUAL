// Thin fetch wrapper around the FastAPI backend.
const BASE_URL = "http://localhost:8000";

function getToken() {
  return localStorage.getItem("hrm_token");
}

const sessionListeners = new Set();

function notifySession() {
  const loggedIn = !!getToken();
  const user = getSession();
  sessionListeners.forEach((fn) => {
    try { fn({ loggedIn, user }); } catch { /* ignore */ }
  });
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("hrm:session", { detail: { loggedIn, user } }));
  }
}

function setSession(user) {
  if (!user) return;
  if (user.access_token) {
    localStorage.setItem("hrm_token", user.access_token);
    const fresh = {
      id: user.user_id || user.id,
      login_id: user.login_id,
      role: user.role,
      name: user.name,
      avatar_url: user.avatar_url || null,
    };
    localStorage.setItem("hrm_user", JSON.stringify(fresh));
    notifySession();
    return;
  }
  const existing = getSession() || {};
  const updated = {
    id: user.id || user.user_id || existing.id,
    login_id: user.login_id || existing.login_id,
    role: user.role || existing.role,
    name: user.name || existing.name,
    avatar_url: user.avatar_url !== undefined ? user.avatar_url : (existing.avatar_url || null),
  };
  localStorage.setItem("hrm_user", JSON.stringify(updated));
  notifySession();
}

function getSession() {
  const raw = localStorage.getItem("hrm_user");
  return raw ? JSON.parse(raw) : null;
}

function clearSession() {
  localStorage.removeItem("hrm_token");
  localStorage.removeItem("hrm_user");
  notifySession();
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    } else {
      clearSession();
      throw new Error("Not authenticated. Please sign in.");
    }
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    // no body
  }

  if (!res.ok) {
    if (res.status === 401 && auth) {
      clearSession();
    }
    const message = data?.detail || `Request failed (${res.status})`;
    throw new Error(typeof message === "string" ? message : JSON.stringify(message));
  }

  return data;
}

const api = {
  // ---- session helpers ----
  getSession,
  setSession,
  clearSession,
  isLoggedIn: () => !!getToken(),
  onSessionChange(fn) {
    sessionListeners.add(fn);
    return () => sessionListeners.delete(fn);
  },
  logout() {
    clearSession();
  },

  // ---- auth ----
  async signup({ companyName, firstName, lastName, email, phone, password, confirmPassword }) {
    const data = await request("/auth/signup", {
      auth: false,
      method: "POST",
      body: {
        company_name: companyName,
        admin_first_name: firstName,
        admin_last_name: lastName,
        email,
        phone,
        password,
        confirm_password: confirmPassword,
      },
    });
    setSession(data);
    return data;
  },

  async login(loginId, password) {
    clearSession();
    const data = await request("/auth/login", {
      auth: false,
      method: "POST",
      body: { login_id: loginId, password },
    });
    setSession(data);
    return data;
  },

  logout() {
    clearSession();
  },

  me: () => request("/auth/me"),

  changePassword: (oldPassword, newPassword) =>
    request("/auth/change-password", {
      method: "POST",
      body: { old_password: oldPassword, new_password: newPassword },
    }),

  // ---- employees ----
  getEmployees: () => request("/employees"),

  getEmployee: (id) => request(`/employees/${id}`),

  createEmployee: (payload) => request("/employees", { method: "POST", body: payload }),

  updatePersonalInfo: (id, payload) =>
    request(`/employees/${id}/personal-info`, { method: "PUT", body: payload }),

  updatePrivateInfo: (id, payload) =>
    request(`/employees/${id}/private-info`, { method: "PUT", body: payload }),

  updateSalary: (id, monthlyWage) =>
    request(`/employees/${id}/salary`, { method: "PUT", body: { monthly_wage: monthlyWage } }),

  // ---- attendance ----
  checkIn: () => request("/attendance/check-in", { method: "POST" }),
  checkOut: () => request("/attendance/check-out", { method: "POST" }),
  todayStatus: () => request("/attendance/today-status"),
  myAttendance: () => request("/attendance/me"),
  userAttendance: (userId) => request(`/attendance/user/${userId}`),
  attendanceForDate: (dateStr) => request(`/attendance?date=${dateStr}`),

  // ---- time off ----
  timeOffTypes: () => request("/timeoff/types"),
  getAllocations: () => request("/timeoff/allocations"),
  getTimeOffRequests: () => request("/timeoff/requests"),
  createTimeOffRequest: (payload) => request("/timeoff/requests", { method: "POST", body: payload }),
  decideTimeOffRequest: (id, status) =>
    request(`/timeoff/requests/${id}/decision`, { method: "PUT", body: { status } }),
};

export default api;
