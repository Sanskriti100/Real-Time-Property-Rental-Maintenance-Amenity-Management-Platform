import React, { useState, useMemo, useEffect } from "react";
import {
  Wrench,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  X,
  User,
  Users,
  Waves,
  Dumbbell,
  Sofa,
  Trees,
  LogOut,
  Lock,
  LayoutDashboard,
  Trash2,
  Eye,
  EyeOff,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Mock data                                                          */
/* ------------------------------------------------------------------ */

const STATUS_FLOW = ["pending", "in-progress", "completed"];
const STATUS_LABEL = {
  pending: "Pending",
  "in-progress": "In Progress",
  completed: "Completed",
};

const PROPERTIES = [
  { id: "P-104", label: "Unit 4B · Aspen Court" },
  { id: "P-212", label: "Unit 12A · Aspen Court" },
  { id: "P-309", label: "Unit 9C · Aspen Court" },
  { id: "P-118", label: "Unit 2A · Birch Hollow" },
];
const PID = Object.fromEntries(PROPERTIES.map((p) => [p.label, p.id]));

const INITIAL_REQUESTS = [
  {
    id: "MR-1042",
    property: "Unit 4B · Aspen Court",
    issue: "Kitchen faucet leaking under the sink",
    status: "in-progress",
    created: "Aug 6",
    resolutionDate: null,
  },
  {
    id: "MR-1041",
    property: "Unit 12A · Aspen Court",
    issue: "AC unit not cooling past 78°F",
    status: "pending",
    created: "Aug 7",
    resolutionDate: null,
  },
  {
    id: "MR-1038",
    property: "Unit 4B · Aspen Court",
    issue: "Hallway light fixture flickering",
    status: "completed",
    created: "Aug 2",
    resolutionDate: "Aug 4",
  },
  {
    id: "MR-1035",
    property: "Unit 9C · Aspen Court",
    issue: "Cabinet hinge broken in bathroom",
    status: "completed",
    created: "Jul 29",
    resolutionDate: "Jul 31",
  },
  {
    id: "MR-1029",
    property: "Unit 2A · Birch Hollow",
    issue: "Window seal letting in draft",
    status: "completed",
    created: "Jul 21",
    resolutionDate: "Jul 23",
  },
];

const AMENITIES = [
  { key: "pool", name: "Rooftop Pool", icon: Waves, checkin: "7:00 AM", checkout: "9:00 PM" },
  { key: "gym", name: "Fitness Studio", icon: Dumbbell, checkin: "5:00 AM", checkout: "11:00 PM" },
  { key: "lounge", name: "Coworking Lounge", icon: Sofa, checkin: "8:00 AM", checkout: "8:00 PM" },
  { key: "deck", name: "Rooftop Deck", icon: Trees, checkin: "9:00 AM", checkout: "10:00 PM" },
];

const DEFAULT_SLOTS = ["9:00–11:00", "11:00–1:00", "1:00–3:00", "3:00–5:00", "5:00–7:00", "7:00–9:00"];

const SEED_BOOKINGS = {
  "pool|2026-08-12|11:00–1:00": "Unit 12A · Aspen Court",
  "pool|2026-08-12|3:00–5:00": "Unit 9C · Aspen Court",
  "gym|2026-08-12|5:00–7:00": "Unit 9C · Aspen Court",
  "gym|2026-08-12|9:00–11:00": "Unit 2A · Birch Hollow",
  "lounge|2026-08-12|1:00–3:00": "Unit 4B · Aspen Court",
  "deck|2026-08-12|7:00–9:00": "Unit 12A · Aspen Court",
};

/* ------------------------------------------------------------------ */
/* Building blueprint hero                                            */
/* ------------------------------------------------------------------ */

function BlueprintHero({ pendingCount }) {
  const floors = [
    { y: 300, label: "01", note: "Lobby · Mail" },
    { y: 246, label: "02", note: "Units 21–28" },
    { y: 192, label: "03", note: "Units 11–18" },
    { y: 138, label: "04", note: "Units 4–9" },
    { y: 84, label: "05", note: "Rooftop Amenities" },
  ];

  return (
    <svg
      viewBox="0 0 860 400"
      className="kp-hero-svg"
      role="img"
      aria-label="Blueprint cross-section of the property showing live maintenance and amenity activity"
    >
      <defs>
        <pattern id="kp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#5FA8D3" strokeOpacity="0.14" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="860" height="400" fill="url(#kp-grid)" />

      <line x1="60" y1="360" x2="800" y2="360" stroke="#5FA8D3" strokeWidth="2" />
      <text x="60" y="378" className="kp-mono-label">GRADE</text>

      <rect x="160" y="80" width="480" height="280" fill="none" stroke="#5FA8D3" strokeWidth="1.5" />

      {floors.map((f) => (
        <g key={f.label}>
          <line x1="160" y1={f.y} x2="640" y2={f.y} stroke="#5FA8D3" strokeOpacity="0.5" strokeWidth="1" />
          <text x="130" y={f.y + 40} textAnchor="end" className="kp-mono-label kp-floor-num">
            {f.label}
          </text>
          <text x="176" y={f.y + 34} className="kp-mono-label">
            {f.note}
          </text>
          {[0, 1, 2, 3, 4, 5].map((w) => (
            <rect key={w} x={200 + w * 70} y={f.y + 16} width="34" height="24" fill="none" stroke="#5FA8D3" strokeOpacity="0.5" />
          ))}
        </g>
      ))}

      <ellipse cx="230" cy="70" rx="30" ry="10" fill="none" stroke="#5FA8D3" strokeWidth="1.5" />
      <text x="230" y="55" textAnchor="middle" className="kp-mono-label">POOL</text>

      <rect x="330" y="58" width="46" height="16" fill="none" stroke="#5FA8D3" strokeWidth="1.5" />
      <text x="353" y="52" textAnchor="middle" className="kp-mono-label">GYM</text>

      <rect x="440" y="58" width="46" height="16" fill="none" stroke="#5FA8D3" strokeWidth="1.5" />
      <text x="463" y="52" textAnchor="middle" className="kp-mono-label">LOUNGE</text>

      <path d="M540 74 L556 58 L572 74 Z" fill="none" stroke="#5FA8D3" strokeWidth="1.5" />
      <text x="556" y="52" textAnchor="middle" className="kp-mono-label">DECK</text>

      <g className="kp-pulse-group">
        <circle cx="285" cy="150" r="6" fill="#E2A63B" />
        <circle cx="285" cy="150" r="6" fill="#E2A63B" className="kp-pulse" />
      </g>
      <g className="kp-pulse-group">
        <circle cx="470" cy="204" r="6" fill="#E2A63B" />
        <circle cx="470" cy="204" r="6" fill="#E2A63B" className="kp-pulse" />
      </g>
      <g className="kp-pulse-group">
        <circle cx="353" cy="66" r="6" fill="#6EA88B" />
        <circle cx="353" cy="66" r="6" fill="#6EA88B" className="kp-pulse" />
      </g>

      <text x="660" y="150" className="kp-mono-label kp-callout">
        {pendingCount} OPEN{"\n"}REQUEST{pendingCount === 1 ? "" : "S"}
      </text>
      <line x1="655" y1="145" x2="480" y2="204" stroke="#E2A63B" strokeWidth="1" strokeDasharray="3 3" />
    </svg>
  );
}

function formatDate(isoDate) {
  if (!isoDate) return "";
  const d = new Date(isoDate + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function Mark() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
      <rect x="4" y="4" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <line x1="4" y1="11" x2="22" y2="11" stroke="currentColor" strokeWidth="1.2" />
      <line x1="4" y1="17" x2="22" y2="17" stroke="currentColor" strokeWidth="1.2" />
      <line x1="13" y1="4" x2="13" y2="22" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Login gate — mock secure authentication                            */
/* ------------------------------------------------------------------ */

function LoginGate({ onLogin, accounts, onSignup }) {
  const [mode, setMode] = useState("signin");
  const [loginRole, setLoginRole] = useState("tenant");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  function isValidEmail(value) {
    return value.includes("@") && value.includes(".") && value.indexOf("@") < value.lastIndexOf(".");
  }

  function switchMode(next) {
    setMode(next);
    setErrors({});
    setFormError("");
    setPassword("");
    setConfirmPassword("");
  }

  function submit(e) {
    if (e && e.preventDefault) e.preventDefault();
    const nextErrors = {};
    setFormError("");

    if (mode === "signup" && !name.trim()) {
      nextErrors.name = "Enter your full name";
    }
    if (!isValidEmail(email)) {
      nextErrors.email = "Enter a valid email with @ and a period, e.g. you@aspencourt.com";
    }
    if (mode === "signup" && password.length < 4) {
      nextErrors.password = "Password should be at least 4 characters";
    }
    if (mode === "signup" && confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords don't match";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const normalizedEmail = email.trim().toLowerCase();

    if (mode === "signup") {
      const exists = accounts.some((a) => a.email === normalizedEmail);
      if (exists) {
        setFormError("An account with this email already exists. Try signing in instead.");
        return;
      }
      onSignup({ name: name.trim(), email: normalizedEmail, password, role: loginRole });
      onLogin(loginRole);
      return;
    }

    // mode === "signin"
    const match = accounts.find((a) => a.email === normalizedEmail && a.password === password);
    if (!match) {
      setFormError("No account found for those details. Sign up first, then sign in.");
      return;
    }
    if (match.role !== loginRole) {
      setFormError(
        `This account is registered as ${match.role === "owner" ? "Owner / Staff" : "Tenant"}. Select that role to sign in.`
      );
      return;
    }
    onLogin(match.role);
  }

  return (
    <div className="kp-login-wrap">
      <div className="kp-login-card">
        <div className="kp-logo kp-login-logo">
          <Mark />
          <div>
            <div className="kp-display kp-logo-text">Keyplan</div>
            <div className="kp-logo-sub">OPERATIONS CONSOLE</div>
          </div>
        </div>

        <div className="kp-login-heading">
          {mode === "signin" ? "Sign in to your console" : "Create your account"}
        </div>

        <div className="kp-field">
          <label className="kp-label">{mode === "signin" ? "I am signing in as" : "I am signing up as"}</label>
          <div className="kp-role-toggle kp-login-role-toggle">
            <button
              type="button"
              className="kp-role-btn"
              data-active={loginRole === "tenant"}
              onClick={() => setLoginRole("tenant")}
            >
              <User size={13} /> Tenant
            </button>
            <button
              type="button"
              className="kp-role-btn"
              data-active={loginRole === "owner"}
              onClick={() => setLoginRole("owner")}
            >
              <Users size={13} /> Owner / Staff
            </button>
          </div>
        </div>

        {mode === "signup" && (
          <div className="kp-field">
            <label className="kp-label">Full name</label>
            <input
              className="kp-input"
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: null }));
              }}
            />
            {errors.name && <div className="kp-field-error">{errors.name}</div>}
          </div>
        )}

        <div className="kp-field">
          <label className="kp-label">Email</label>
          <input
            className="kp-input"
            type="text"
            placeholder="you@aspencourt.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
              if (formError) setFormError("");
            }}
          />
          {errors.email && <div className="kp-field-error">{errors.email}</div>}
        </div>

        <div className="kp-field" style={{ marginBottom: mode === "signup" ? 14 : 10 }}>
          <label className="kp-label">Password</label>
          <div className="kp-password-wrap">
            <input
              className="kp-input"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: null }));
                if (formError) setFormError("");
              }}
            />
            <button
              type="button"
              className="kp-password-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors.password && <div className="kp-field-error">{errors.password}</div>}
        </div>

        {mode === "signup" && (
          <div className="kp-field" style={{ marginBottom: 18 }}>
            <label className="kp-label">Confirm password</label>
            <div className="kp-password-wrap">
              <input
                className="kp-input"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: null }));
                }}
              />
              <button
                type="button"
                className="kp-password-toggle"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                title={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {errors.confirmPassword && <div className="kp-field-error">{errors.confirmPassword}</div>}
          </div>
        )}

        {formError && <div className="kp-form-error">{formError}</div>}

        <button
          type="button"
          className="kp-btn"
          style={{ width: "100%", justifyContent: "center" }}
          onClick={submit}
        >
          <Lock size={13} /> {mode === "signin" ? "Sign in" : "Create account"}
        </button>

        <div className="kp-login-switch">
          {mode === "signin" ? (
            <>
              New here?{" "}
              <button type="button" className="kp-login-switch-link" onClick={() => switchMode("signup")}>
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button type="button" className="kp-login-switch-link" onClick={() => switchMode("signin")}>
                Sign in
              </button>
            </>
          )}
        </div>

        <div className="kp-login-note">
          {accounts.length === 0
            ? "No accounts yet — sign up first to create one."
            : `${accounts.length} account${accounts.length === 1 ? "" : "s"} registered this session.`}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

export default function App() {
  const [authed, setAuthed] = useState(false);
  const [role, setRole] = useState("tenant");
  const [tab, setTab] = useState("overview");
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [bookings, setBookings] = useState(SEED_BOOKINGS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ property: "Unit 4B · Aspen Court", issue: "" });
  const [activeAmenity, setActiveAmenity] = useState(AMENITIES[0].key);
  const [activeDate, setActiveDate] = useState("2026-08-12");
  const [propertyFilter, setPropertyFilter] = useState("all");
  const [now, setNow] = useState(new Date());
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [slots, setSlots] = useState(DEFAULT_SLOTS);
  const [newSlotStart, setNewSlotStart] = useState("");
  const [newSlotEnd, setNewSlotEnd] = useState("");

  // Registered accounts (from sign-up). Intentionally append-only from the UI —
  // there is no sign-out, delete-account, or reset action anywhere that clears
  // this. The only way to remove an entry is editing this state directly in code
  // (or a full page reload, which resets all in-memory state including this one).
  const [accounts, setAccounts] = useState([]);

  function registerAccount(account) {
    setAccounts((prev) => [...prev, account]);
  }

  const myUnit = "Unit 4B · Aspen Court";

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const visibleRequests = useMemo(() => {
    let list = role === "owner" ? requests : requests.filter((r) => r.property === myUnit);
    if (role === "owner" && propertyFilter !== "all") {
      list = list.filter((r) => r.property === propertyFilter);
    }
    return list;
  }, [requests, role, propertyFilter]);

  const kpis = useMemo(() => {
    const total = requests.length;
    const done = requests.filter((r) => r.status === "completed").length;
    return {
      resolutionRate: total ? Math.round((done / total) * 100) : 0,
      openCount: requests.filter((r) => r.status !== "completed").length,
      conflicts: 0,
    };
  }, [requests]);

  const amenityUsage = useMemo(() => {
    return AMENITIES.map((a) => {
      const booked = slots.filter((slot) => bookings[`${a.key}|${activeDate}|${slot}`]).length;
      return { ...a, booked, total: slots.length, pct: slots.length ? Math.round((booked / slots.length) * 100) : 0 };
    });
  }, [bookings, activeDate, slots]);

  function submitRequest(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!form.issue.trim()) return;
    const nextId = "MR-" + (1043 + requests.filter((r) => r.id.startsWith("MR-")).length);
    setRequests((prev) => [
      {
        id: nextId,
        property: form.property,
        issue: form.issue.trim(),
        status: "pending",
        created: "Today",
        resolutionDate: null,
      },
      ...prev,
    ]);
    setForm({ ...form, issue: "" });
    setShowForm(false);
  }

  function advanceStatus(id) {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const idx = STATUS_FLOW.indexOf(r.status);
        const next = STATUS_FLOW[Math.min(idx + 1, STATUS_FLOW.length - 1)];
        const resolutionDate = next === "completed" ? "Today" : r.resolutionDate;
        return { ...r, status: next, resolutionDate };
      })
    );
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    setRequests((prev) => prev.filter((r) => r.id !== deleteTarget));
    setDeleteTarget(null);
  }

  function toggleBooking(amenityKey, date, slot) {
    const key = `${amenityKey}|${date}|${slot}`;
    setBookings((prev) => {
      const next = { ...prev };
      if (next[key]) {
        if (next[key] === myUnit || role === "owner") delete next[key];
      } else {
        next[key] = myUnit;
      }
      return next;
    });
  }

  function addSlot() {
    if (!newSlotStart.trim() || !newSlotEnd.trim()) return;
    const label = `${newSlotStart.trim()}–${newSlotEnd.trim()}`;
    if (slots.includes(label)) return;
    setSlots((prev) => [...prev, label]);
    setNewSlotStart("");
    setNewSlotEnd("");
  }

  function removeSlot(slot) {
    setSlots((prev) => prev.filter((s) => s !== slot));
    setBookings((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((key) => {
        if (key.endsWith(`|${slot}`)) delete next[key];
      });
      return next;
    });
  }

  if (!authed) {
    return (
      <div className="kp-root">
        <GlobalStyles />
        <LoginGate
          accounts={accounts}
          onSignup={registerAccount}
          onLogin={(r) => {
            setRole(r);
            setAuthed(true);
          }}
        />
      </div>
    );
  }

  return (
    <div className="kp-root">
      <GlobalStyles />

      <nav className="kp-nav">
        <div className="kp-logo">
          <Mark />
          <div>
            <div className="kp-display kp-logo-text">Keyplan</div>
            <div className="kp-logo-sub">OPERATIONS CONSOLE</div>
          </div>
        </div>

        <div className="kp-tabs" role="tablist" aria-label="Sections">
          <button className="kp-tab" data-active={tab === "overview"} onClick={() => setTab("overview")}>
            <LayoutDashboard size={14} /> Dashboard
          </button>
          <button className="kp-tab" data-active={tab === "maintenance"} onClick={() => setTab("maintenance")}>
            <Wrench size={14} /> Maintenance
          </button>
          <button className="kp-tab" data-active={tab === "amenities"} onClick={() => setTab("amenities")}>
            <CalendarClock size={14} /> Amenities
          </button>
        </div>

        <div className="kp-role-toggle">
          SIGNED IN AS
          <span className="kp-role-badge">
            {role === "owner" ? <Users size={13} /> : <User size={13} />}
            {role === "owner" ? "Owner" : "Tenant"}
          </span>
          <button className="kp-role-btn" onClick={() => setAuthed(false)} title="Sign out">
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </nav>

      <main className="kp-main">
        {tab === "overview" && (
          <>
            <div className="kp-hero">
              <div className="kp-hero-head">
                <div className="kp-hero-title kp-display">
                  Every unit,{"\n"}
                  request, and{"\n"}
                  amenity — live.
                </div>
                <div className="kp-hero-desc">
                  Aspen Court &amp; Birch Hollow, 4 tracked properties. Maintenance status and
                  amenity availability update in real time so tenants and owners are always looking
                  at the same board.
                </div>
              </div>
              <BlueprintHero pendingCount={kpis.openCount} />
            </div>

            <div className="kp-live-row">
              <span className="kp-live-dot-wrap">
                <span className="kp-live-dot" />
              </span>
              LIVE · SYSTEM SYNCED {now.toLocaleTimeString()} · RESPONSE ≤ 2S
            </div>

            <div className="kp-kpi-row">
              <div className="kp-kpi">
                <div className="kp-kpi-val kp-mono">≤48h</div>
                <div className="kp-kpi-label">Resolution target</div>
              </div>
              <div className="kp-kpi">
                <div className="kp-kpi-val kp-mono" style={{ color: kpis.resolutionRate >= 90 ? "#4C8268" : "#C98A2A" }}>
                  {kpis.resolutionRate}%
                </div>
                <div className="kp-kpi-label">Completion rate · target 90%</div>
              </div>
              <div className="kp-kpi">
                <div className="kp-kpi-val kp-mono">{kpis.conflicts}</div>
                <div className="kp-kpi-label">Booking conflicts</div>
              </div>
              <div className="kp-kpi">
                <div className="kp-kpi-val kp-mono">{kpis.openCount}</div>
                <div className="kp-kpi-label">Open requests</div>
              </div>
              <div className="kp-kpi">
                <div className="kp-kpi-val kp-mono">4.6/5</div>
                <div className="kp-kpi-label">Satisfaction · target 4/5</div>
              </div>
            </div>

            <div className="kp-dash-grid">
              <div>
                <div className="kp-section-head">
                  <div>
                    <div className="kp-eyebrow">Maintenance overview</div>
                    <div className="kp-section-title">Status board</div>
                  </div>
                  <button className="kp-btn kp-btn-ghost" onClick={() => setTab("maintenance")}>
                    Full board
                  </button>
                </div>
                <div className="kp-board kp-board-compact">
                  {STATUS_FLOW.map((status, i) => {
                    const items = visibleRequests.filter((r) => r.status === status).slice(0, 2);
                    return (
                      <div className="kp-col" data-status={status} key={status}>
                        <div className="kp-col-head">
                          <span className="kp-col-num">{i + 1}</span>
                          {STATUS_LABEL[status]}
                        </div>
                        <div className="kp-col-body">
                          {items.length === 0 && <div className="kp-empty">Nothing here</div>}
                          {items.map((r) => (
                            <div className="kp-card" key={r.id}>
                              <div className="kp-card-id">{r.id}</div>
                              <div className="kp-card-issue">{r.issue}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="kp-section-head">
                  <div>
                    <div className="kp-eyebrow">Amenity usage overview · {formatDate(activeDate)}</div>
                    <div className="kp-section-title">Utilization</div>
                  </div>
                  <button className="kp-btn kp-btn-ghost" onClick={() => setTab("amenities")}>
                    Book a slot
                  </button>
                </div>
                <div className="kp-usage-list">
                  {amenityUsage.map((a) => (
                    <div className="kp-usage-row" key={a.key}>
                      <div className="kp-usage-label">
                        <a.icon size={14} /> {a.name}
                      </div>
                      <div className="kp-usage-bar-track">
                        <div className="kp-usage-bar-fill" style={{ width: `${a.pct}%` }} />
                      </div>
                      <div className="kp-usage-count kp-mono">
                        {a.booked}/{a.total}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {tab === "maintenance" && (
          <>
            <div className="kp-section-head">
              <div>
                <div className="kp-eyebrow">{role === "owner" ? "All properties" : myUnit}</div>
                <div className="kp-section-title">Maintenance requests</div>
              </div>
              <div className="kp-maintenance-actions">
                {role === "owner" && (
                  <select
                    className="kp-select"
                    style={{ width: "auto" }}
                    value={propertyFilter}
                    onChange={(e) => setPropertyFilter(e.target.value)}
                  >
                    <option value="all">All properties</option>
                    {PROPERTIES.map((p) => (
                      <option key={p.id} value={p.label}>
                        {p.id} · {p.label}
                      </option>
                    ))}
                  </select>
                )}
                <button className="kp-btn" onClick={() => setShowForm(true)}>
                  <Plus size={14} /> New request
                </button>
              </div>
            </div>

            <div className="kp-board">
              {STATUS_FLOW.map((status, i) => {
                const items = visibleRequests.filter((r) => r.status === status);
                return (
                  <div className="kp-col" data-status={status} key={status}>
                    <div className="kp-col-head">
                      <span className="kp-col-num">{i + 1}</span>
                      {STATUS_LABEL[status]} · {items.length}
                    </div>
                    <div className="kp-col-body">
                      {items.length === 0 && <div className="kp-empty">Nothing here</div>}
                      {items.map((r) => (
                        <div className="kp-card" key={r.id}>
                          <div className="kp-card-top">
                            <div className="kp-card-id">
                              {r.id} · {PID[r.property]} · Filed {r.created}
                            </div>
                            <button
                              type="button"
                              className="kp-delete-btn"
                              onClick={() => setDeleteTarget(r.id)}
                              aria-label={`Delete request ${r.id}`}
                              title="Delete request"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                          <div className="kp-card-issue">{r.issue}</div>
                          <div className="kp-card-meta">
                            <span>
                              {r.property.split(" · ")[0]}
                              {status === "completed" && r.resolutionDate ? ` · Resolved ${r.resolutionDate}` : ""}
                            </span>
                            {role === "owner" && status !== "completed" && (
                              <button className="kp-advance" onClick={() => advanceStatus(r.id)}>
                                MOVE TO {STATUS_LABEL[STATUS_FLOW[i + 1]].toUpperCase()} →
                              </button>
                            )}
                            {status === "completed" && <CheckCircle2 size={14} color="#4C8268" />}
                            {status === "pending" && <Clock size={14} color="#C98A2A" />}
                            {status === "in-progress" && <AlertCircle size={14} color="#5FA8D3" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === "amenities" && (
          <>
            <div className="kp-section-head">
              <div>
                <div className="kp-eyebrow">Book a slot</div>
                <div className="kp-section-title">Amenity availability</div>
              </div>
            </div>

            <div className="kp-amenity-tabs">
              {AMENITIES.map((a) => (
                <button
                  key={a.key}
                  className="kp-amenity-tab"
                  data-active={activeAmenity === a.key}
                  onClick={() => setActiveAmenity(a.key)}
                >
                  <a.icon size={15} /> {a.name}
                </button>
              ))}
            </div>

            {(() => {
              const amenity = AMENITIES.find((a) => a.key === activeAmenity);
              return (
                <>
                  <div className="kp-amenity-info">
                    <span>
                      CHECK-IN {amenity.checkin} · CHECK-OUT {amenity.checkout}
                    </span>
                    <div className="kp-date-picker">
                      <input
                        type="date"
                        className="kp-date-select"
                        value={activeDate}
                        onChange={(e) => setActiveDate(e.target.value)}
                      />
                      <span className="kp-date-readable">{formatDate(activeDate)}</span>
                    </div>
                  </div>

                  {role === "owner" && (
                    <div className="kp-slot-manager">
                      <span className="kp-eyebrow" style={{ marginRight: 4 }}>
                        Add time slot
                      </span>
                      <input
                        className="kp-input kp-slot-time-input"
                        placeholder="9:00"
                        value={newSlotStart}
                        onChange={(e) => setNewSlotStart(e.target.value)}
                      />
                      <span className="kp-slot-manager-dash">–</span>
                      <input
                        className="kp-input kp-slot-time-input"
                        placeholder="11:00"
                        value={newSlotEnd}
                        onChange={(e) => setNewSlotEnd(e.target.value)}
                      />
                      <button type="button" className="kp-btn kp-btn-small" onClick={addSlot}>
                        <Plus size={13} /> Add slot
                      </button>
                    </div>
                  )}

                  <div className="kp-slot-grid">
                    {slots.map((slot) => {
                      const key = `${activeAmenity}|${activeDate}|${slot}`;
                      const bookedBy = bookings[key];
                      const state = !bookedBy ? "open" : role === "tenant" && bookedBy === myUnit ? "mine" : "taken";
                      return (
                        <div key={slot} className="kp-slot" data-state={state}>
                          <div className="kp-slot-top">
                            <span className="kp-slot-time kp-mono">{slot}</span>
                            {role === "owner" && state === "open" && (
                              <button
                                type="button"
                                className="kp-slot-remove"
                                onClick={() => removeSlot(slot)}
                                aria-label={`Remove slot ${slot}`}
                                title="Remove this slot"
                              >
                                <X size={12} />
                              </button>
                            )}
                          </div>
                          <span className="kp-slot-state">
                            {state === "open" && "Available"}
                            {state === "mine" && "Booked by you"}
                            {state === "taken" && `Reserved · ${bookedBy.split(" · ")[0]}`}
                          </span>
                          {state === "open" && (
                            <button
                              type="button"
                              className="kp-slot-action kp-slot-action-book"
                              onClick={() => toggleBooking(activeAmenity, activeDate, slot)}
                            >
                              Book
                            </button>
                          )}
                          {state === "mine" && (
                            <button
                              type="button"
                              className="kp-slot-action kp-slot-action-cancel"
                              onClick={() => toggleBooking(activeAmenity, activeDate, slot)}
                            >
                              Cancel
                            </button>
                          )}
                          {state === "taken" && role === "owner" && (
                            <button
                              type="button"
                              className="kp-slot-action kp-slot-action-cancel"
                              onClick={() => toggleBooking(activeAmenity, activeDate, slot)}
                            >
                              Cancel booking
                            </button>
                          )}
                          {state === "taken" && role !== "owner" && (
                            <button type="button" className="kp-slot-action kp-slot-action-disabled" disabled>
                              Unavailable
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </>
        )}
      </main>

      <footer className="kp-footer">
        <span>KEYPLAN OPS · {PROPERTIES.length} PROPERTIES TRACKED</span>
        <span>SYSTEM RESPONSE ≤ 2S · {kpis.conflicts} CONFLICTS TRACKED · {now.toLocaleTimeString()}</span>
      </footer>

      {showForm && (
        <div className="kp-modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="kp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="kp-modal-head">
              <div className="kp-section-title" style={{ fontSize: 18 }}>
                New request
              </div>
              <button className="kp-close-btn" onClick={() => setShowForm(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div>
              <div className="kp-field">
                <label className="kp-label">Property</label>
                {role === "owner" ? (
                  <select
                    className="kp-select"
                    value={form.property}
                    onChange={(e) => setForm({ ...form, property: e.target.value })}
                  >
                    {PROPERTIES.map((p) => (
                      <option key={p.id} value={p.label}>
                        {p.id} · {p.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input className="kp-input" value={`${PID[form.property]} · ${form.property}`} readOnly />
                )}
              </div>
              <div className="kp-field">
                <label className="kp-label">Describe the issue</label>
                <textarea
                  className="kp-textarea"
                  placeholder="What's going on, and where?"
                  value={form.issue}
                  onChange={(e) => setForm({ ...form, issue: e.target.value })}
                  autoFocus
                />
              </div>
              <button
                type="button"
                className="kp-btn"
                style={{ width: "100%", justifyContent: "center" }}
                onClick={submitRequest}
              >
                Submit request
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="kp-modal-backdrop" onClick={() => setDeleteTarget(null)}>
          <div className="kp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="kp-modal-head">
              <div className="kp-section-title" style={{ fontSize: 18 }}>
                Delete request?
              </div>
              <button className="kp-close-btn" onClick={() => setDeleteTarget(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <p className="kp-confirm-text">
              This permanently removes <span className="kp-mono">{deleteTarget}</span> from the board. This
              can't be undone.
            </p>
            <div className="kp-confirm-actions">
              <button type="button" className="kp-btn kp-btn-ghost" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button type="button" className="kp-btn kp-btn-danger" onClick={confirmDelete}>
                Delete request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;800&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

      .kp-root {
        --ink: #14283D;
        --ink-2: #1E3A56;
        --paper: #EDF2EF;
        --paper-2: #FFFFFF;
        --line: #5FA8D3;
        --line-soft: rgba(95,168,211,0.25);
        --amber: #C98A2A;
        --amber-bg: #FBF0DD;
        --sage: #4C8268;
        --sage-bg: #E4F0EA;
        --coral: #C24E3C;
        --text-muted: #5C7488;
        font-family: 'IBM Plex Sans', system-ui, sans-serif;
        background: var(--paper);
        color: var(--ink);
        min-height: 100vh;
        width: 100%;
      }
      .kp-root * { box-sizing: border-box; }
      .kp-mono { font-family: 'IBM Plex Mono', monospace; }
      .kp-display {
        font-family: 'Big Shoulders Display', sans-serif;
        font-weight: 800;
        letter-spacing: 0.01em;
        text-transform: uppercase;
      }
      .kp-mono-label {
        font-family: 'IBM Plex Mono', monospace;
        font-size: 9px;
        fill: #5FA8D3;
        letter-spacing: 0.06em;
      }
      .kp-floor-num { fill: #E2A63B; font-size: 11px; font-weight: 600; }
      .kp-callout { fill: #C98A2A; font-size: 10px; }

      .kp-login-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; background: var(--ink); }
      .kp-login-card { background: var(--paper-2); border-radius: 10px; padding: 36px 32px; max-width: 360px; width: 100%; box-shadow: 0 20px 50px rgba(0,0,0,0.25); }
      .kp-login-logo { justify-content: center; margin-bottom: 28px; }
      .kp-login-heading { font-family: 'Big Shoulders Display'; font-weight: 700; font-size: 19px; text-align: center; color: var(--ink); margin-bottom: 26px; text-transform: none; letter-spacing: 0; }
      .kp-login-role-toggle { display: grid; grid-template-columns: 1fr 1fr; }
      .kp-login-note { font-size: 11px; color: var(--text-muted); margin-top: 16px; line-height: 1.5; font-family: 'IBM Plex Mono'; text-align: center; }
      .kp-password-wrap { position: relative; display: flex; align-items: center; }
      .kp-password-wrap .kp-input { padding-right: 38px; }
      .kp-password-toggle { position: absolute; right: 8px; border: none; background: transparent; color: var(--text-muted); cursor: pointer; padding: 4px; display: flex; }
      .kp-password-toggle:hover { color: var(--ink); }
      .kp-password-toggle:focus-visible { outline: 2px solid var(--amber); outline-offset: 1px; }
      .kp-field-error { font-size: 11px; color: var(--coral); margin-top: 6px; font-family: 'IBM Plex Sans'; }
      .kp-form-error { font-size: 12px; color: var(--coral); background: #FBEAE7; border: 1px solid var(--coral); padding: 8px 10px; margin-bottom: 14px; font-family: 'IBM Plex Sans'; }
      .kp-login-switch { font-size: 12px; color: var(--text-muted); text-align: center; margin-top: 16px; font-family: 'IBM Plex Sans'; }
      .kp-login-switch-link { border: none; background: transparent; color: var(--line); font-weight: 600; cursor: pointer; padding: 0; font-size: 12px; text-decoration: underline; }
      .kp-login-switch-link:hover { color: var(--ink); }
      .kp-login-card .kp-input,
      .kp-login-card .kp-role-btn,
      .kp-login-card .kp-btn { border-radius: 6px; }

      .kp-nav {
        display: flex; align-items: center; justify-content: space-between;
        padding: 18px 28px; border-bottom: 1px solid var(--line-soft);
        background: var(--paper-2);
        position: sticky; top: 0; z-index: 10;
        flex-wrap: wrap; gap: 12px;
      }
      .kp-logo { display: flex; align-items: center; gap: 10px; color: var(--ink); }
      .kp-logo-text { font-size: 20px; letter-spacing: 0.04em; }
      .kp-logo-sub { font-size: 10px; color: var(--text-muted); font-family: 'IBM Plex Mono', monospace; letter-spacing: 0.08em; margin-top: -2px; }

      .kp-tabs { display: flex; gap: 4px; background: var(--paper); border: 1px solid var(--line-soft); padding: 3px; }
      .kp-tab {
        border: none; background: transparent; padding: 8px 16px; font-family: 'IBM Plex Sans', sans-serif;
        font-size: 13px; font-weight: 500; color: var(--text-muted); cursor: pointer; display: flex; align-items: center; gap: 6px;
      }
      .kp-tab[data-active="true"] { background: var(--ink); color: var(--paper); }
      .kp-tab:focus-visible { outline: 2px solid var(--amber); outline-offset: 1px; }

      .kp-role-toggle { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-muted); font-family: 'IBM Plex Mono', monospace; }
      .kp-role-badge { display: flex; align-items: center; gap: 6px; background: var(--ink); color: var(--paper); padding: 6px 12px; font-size: 12px; }
      .kp-role-btn { border: 1px solid var(--line-soft); background: var(--paper-2); padding: 6px 12px; font-size: 12px; cursor: pointer; display: flex; align-items: center; gap: 6px; color: var(--ink); }
      .kp-role-btn[data-active="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
      .kp-role-btn:focus-visible { outline: 2px solid var(--amber); outline-offset: 1px; }

      .kp-main { max-width: 1080px; margin: 0 auto; padding: 32px 28px 80px; }

      .kp-hero { background: var(--ink); border: 1px solid var(--ink); padding: 24px 20px 8px; margin-bottom: 20px; }
      .kp-hero-head { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 16px; margin-bottom: 8px; padding: 0 8px; }
      .kp-hero-title { color: var(--paper); font-size: clamp(28px, 4vw, 42px); line-height: 1.02; max-width: 480px; }
      .kp-hero-desc { color: #9FB6C7; font-size: 13px; max-width: 320px; line-height: 1.5; font-family: 'IBM Plex Sans'; }
      .kp-hero-svg { width: 100%; height: auto; display: block; }

      .kp-live-row { display: flex; align-items: center; gap: 8px; font-family: 'IBM Plex Mono'; font-size: 11px; color: var(--sage); letter-spacing: 0.04em; margin-bottom: 20px; }
      .kp-live-dot-wrap { position: relative; width: 8px; height: 8px; display: inline-flex; }
      .kp-live-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--sage); display: block; animation: kp-live-pulse 2s ease-out infinite; }
      @keyframes kp-live-pulse {
        0% { box-shadow: 0 0 0 0 rgba(76,130,104,0.5); }
        100% { box-shadow: 0 0 0 7px rgba(76,130,104,0); }
      }

      .kp-kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1px; background: var(--line-soft); border: 1px solid var(--line-soft); margin-bottom: 32px; }
      .kp-kpi { background: var(--paper-2); padding: 16px 18px; }
      .kp-kpi-val { font-family: 'Big Shoulders Display'; font-weight: 800; font-size: 30px; color: var(--ink); line-height: 1; }
      .kp-kpi-label { font-family: 'IBM Plex Mono'; font-size: 10px; color: var(--text-muted); letter-spacing: 0.05em; margin-top: 6px; text-transform: uppercase; }

      .kp-dash-grid { display: grid; grid-template-columns: 1.3fr 1fr; gap: 32px; margin-bottom: 8px; }
      @media (max-width: 860px) { .kp-dash-grid { grid-template-columns: 1fr; } }

      .kp-section-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 14px; flex-wrap: wrap; gap: 10px; }
      .kp-maintenance-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
      .kp-section-title { font-family: 'Big Shoulders Display'; font-weight: 700; font-size: 22px; letter-spacing: 0.02em; text-transform: uppercase; }
      .kp-eyebrow { font-family: 'IBM Plex Mono'; font-size: 10px; color: var(--text-muted); letter-spacing: 0.08em; text-transform: uppercase; }

      .kp-btn { font-family: 'IBM Plex Sans'; font-weight: 500; font-size: 13px; border: 1px solid var(--ink); background: var(--ink); color: var(--paper); padding: 9px 16px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
      .kp-btn:hover { background: var(--ink-2); }
      .kp-btn:focus-visible { outline: 2px solid var(--amber); outline-offset: 2px; }
      .kp-btn-ghost { background: transparent; color: var(--ink); }
      .kp-btn-danger { background: var(--coral); border-color: var(--coral); }
      .kp-btn-danger:hover { opacity: 0.9; }
      .kp-confirm-text { font-size: 13px; line-height: 1.5; color: var(--ink); margin-bottom: 20px; }
      .kp-confirm-actions { display: flex; justify-content: flex-end; gap: 10px; }

      .kp-board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 40px; }
      .kp-board-compact { margin-bottom: 0; }
      @media (max-width: 800px) { .kp-board { grid-template-columns: 1fr; } }
      .kp-col { background: var(--paper-2); border: 1px solid var(--line-soft); min-height: 120px; }
      .kp-col-head { display: flex; align-items: center; gap: 8px; padding: 12px 14px; border-bottom: 1px solid var(--line-soft); font-family: 'IBM Plex Mono'; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; }
      .kp-col-num { width: 18px; height: 18px; border: 1px solid currentColor; display: flex; align-items: center; justify-content: center; font-size: 10px; border-radius: 50%; flex-shrink: 0; }
      .kp-col[data-status="pending"] .kp-col-head { color: var(--amber); }
      .kp-col[data-status="in-progress"] .kp-col-head { color: var(--line); }
      .kp-col[data-status="completed"] .kp-col-head { color: var(--sage); }
      .kp-col-body { padding: 10px; display: flex; flex-direction: column; gap: 8px; }
      .kp-card { border: 1px solid var(--line-soft); padding: 10px 12px; background: var(--paper); }
      .kp-card-id { font-family: 'IBM Plex Mono'; font-size: 10px; color: var(--text-muted); margin-bottom: 4px; }
      .kp-card-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
      .kp-card-top .kp-card-id { margin-bottom: 0; }
      .kp-delete-btn { border: none; background: transparent; color: var(--text-muted); cursor: pointer; padding: 2px; flex-shrink: 0; display: flex; }
      .kp-delete-btn:hover { color: var(--coral); }
      .kp-delete-btn:focus-visible { outline: 2px solid var(--amber); outline-offset: 2px; }
      .kp-card-issue { font-size: 13px; line-height: 1.4; margin-bottom: 6px; }
      .kp-card-meta { display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: var(--text-muted); gap: 8px; flex-wrap: wrap; }
      .kp-advance { border: none; background: var(--ink); color: var(--paper); font-size: 10px; padding: 4px 8px; cursor: pointer; font-family: 'IBM Plex Mono'; }
      .kp-advance:focus-visible { outline: 2px solid var(--amber); outline-offset: 2px; }
      .kp-empty { padding: 20px 12px; font-size: 12px; color: var(--text-muted); font-family: 'IBM Plex Mono'; }

      .kp-usage-list { display: flex; flex-direction: column; gap: 12px; background: var(--paper-2); border: 1px solid var(--line-soft); padding: 16px; }
      .kp-usage-row { display: grid; grid-template-columns: 130px 1fr 40px; align-items: center; gap: 10px; }
      .kp-usage-label { display: flex; align-items: center; gap: 6px; font-size: 12px; }
      .kp-usage-bar-track { height: 8px; background: var(--paper); border: 1px solid var(--line-soft); }
      .kp-usage-bar-fill { height: 100%; background: var(--line); }
      .kp-usage-count { font-size: 11px; color: var(--text-muted); text-align: right; }

      .kp-amenity-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 18px; }
      .kp-amenity-tab { display: flex; align-items: center; gap: 7px; border: 1px solid var(--line-soft); background: var(--paper-2); padding: 8px 14px; font-size: 13px; cursor: pointer; color: var(--ink); }
      .kp-amenity-tab[data-active="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
      .kp-amenity-tab:focus-visible { outline: 2px solid var(--amber); outline-offset: 2px; }

      .kp-amenity-info { display: flex; justify-content: space-between; align-items: center; font-family: 'IBM Plex Mono'; font-size: 11px; color: var(--text-muted); margin-bottom: 14px; flex-wrap: wrap; gap: 8px; }
      .kp-date-select { border: 1px solid var(--line-soft); background: var(--paper-2); padding: 6px 10px; font-family: 'IBM Plex Mono'; font-size: 12px; color: var(--ink); }
      .kp-date-picker { display: flex; align-items: center; gap: 8px; }
      .kp-date-readable { font-family: 'IBM Plex Mono'; font-size: 11px; color: var(--text-muted); }

      .kp-slot-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 10px; margin-bottom: 44px; }
      .kp-slot { border: 1px solid var(--line-soft); background: var(--paper-2); padding: 14px 12px; text-align: left; font-family: 'IBM Plex Sans'; display: flex; flex-direction: column; gap: 10px; }
      .kp-slot-manager { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 18px; background: var(--paper-2); border: 1px solid var(--line-soft); padding: 10px 12px; }
      .kp-slot-time-input { width: 72px; padding: 6px 8px; font-size: 12px; margin: 0; }
      .kp-slot-manager-dash { color: var(--text-muted); }
      .kp-btn-small { padding: 6px 12px; font-size: 12px; }
      .kp-slot-top { display: flex; justify-content: space-between; align-items: flex-start; }
      .kp-slot-remove { border: none; background: transparent; color: var(--text-muted); cursor: pointer; padding: 0; display: flex; }
      .kp-slot-remove:hover { color: var(--coral); }
      .kp-slot-time { font-family: 'IBM Plex Mono'; font-size: 12px; font-weight: 500; display: block; }
      .kp-slot-state { font-size: 11px; }
      .kp-slot[data-state="open"] .kp-slot-state { color: var(--sage); }
      .kp-slot[data-state="mine"] { background: var(--sage-bg); border-color: var(--sage); }
      .kp-slot[data-state="mine"] .kp-slot-state { color: var(--sage); }
      .kp-slot[data-state="taken"] { background: var(--amber-bg); border-color: var(--amber); opacity: 0.9; }
      .kp-slot[data-state="taken"] .kp-slot-state { color: var(--amber); }

      .kp-slot-action { border: none; padding: 7px 10px; font-family: 'IBM Plex Sans'; font-size: 12px; font-weight: 600; cursor: pointer; align-self: flex-start; }
      .kp-slot-action-book { background: var(--ink); color: var(--paper); }
      .kp-slot-action-book:hover { background: var(--ink-2); }
      .kp-slot-action-cancel { background: var(--coral); color: var(--paper); }
      .kp-slot-action-cancel:hover { opacity: 0.9; }
      .kp-slot-action-disabled { background: transparent; border: 1px solid var(--amber); color: var(--amber); cursor: not-allowed; }
      .kp-slot-action:focus-visible { outline: 2px solid var(--amber); outline-offset: 2px; }

      .kp-modal-backdrop { position: fixed; inset: 0; background: rgba(20,40,61,0.55); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 50; }
      .kp-modal { background: var(--paper-2); border: 1px solid var(--ink); max-width: 420px; width: 100%; padding: 24px; }
      .kp-modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
      .kp-field { margin-bottom: 14px; }
      .kp-label { display: block; font-family: 'IBM Plex Mono'; font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); margin-bottom: 6px; }
      .kp-input, .kp-textarea, .kp-select { width: 100%; border: 1px solid var(--line-soft); background: var(--paper); padding: 9px 10px; font-family: 'IBM Plex Sans'; font-size: 13px; color: var(--ink); }
      .kp-textarea { min-height: 80px; resize: vertical; }
      .kp-input:focus-visible, .kp-textarea:focus-visible, .kp-select:focus-visible { outline: 2px solid var(--amber); outline-offset: 1px; }
      .kp-close-btn { border: none; background: transparent; cursor: pointer; color: var(--ink); }

      .kp-pulse { transform-origin: center; animation: kp-pulse 2.4s ease-out infinite; }
      @keyframes kp-pulse {
        0% { r: 6; opacity: 0.7; }
        100% { r: 16; opacity: 0; }
      }
      @media (prefers-reduced-motion: reduce) {
        .kp-pulse, .kp-live-dot { animation: none; }
      }

      .kp-footer { border-top: 1px solid var(--line-soft); padding: 20px 28px; font-family: 'IBM Plex Mono'; font-size: 10px; color: var(--text-muted); display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; max-width: 1080px; margin: 0 auto; }
    `}</style>
  );
}
