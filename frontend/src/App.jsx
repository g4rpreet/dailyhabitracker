import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity, BarChart3, Bell, CalendarDays, Camera, Check, ChevronDown, Clock3,
  Dumbbell, Eye, EyeOff, Flame, LayoutDashboard, LogOut, Plus, Search, Settings, ChevronLeft, ChevronRight,
  Sparkles, Sun, Moon, Target, Trophy, Utensils, X, Rocket, Timer, UsersRound,
} from "lucide-react";
import appLogo from "./assets/app-logo.png";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const now = new Date();
const toDateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const todayKey = toDateKey(now);
const monthName = now.toLocaleString("en-US", { month: "long" });
const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
const monthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "habits", label: "Habits", icon: Target },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "achievements", label: "Achievements", icon: Trophy },
];

async function api(path, options = {}) {
  const token = localStorage.getItem("habitracker_token");
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(`Cannot reach the server at ${API_URL}. Start the backend and try again.`);
  }
  if (response.status === 401 && token && !path.startsWith("/api/auth/")) {
    localStorage.removeItem("habitracker_token");
    localStorage.removeItem("habitracker_user");
    window.location.reload();
    throw new Error("Your session has expired. Please sign in again.");
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({ detail: "Request failed" }));
    if (Array.isArray(body.detail)) {
      const message = body.detail.map((item) => item.msg || item.message).filter(Boolean).join(". ");
      throw new Error(message || "Please check the information and try again");
    }
    throw new Error(typeof body.detail === "string" ? body.detail : "Request failed");
  }
  if (response.status === 204) return null;
  return response.json();
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const komorebiFrame = useRef(null);
  const windPointerDown = useRef(false);

  const sendWindPointer = (type, event) => {
    const frame = komorebiFrame.current;
    if (!frame?.contentWindow || !frame.contentDocument) return;
    const rect = frame.getBoundingClientRect();
    const pointerEvent = new frame.contentWindow.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: "mouse",
      clientX: event.clientX - rect.left,
      clientY: event.clientY - rect.top,
      button: 0,
      buttons: type === "pointerup" ? 0 : 1,
    });
    frame.contentDocument.dispatchEvent(pointerEvent);
  };

  const startWind = (event) => {
    if (windPointerDown.current) return;
    windPointerDown.current = true;
    sendWindPointer("pointerdown", event);
  };

  const moveWind = (event) => {
    if (!windPointerDown.current) return;
    sendWindPointer("pointermove", event);
  };

  const stopWind = (event) => {
    if (!windPointerDown.current) return;
    windPointerDown.current = false;
    sendWindPointer("pointerup", event);
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const normalizedEmail = email.trim().toLowerCase();
    if (mode === "register" && name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const data = await api(`/api/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(mode === "register" ? { name: name.trim(), email: normalizedEmail, password } : { email: normalizedEmail, password }),
      });
      localStorage.setItem("habitracker_token", data.access_token);
      localStorage.setItem("habitracker_user", JSON.stringify(data.user));
      onAuth(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section
        className="auth-brand"
        onPointerEnter={startWind}
        onPointerMove={moveWind}
        onPointerLeave={stopWind}
      >
        <div className="auth-komorebi" aria-hidden="true">
          <iframe
            ref={komorebiFrame}
            title=""
            tabIndex={-1}
            src="/komorebi.html"
            onLoad={(event) => {
              try {
                const frameDocument = event.currentTarget.contentDocument;
                if (!frameDocument) return;
                frameDocument.documentElement.dataset.sky = "day";
                frameDocument.querySelectorAll(".page, .colophon, .sit-hint").forEach((element) => {
                  element.style.display = "none";
                });
                frameDocument.body.style.overflow = "hidden";
              } catch {
                // The scene remains visible if the frame document is restricted.
              }
            }}
          />
        </div>
        <div className="auth-brand-top">
          <div className="brand-logo"><img src={appLogo} alt="HABITRACKER logo" /></div>
          <strong>HABITRACKER</strong>
        </div>
        <div className="auth-copy">
          <span>YOUR DAILY ROUTINE</span>
          <h1>Move forward,<br /><em>one habit at a time.</em></h1>
          <p>Build consistency, track progress, and turn small actions into lasting results.</p>
        </div>
      </section>
      <section className="auth-card-wrap">
        <form className="auth-card" onSubmit={submit}>
          <div className="auth-heading">
            <span>{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</span>
            <h2>{mode === "login" ? "Sign in to HABITRACKER" : "Create your account"}</h2>
          </div>
          {mode === "register" && (
            <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Rivera" required minLength={2} /></label>
          )}
          <label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></label>
          <label>Password<div className="password-field"><input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" required minLength={8} /><button type="button" className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
          {error && <div className="auth-error">{error}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}</button>
          <button className="auth-switch" type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); setShowPassword(false); }}>
            {mode === "login" ? "New here? Create an account" : "Already have an account? Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}

function Sidebar({ active, setActive, user, onLogout, onEditProfile }) {
  const initials = user.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const profilePicture = localStorage.getItem(`habitracker_avatar_${user.id}`);
  return (
    <aside className="sidebar">
      <button className="brand" onClick={() => setActive("dashboard")}><span className="brand-mark"><img src={appLogo} alt="" /></span><strong>HABITRACKER</strong></button>
      <nav className="nav-list">
        <span className="nav-caption">OVERVIEW</span>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`nav-item ${active === id ? "active" : ""}`} onClick={() => setActive(id)}>
            <Icon size={18} /><span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <button className={`nav-item ${active === "settings" ? "active" : ""}`} onClick={() => setActive("settings")}><Settings size={18} /><span>Settings & alarms</span></button>
        <div className="profile-mini">
          <button className="avatar profile-avatar-button" onClick={onEditProfile} title="Edit profile">
            {profilePicture ? <img src={profilePicture} alt="" /> : initials}
            <span><Camera size={11} /></span>
          </button>
          <button className="profile-name-button" onClick={onEditProfile} title="Edit profile"><strong>{user.name}</strong><span>{user.email}</span></button>
          <button className="logout-button" onClick={onLogout} title="Sign out"><LogOut size={16} /></button>
        </div>
      </div>
    </aside>
  );
}

function Topbar({ active, setActive, search, setSearch, user, onEditProfile, theme, setTheme }) {
  const initials = (user?.name || "U").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const profilePicture = user?.id ? localStorage.getItem(`habitracker_avatar_${user.id}`) : "";
  return (
    <header className="topbar">
      <button className="mobile-brand" onClick={() => setActive("dashboard")}><span className="brand-mark"><img src={appLogo} alt="HABITRACKER" /></span></button>
      <div className="search-box"><Search size={16} /><input id="habit-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search habits..." /><kbd>⌘ K</kbd></div>
      <div className="top-actions">
        {["dashboard", "calendar", "analytics", "achievements"].map((id) => (
          <button key={id} className={`top-link ${active === id ? "active" : ""}`} onClick={() => setActive(id)}>{id[0].toUpperCase() + id.slice(1)}</button>
        ))}
        <button className="icon-button theme-button" type="button" aria-label={`Switch to ${theme === "day" ? "night" : "day"} mode`} onClick={() => setTheme(theme === "day" ? "night" : "day")}>
          {theme === "day" ? <Moon size={17} /> : <Sun size={17} />}
        </button>
        <button className="icon-button" aria-label="Open reminder settings" onClick={() => setActive("settings")}><Bell size={18} /><i /></button>
        <button className="top-profile-button" onClick={onEditProfile} title="Edit profile">
          {profilePicture ? <img src={profilePicture} alt="" /> : initials}
        </button>
      </div>
    </header>
  );
}

function StatCard({ icon: Icon, label, value, detail, tone }) {
  return (
    <article className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20} /></div><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></article>
  );
}

function MonthMatrix({ habits, logs, onToggle, selectedDay, setSelectedDay }) {
  const dateForDay = (day) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return (
    <article className="panel matrix-panel">
      <div className="panel-heading">
        <div><span className="panel-kicker">MONTHLY HABITS</span><h2>{monthName} {now.getFullYear()}</h2></div>
        <span className="matrix-note">Click a square to check off today or past days</span>
      </div>
      <div className="matrix-scroll">
        <div className="habit-matrix" style={{ "--days": monthDays.length }}>
          <div className="matrix-header">
            <div>Habit</div>
            {monthDays.map((day) => <button key={day} className={day === selectedDay ? "selected" : ""} onClick={() => setSelectedDay(day)}>{day}</button>)}
          </div>
          {habits.length === 0 ? (
            <div className="empty-habits"><Target size={24} /><strong>No habits yet</strong><span>Add your first habit to start building your matrix.</span></div>
          ) : habits.map((habit) => (
            <div className="matrix-row" key={habit.id}>
              <div className="matrix-habit"><i style={{ background: habit.color }} /><strong>{habit.name}</strong></div>
              {monthDays.map((day) => {
                const key = dateForDay(day);
                const complete = logs[`${habit.id}-${key}`]?.completed;
                return <button key={day} aria-label={`${habit.name}, day ${day}`} className={`matrix-cell ${complete ? "done" : ""}`} onClick={() => onToggle(habit.id, key)}>{complete && <Check size={12} strokeWidth={3} />}</button>;
              })}
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

function Dashboard({ habits, logs, setLogs, openAddHabit, openSettings, search, user }) {
  const [selectedDay, setSelectedDay] = useState(now.getDate());
  const visibleHabits = habits.filter((habit) => habit.name.toLowerCase().includes(search.toLowerCase()));
  const completedToday = visibleHabits.filter((habit) => logs[`${habit.id}-${todayKey}`]?.completed).length;
  const percentage = visibleHabits.length ? Math.round((completedToday / visibleHabits.length) * 100) : 0;
  const weeklyCompletion = [6, 5, 4, 3, 2, 1, 0].map((daysAgo) => {
    const cursor = new Date(now);
    cursor.setDate(cursor.getDate() - daysAgo);
    const key = toDateKey(cursor);
    if (!visibleHabits.length) return 0;
    const completed = visibleHabits.filter((habit) => logs[`${habit.id}-${key}`]?.completed).length;
    return Math.round((completed / visibleHabits.length) * 100);
  });
  let streak = 0;
  if (visibleHabits.length) {
    const cursor = new Date(now);
    while (streak < 365) {
      const key = toDateKey(cursor);
      const completedCount = visibleHabits.filter((habit) => logs[`${habit.id}-${key}`]?.completed).length;
      if (completedCount < visibleHabits.length) break;
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  const toggleLog = async (habitId, key) => {
    const previous = logs[`${habitId}-${key}`] || { completed: false, progress: 0 };
    const completed = !previous.completed;
    const habit = habits.find((item) => item.id === habitId);
    setLogs((items) => ({ ...items, [`${habitId}-${key}`]: { completed, progress: completed ? habit?.target || 1 : 0 } }));
    try {
      await api(`/api/habits/${habitId}/log`, { method: "PUT", body: JSON.stringify({ date: key, completed, progress: completed ? habit?.target || 1 : 0 }) });
    } catch (err) {
      setLogs((items) => ({ ...items, [`${habitId}-${key}`]: previous }));
    }
  };

  const dateLabel = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }).toUpperCase();
  const weekRows = weeklyCompletion.map((percentage, index) => {
    const cursor = new Date(now);
    cursor.setDate(cursor.getDate() - 6 + index);
    return {
      percentage,
      label: cursor.toLocaleString("en-US", { weekday: "narrow" }),
    };
  });
  return (
    <>
      <section className="page-heading">
        <div><p className="eyebrow">{dateLabel}</p><h1>Good morning, {user.name.split(" ")[0]}</h1><p>Small steps become remarkable routines.</p></div>
        <button className="primary-button" onClick={openAddHabit}><Plus size={18} /> Add habit</button>
      </section>
      <section className="stats-grid">
        <StatCard icon={Flame} label="Current streak" value={`${streak} days`} detail={streak ? "Consistency is building" : "Start with today's first check-in"} tone="orange" />
        <StatCard icon={Target} label="Completed today" value={`${completedToday}/${visibleHabits.length}`} detail={`${percentage}% of daily goal`} tone="purple" />
        <StatCard icon={Clock3} label="Focus time" value="0 min" detail="Start your first session" tone="blue" />
        <StatCard icon={Trophy} label="Points earned" value={`${completedToday * 40}`} detail="Earn points with check-ins" tone="green" />
      </section>
      <MonthMatrix habits={visibleHabits} logs={logs} onToggle={toggleLog} selectedDay={selectedDay} setSelectedDay={setSelectedDay} />
      <section className="dashboard-lower">
        <article className="panel daily-panel">
          <div className="panel-heading"><div><span className="panel-kicker">TODAY'S GOAL</span><h2>{percentage}% complete</h2></div><button className="text-button" onClick={openSettings}>Alarms <ChevronDown size={14} /></button></div>
          <div className="today-progress"><div className="progress-ring" style={{ "--progress": `${percentage * 3.6}deg` }}><strong>{percentage}%</strong></div><div><strong>{completedToday} of {visibleHabits.length}</strong><span>habits completed</span></div></div>
        </article>
        <article className="panel week-panel">
          <div className="panel-heading"><div><span className="panel-kicker">THIS WEEK</span><h2>Consistency</h2></div><strong className="trend">{percentage}% today</strong></div>
          <div className="week-bars">{weekRows.map((row,i)=><div className="bar-column" key={i}><div className="bar"><div style={{height:`${row.percentage}%`}} /></div><span>{row.label}</span></div>)}</div>
        </article>
      </section>
    </>
  );
}

function ProfileModal({ user, onClose, onSave, onLogout }) {
  const [name, setName] = useState(user.name);
  const [picture, setPicture] = useState(localStorage.getItem(`habitracker_avatar_${user.id}`) || "");
  const [saving, setSaving] = useState(false);

  const selectPicture = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (file.size > 2 * 1024 * 1024) {
      window.alert("Choose an image smaller than 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPicture(String(reader.result));
    reader.readAsDataURL(file);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (name.trim().length < 2) return;
    setSaving(true);
    try {
      await onSave(name.trim(), picture);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const initials = name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="modal profile-modal" onSubmit={submit}>
        <div className="modal-heading">
          <div><span className="panel-kicker">PROFILE</span><h2>{name || "My profile"}</h2></div>
          <button type="button" className="icon-button" onClick={onClose}><X size={18} /></button>
        </div>
        <label className="profile-photo-picker">
          <span className="profile-photo-preview">
            {picture ? <img src={picture} alt="" /> : initials}
            <i><Camera size={16} /></i>
          </span>
          <input type="file" accept="image/*" onChange={selectPicture} />
        </label>
        <label>Name<input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={100} required /></label>
        <div className="modal-actions">
          <button type="button" className="danger-button profile-logout-button" onClick={onLogout}>Sign out</button>
          <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary-button" disabled={saving}>Save</button>
        </div>
      </form>
    </div>
  );
}

function AddHabitModal({ onClose, onAdd, habit = null }) {
  const [name, setName] = useState(habit?.name || "");
  const [category, setCategory] = useState(habit?.category || "Health");
  const [target, setTarget] = useState(habit?.target || 1);
  const [unit, setUnit] = useState(habit?.unit || "times");
  const [color, setColor] = useState(habit?.color || "#263544");
  const [reminderEnabled, setReminderEnabled] = useState(habit?.reminder_enabled || false);
  const [reminderTime, setReminderTime] = useState(habit?.reminder_time || "07:30");
  const [saving, setSaving] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try { await onAdd({ name: name.trim(), category, target: Number(target), unit, color, reminder_enabled: reminderEnabled, reminder_time: reminderEnabled ? reminderTime : null }); }
    finally { setSaving(false); }
  };
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal habit-modal" onSubmit={submit}>
        <div className="modal-heading"><div><span className="panel-kicker">{habit ? "EDIT ROUTINE" : "ROUTINE"}</span><h2>{habit ? "Edit habit" : "Create a habit"}</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={18} /></button></div>
        <label>Habit name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Evening walk" autoFocus required /></label>
        <div className="form-grid"><label>Category<select value={category} onChange={(e) => setCategory(e.target.value)}><option>Health</option><option>Fitness</option><option>Mindfulness</option><option>Learning</option><option>Nutrition</option></select></label><label>Daily target<input type="number" min="1" max="100000" value={target} onChange={(e) => setTarget(e.target.value)} /></label></div>
        <div className="form-grid"><label>Unit<input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="times" /></label><label>Accent<div className="color-options">{["#263544"].map((item)=><button type="button" key={item} aria-label="Dark accent" className={color===item?"selected":""} style={{background:item}} onClick={()=>setColor(item)} />)}</div></label></div>
        <label className="toggle-row"><div><strong>Daily reminder</strong><span>Show a notification at the selected time</span></div><input type="checkbox" checked={reminderEnabled} onChange={(e)=>setReminderEnabled(e.target.checked)} /><i /></label>
        {reminderEnabled && <label>Reminder time<input type="time" value={reminderTime} onChange={(e)=>setReminderTime(e.target.value)} /></label>}
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button" disabled={saving}><Plus size={17} /> {habit ? "Save changes" : "Create habit"}</button></div>
      </form>
    </div>
  );
}

function SettingsView({ habits, onUpdate }) {
  const [alarmsEnabled, setAlarmsEnabled] = useState(() => {
    try { return JSON.parse(localStorage.getItem("habitracker_alarms") || "false"); }
    catch { return false; }
  });
  const [alarmTime, setAlarmTime] = useState(localStorage.getItem("habitracker_alarm_time") || "07:30");
  const [saved, setSaved] = useState(false);
  const [permission, setPermission] = useState(() =>
    "Notification" in window ? Notification.permission : "unsupported"
  );

  const enableNotifications = async () => {
    if (!("Notification" in window)) {
      setPermission("unsupported");
      return;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
  };

  const testReminder = () => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("HABITRACKER reminder", {
        body: "Your daily reminder is ready.",
      });
    } else {
      window.alert("Allow browser notifications first, then send a test reminder.");
    }
  };

  const save = () => {
    localStorage.setItem("habitracker_alarms", JSON.stringify(alarmsEnabled));
    localStorage.setItem("habitracker_alarm_time", alarmTime);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  const updateReminder = async (habit, values) => {
    await onUpdate(habit.id, values);
  };

  return (
    <section>
      <div className="page-heading">
        <div><p className="eyebrow">PREFERENCES</p><h1>Settings & alarms</h1><p>Control notifications and tailor reminders for every routine.</p></div>
      </div>
      <div className="settings-layout">
        <div className="settings-primary">
          <article className="panel settings-card alarm-card">
            <div className="panel-heading">
              <div><span className="panel-kicker">DAILY ALARM</span><h2>Morning reminder</h2></div>
              <label className="switch"><input type="checkbox" checked={alarmsEnabled} onChange={(event) => setAlarmsEnabled(event.target.checked)} /><i /></label>
            </div>
            <div className="settings-content">
              <div className="setting-description">
                <Bell size={18} />
                <div><strong>Reminder schedule</strong><span>Receive a gentle daily prompt in this browser.</span></div>
              </div>
              <label>Reminder time<input type="time" value={alarmTime} onChange={(event) => setAlarmTime(event.target.value)} /></label>
              <div className="settings-actions">
                <button type="button" className="secondary-button" onClick={testReminder}>Test reminder</button>
                <button type="button" className="primary-button" onClick={save}>{saved ? "Saved" : "Save alarm"}</button>
              </div>
            </div>
          </article>

          <article className="panel settings-card notification-card">
            <div className="panel-heading"><div><span className="panel-kicker">BROWSER</span><h2>Notification access</h2></div><span className={`permission-status ${permission}`}>{permission === "granted" ? "Allowed" : permission === "denied" ? "Blocked" : "Needs setup"}</span></div>
            <div className="settings-content">
              <p>Allow browser notifications so HABITRACKER can show reminders while this page is open.</p>
              {permission !== "granted" && (
                <button type="button" className="primary-button" onClick={enableNotifications} disabled={permission === "unsupported"}>
                  {permission === "unsupported" ? "Notifications unavailable" : "Allow notifications"}
                </button>
              )}
            </div>
          </article>
        </div>

        <article className="panel settings-card routines-card">
          <div className="panel-heading"><div><span className="panel-kicker">ROUTINES</span><h2>Habit reminders</h2></div><strong className="routine-count">{habits.filter((habit) => habit.reminder_enabled).length} active</strong></div>
          <div className="settings-habits">
            {habits.length === 0 ? (
              <div className="settings-empty"><Target size={24} /><strong>No habits yet</strong><span>Create a routine to add its reminder.</span></div>
            ) : habits.map((habit) => (
              <div className="settings-habit-row" key={habit.id}>
                <i style={{ background: habit.color }} />
                <div className="settings-habit-name"><strong>{habit.name}</strong><span>{habit.category}</span></div>
                {habit.reminder_enabled && (
                  <input
                    className="reminder-time"
                    type="time"
                    value={habit.reminder_time || "07:30"}
                    aria-label={`${habit.name} reminder time`}
                    onChange={(event) => updateReminder(habit, { reminder_time: event.target.value })}
                  />
                )}
                <label className="mini-switch" aria-label={`Toggle ${habit.name} reminder`}>
                  <input type="checkbox" checked={Boolean(habit.reminder_enabled)} onChange={(event) => updateReminder(habit, {
                    reminder_enabled: event.target.checked,
                    reminder_time: event.target.checked ? (habit.reminder_time || "07:30") : null,
                  })} />
                  <i />
                </label>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

function CalendarView({ habits, logs, setLogs }) {
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const cursor = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const monthTitle = cursor.toLocaleString("en-US", { month: "long", year: "numeric" });
  const monthLength = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const firstWeekday = cursor.getDay();
  const cells = Array.from({ length: 42 }, (_, index) => {
    const day = index - firstWeekday + 1;
    return day > 0 && day <= monthLength ? day : null;
  });

  const toggleLog = async (habit, dateKey) => {
    const previous = logs[`${habit.id}-${dateKey}`] || { completed: false, progress: 0 };
    const completed = !previous.completed;
    const nextLog = { completed, progress: completed ? habit.target || 1 : 0 };
    setLogs((items) => ({ ...items, [`${habit.id}-${dateKey}`]: nextLog }));
    try {
      await api(`/api/habits/${habit.id}/log`, {
        method: "PUT",
        body: JSON.stringify({ date: dateKey, completed, progress: nextLog.progress }),
      });
    } catch {
      setLogs((items) => ({ ...items, [`${habit.id}-${dateKey}`]: previous }));
    }
  };

  const selectedDate = selectedKey ? new Date(`${selectedKey}T12:00:00`) : null;
  const selectedCompleted = habits.filter((habit) => logs[`${habit.id}-${selectedKey}`]?.completed).length;

  const changeMonth = (change) => {
    const nextMonth = new Date(cursor.getFullYear(), cursor.getMonth() + change, 1);
    setMonthOffset(monthOffset + change);
    setSelectedKey(toDateKey(nextMonth));
  };

  return (
    <section>
      <div className="page-heading">
        <div><p className="eyebrow">YOUR CONSISTENCY</p><h1>Calendar</h1><p>Review progress and update habits for any day.</p></div>
      </div>
      <div className="calendar-layout">
        <article className="panel calendar-panel">
          <div className="calendar-toolbar">
            <button type="button" className="icon-button" aria-label="Previous month" onClick={() => changeMonth(-1)}><ChevronLeft size={18} /></button>
            <h2>{monthTitle}</h2>
            <button type="button" className="icon-button" aria-label="Next month" onClick={() => changeMonth(1)}><ChevronRight size={18} /></button>
          </div>
          <div className="calendar-head">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((day) => <span key={day}>{day}</span>)}</div>
          <div className="calendar-grid">
            {cells.map((day, index) => {
              if (!day) return <div className="calendar-cell outside" key={`blank-${index}`} />;
              const dateKey = toDateKey(new Date(cursor.getFullYear(), cursor.getMonth(), day));
              const completed = habits.filter((habit) => logs[`${habit.id}-${dateKey}`]?.completed).length;
              const percentage = habits.length ? Math.round((completed / habits.length) * 100) : 0;
              const isToday = dateKey === todayKey;
              return (
                <button
                  type="button"
                  key={dateKey}
                  className={`calendar-cell ${selectedKey === dateKey ? "selected" : ""} ${percentage === 100 && habits.length ? "complete" : ""}`}
                  onClick={() => setSelectedKey(dateKey)}
                  aria-label={`${dateKey}, ${completed} of ${habits.length} habits complete`}
                >
                  <span className="calendar-day-number">{day}</span>
                  {isToday && <small className="today-label">Today</small>}
                  {habits.length > 0 && (
                    <div className="calendar-day-progress">
                      <div style={{ height: `${percentage}%` }} />
                    </div>
                  )}
                  {habits.length > 0 && <small className="calendar-day-count">{completed}/{habits.length}</small>}
                </button>
              );
            })}
          </div>
        </article>
        <aside className="panel calendar-details">
          <div className="calendar-details-heading">
            <span className="panel-kicker">SELECTED DAY</span>
            <h2>{selectedDate?.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</h2>
            <strong>{selectedCompleted}/{habits.length} habits complete</strong>
          </div>
          <div className="calendar-habit-list">
            {habits.length === 0 ? (
              <div className="calendar-empty"><Target size={24} /><span>Add a habit to use the calendar.</span></div>
            ) : habits.map((habit) => {
              const complete = logs[`${habit.id}-${selectedKey}`]?.completed;
              return (
                <button
                  type="button"
                  key={habit.id}
                  className={`calendar-habit-row ${complete ? "complete" : ""}`}
                  onClick={() => toggleLog(habit, selectedKey)}
                >
                  <i style={{ background: habit.color }} />
                  <span><strong>{habit.name}</strong><small>{habit.category} · {habit.target} {habit.unit}</small></span>
                  <b><Check size={14} /></b>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </section>
  );
}

function HabitsView({ habits, logs, openAddHabit, onEdit, onDelete }) {
  return (
    <section>
      <div className="page-heading">
        <div><p className="eyebrow">YOUR ROUTINES</p><h1>Habits</h1><p>Manage the routines that shape your week.</p></div>
        <button className="primary-button" onClick={openAddHabit}><Plus size={18} /> Add habit</button>
      </div>
      {habits.length === 0 ? (
        <article className="panel habits-empty"><Target size={30} /><h2>Start with one small routine</h2><p>Choose something achievable and repeat it consistently.</p><button className="primary-button" onClick={openAddHabit}><Plus size={17} /> Create your first habit</button></article>
      ) : (
        <div className="habit-card-grid">
          {habits.map((habit) => {
            const completed = logs[`${habit.id}-${todayKey}`]?.completed;
            return (
              <article className="habit-card" key={habit.id}>
                <div className="habit-card-top"><span className="habit-accent" style={{ background: habit.color }} /><button className="icon-button" type="button" aria-label={`Edit ${habit.name}`} onClick={() => onEdit(habit)}><Settings size={16} /></button></div>
                <h2>{habit.name}</h2>
                <p>{habit.category} · {habit.target} {habit.unit} per day</p>
                <div className="habit-status"><span className={completed ? "complete" : ""}><Check size={13} /> {completed ? "Completed today" : "Not completed"}</span><strong>{habit.reminder_enabled ? habit.reminder_time : "No reminder"}</strong></div>
                <div className="habit-card-actions"><button className="secondary-button" type="button" onClick={() => onEdit(habit)}>Edit</button><button className="danger-button" type="button" onClick={() => onDelete(habit)}>Delete</button></div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function AnalyticsView({ habits, logs }) {
  const completedCheckIns = Object.values(logs).filter((log) => log.completed).length;

  const trendData = Array.from({ length: 30 }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (29 - index));
    const dateKey = toDateKey(date);
    const completed = habits.filter((habit) => logs[`${habit.id}-${dateKey}`]?.completed).length;
    const percentage = habits.length ? Math.round((completed / habits.length) * 100) : 0;
    return {
      label: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      completed,
      percentage,
    };
  });

  const categoryData = [...new Set(habits.map((habit) => habit.category))].map((category) => {
    const categoryHabits = habits.filter((habit) => habit.category === category);
    const completed = categoryHabits.reduce(
      (total, habit) => total + Object.entries(logs).filter(([key, log]) =>
        log.completed && key.startsWith(`${habit.id}-`)
      ).length,
      0,
    );
    return { category, completed };
  }).sort((a, b) => b.completed - a.completed);

  const activeDays = trendData.filter((day) => day.completed > 0).length;
  const monthlyRate = trendData.length
    ? Math.round(trendData.reduce((total, day) => total + day.percentage, 0) / trendData.length)
    : 0;

  let streak = 0;
  if (habits.length) {
    const cursor = new Date(now);
    while (streak < 365) {
      const dateKey = toDateKey(cursor);
      const completed = habits.filter((habit) => logs[`${habit.id}-${dateKey}`]?.completed).length;
      if (completed < habits.length) break;
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  return (
    <section>
      <div className="page-heading">
        <div><p className="eyebrow">INSIGHTS</p><h1>Productivity analytics</h1><p>A clear view of your consistency over the last 30 days.</p></div>
      </div>
      <section className="analytics-stats">
        <article className="panel analytics-stat"><span>Total check-ins</span><strong>{completedCheckIns}</strong><small>All recorded completions</small></article>
        <article className="panel analytics-stat"><span>Average completion</span><strong>{monthlyRate}%</strong><small>Across the last 30 days</small></article>
        <article className="panel analytics-stat"><span>Active days</span><strong>{activeDays}</strong><small>Days with at least one check-in</small></article>
        <article className="panel analytics-stat"><span>Current streak</span><strong>{streak} days</strong><small>Complete every habit each day</small></article>
      </section>
      <div className="analytics-grid">
        <article className="panel analytics-chart trend-chart">
          <div className="panel-heading"><div><span className="panel-kicker">30-DAY TREND</span><h2>Daily completion</h2></div><strong className="trend">{monthlyRate}% average</strong></div>
          <div className="recharts-wrap">
            {habits.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 12, right: 12, bottom: 0, left: -18 }}>
                  <CartesianGrid stroke="#e2e5ea" strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="label" stroke="#687080" tick={{ fill: "#687080", fontSize: 10 }} interval={4} />
                  <YAxis stroke="#687080" tick={{ fill: "#687080", fontSize: 10 }} domain={[0, 100]} unit="%" />
                  <Tooltip
                    cursor={{ stroke: "#263544", strokeDasharray: "4 4" }}
                    contentStyle={{ background: "#ffffff", border: "1px solid #e2e5ea", borderRadius: 8, color: "#20242a" }}
                    formatter={(value) => [`${value}%`, "Completion"]}
                  />
                  <Line type="monotone" dataKey="percentage" stroke="#263544" strokeWidth={3} dot={{ r: 2, fill: "#263544" }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="analytics-empty"><Target size={28} /><strong>No analytics yet</strong><span>Create a habit to start tracking progress.</span></div>
            )}
          </div>
        </article>
        <article className="panel analytics-chart category-chart">
          <div className="panel-heading"><div><span className="panel-kicker">BY CATEGORY</span><h2>Check-ins</h2></div></div>
          <div className="recharts-wrap">
            {categoryData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical" margin={{ top: 8, right: 18, bottom: 8, left: 8 }}>
                  <CartesianGrid stroke="#e2e5ea" strokeDasharray="4 4" horizontal={false} />
                  <XAxis type="number" stroke="#687080" tick={{ fill: "#687080", fontSize: 10 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="category" width={82} stroke="#687080" tick={{ fill: "#687080", fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #e2e5ea", borderRadius: 8, color: "#20242a" }} />
                  <Bar dataKey="completed" fill="#263544" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="analytics-empty"><BarChart3 size={28} /><strong>No category data</strong><span>Your habit categories will appear here.</span></div>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}

function AchievementView({ habits, logs }) {
  const completedCheckIns = Object.values(logs).filter((log) => log.completed).length;

  const longestStreak = (() => {
    if (!habits.length) return 0;
    const cursor = new Date(now);
    let longest = 0;
    let current = 0;
    for (let offset = 0; offset < 365; offset += 1) {
      const dateKey = toDateKey(cursor);
      const completedCount = habits.filter(
        (habit) => logs[`${habit.id}-${dateKey}`]?.completed,
      ).length;
      if (habits.length > 0 && completedCount === habits.length) {
        current += 1;
        longest = Math.max(longest, current);
      } else {
        current = 0;
      }
      cursor.setDate(cursor.getDate() - 1);
    }
    return longest;
  })();

  const items = [
    { name: "To The Moon", detail: "Complete 50 habit check-ins", icon: Rocket, progress: Math.min(100, Math.round((completedCheckIns / 50) * 100)), value: `${completedCheckIns}/50` },
    { name: "Routine Rock Star", detail: "Reach a 7-day streak", icon: Trophy, progress: Math.min(100, Math.round((longestStreak / 7) * 100)), value: `${longestStreak}/7 days` },
    { name: "Time Master", detail: "Complete 13 focus cycles", icon: Timer, progress: 0, value: "0/13" },
    { name: "Team Player", detail: "Share 5 milestones", icon: UsersRound, progress: 0, value: "0/5" },
  ];
  return (
    <section>
      <div className="page-heading">
        <div><p className="eyebrow">YOUR COLLECTION</p><h1>Achievements</h1><p>Milestones update automatically from your progress.</p></div>
      </div>
      <div className="achievement-grid">
        {items.map((item) => {
          const Icon = item.icon;
          return (
          <article className={`achievement-card ${item.progress >= 100 ? "unlocked" : ""}`} key={item.name}>
            <div className="achievement-orbit"><Icon size={30} strokeWidth={1.75} /></div>
            <h3>{item.name}</h3>
            <p>{item.detail}</p>
            <div className="progress-track"><div style={{ width: `${item.progress}%` }} /></div>
            <small className="achievement-progress">{item.value} · {item.progress}% complete</small>
          </article>
          );
        })}
      </div>
    </section>
  );
}

export default function App() {
  const [active, setActive] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("habitracker_user")); } catch { return null; } });
  const [habits, setHabits] = useState([]);
  const [logs, setLogs] = useState({});
  const [showAdd, setShowAdd] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("habitracker_theme") || "day");
  const dashboardKomorebiFrame = useRef(null);
  const dashboardWindPointerDown = useRef(false);

  const sendDashboardWindPointer = (type, event) => {
    const frame = dashboardKomorebiFrame.current;
    if (!frame?.contentWindow || !frame.contentDocument) return;
    const rect = frame.getBoundingClientRect();
    const pointerEvent = new frame.contentWindow.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: "mouse",
      clientX: event.clientX - rect.left,
      clientY: event.clientY - rect.top,
      button: 0,
      buttons: type === "pointerup" ? 0 : 1,
    });
    frame.contentDocument.dispatchEvent(pointerEvent);
  };

  const startDashboardWind = (event) => {
    if (dashboardWindPointerDown.current) return;
    dashboardWindPointerDown.current = true;
    sendDashboardWindPointer("pointerdown", event);
  };

  const moveDashboardWind = (event) => {
    if (!dashboardWindPointerDown.current) return;
    sendDashboardWindPointer("pointermove", event);
  };

  const stopDashboardWind = (event) => {
    if (!dashboardWindPointerDown.current) return;
    dashboardWindPointerDown.current = false;
    sendDashboardWindPointer("pointerup", event);
  };

  useEffect(() => {
    localStorage.setItem("habitracker_theme", theme);
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll(".dashboard-komorebi iframe").forEach((frame) => {
      try {
        if (frame.contentDocument) frame.contentDocument.documentElement.dataset.sky = theme;
      } catch {
        // Ignore frame restrictions.
      }
    });
  }, [theme]);


  useEffect(() => {
    const focusSearch = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("habit-search")?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("habitracker_token");
    if (!token || !user) return;
    api("/api/habits").then(setHabits).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!habits.length) return;
    Promise.all(habits.map(async (habit) => ({ habit, logs: await api(`/api/habits/${habit.id}/logs`).catch(() => []) }))).then((results) => {
      setLogs((current) => {
        const next = { ...current };
        results.forEach(({ habit, logs: habitLogs }) => habitLogs.forEach((log) => { next[`${habit.id}-${log.date}`] = { completed: log.completed, progress: log.progress }; }));
        return next;
      });
    });
  }, [habits]);

  useEffect(() => {
    if (!habits.length) return;
    const alarmsEnabled = (() => {
      try { return JSON.parse(localStorage.getItem("habitracker_alarms") || "false"); }
      catch { return false; }
    })();
    if (!alarmsEnabled && !habits.some((habit) => habit.reminder_enabled)) return;
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    const checkReminders = () => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const dateKey = toDateKey(now);
      const dueHabits = habits.filter((habit) =>
        habit.reminder_enabled &&
        habit.reminder_time === hhmm &&
        !logs[`${habit.id}-${dateKey}`]?.completed
      );
      const globalTime = localStorage.getItem("habitracker_alarm_time") || "07:30";
      if (alarmsEnabled && globalTime === hhmm) {
        const deliveredKey = `habitracker_global_alarm_${dateKey}_${hhmm}`;
        if (!localStorage.getItem(deliveredKey)) {
          new Notification("HABITRACKER daily reminder", {
            body: "Time to check in on your habits.",
          });
          localStorage.setItem(deliveredKey, "sent");
        }
      }
      dueHabits.forEach((habit) => {
        const deliveredKey = `habitracker_habit_alarm_${habit.id}_${dateKey}_${hhmm}`;
        if (!localStorage.getItem(deliveredKey)) {
          new Notification(habit.name, {
            body: `Reminder for ${habit.target} ${habit.unit}`,
          });
          localStorage.setItem(deliveredKey, "sent");
        }
      });
    };

    checkReminders();
    const interval = window.setInterval(checkReminders, 30000);
    return () => window.clearInterval(interval);
  }, [habits, logs]);

  const saveProfile = async (name, picture) => {
    const updated = await api("/api/auth/me", { method: "PATCH", body: JSON.stringify({ name }) });
    if (picture) localStorage.setItem(`habitracker_avatar_${user.id}`, picture);
    else localStorage.removeItem(`habitracker_avatar_${user.id}`);
    const nextUser = { ...updated, id: updated.id || user.id };
    localStorage.setItem("habitracker_user", JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const logout = () => { localStorage.removeItem("habitracker_token"); localStorage.removeItem("habitracker_user"); setUser(null); setHabits([]); setLogs({}); };
  const addHabit = async (payload) => {
    if (editingHabit) {
      const habit = await api(`/api/habits/${editingHabit.id}`, { method: "PATCH", body: JSON.stringify(payload) });
      setHabits((items) => items.map((item) => item.id === habit.id ? habit : item));
      setEditingHabit(null);
      setShowAdd(false);
      return;
    }
    const habit = await api("/api/habits", { method: "POST", body: JSON.stringify(payload) });
    setHabits((items) => [...items, habit]);
    setShowAdd(false);
  };

  const editHabit = (habit) => {
    setEditingHabit(habit);
    setShowAdd(true);
  };

  const deleteHabit = async (habit) => {
    if (!window.confirm(`Delete "${habit.name}"? Its check-in history will also be removed.`)) return;
    await api(`/api/habits/${habit.id}`, { method: "DELETE" });
    setHabits((items) => items.filter((item) => item.id !== habit.id));
  };

  const updateHabitReminder = async (habitId, payload) => {
    const habit = await api(`/api/habits/${habitId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    setHabits((items) => items.map((item) => item.id === habit.id ? habit : item));
  };

  const closeHabitModal = () => {
    setShowAdd(false);
    setEditingHabit(null);
  };

  const content = useMemo(() => {
    if (!user) return null;
    if (active === "calendar") return <CalendarView habits={habits} logs={logs} setLogs={setLogs} />;
    if (active === "habits") return <HabitsView habits={habits} logs={logs} openAddHabit={() => { setEditingHabit(null); setShowAdd(true); }} onEdit={editHabit} onDelete={deleteHabit} />;
    if (active === "analytics") return <AnalyticsView habits={habits} logs={logs} />;
    if (active === "achievements") return <AchievementView habits={habits} logs={logs} />;
    if (active === "settings") return <SettingsView habits={habits} onUpdate={updateHabitReminder} />;
    return <Dashboard habits={habits} logs={logs} setLogs={setLogs} openAddHabit={() => setShowAdd(true)} openSettings={() => setActive("settings")} search={search} user={user} />;
  }, [active, habits, logs, search, user]);

  if (!user) return <AuthScreen onAuth={setUser} />;

  return (
    <div
      className="app-shell"
      data-theme={theme}
      onPointerEnter={startDashboardWind}
      onPointerMove={moveDashboardWind}
      onPointerLeave={stopDashboardWind}
    >
      <div className="dashboard-komorebi" aria-hidden="true">
        <iframe
          ref={dashboardKomorebiFrame}
          title=""
          tabIndex={-1}
          src="/komorebi.html"
          onLoad={(event) => {
            try {
              const frameDocument = event.currentTarget.contentDocument;
              if (!frameDocument) return;
              frameDocument.documentElement.dataset.sky = theme;
              frameDocument.querySelectorAll(".page, .colophon, .sit-hint").forEach((element) => {
                element.style.display = "none";
              });
              frameDocument.body.style.overflow = "hidden";
              frameDocument.documentElement.style.background = "transparent";
            } catch {
              // The same-origin scene normally exposes this document.
            }
          }}
        />
      </div>
      <Sidebar active={active} setActive={setActive} user={user} onLogout={logout} onEditProfile={() => setShowProfile(true)} />
      <main className="main-area"><Topbar active={active} setActive={setActive} search={search} setSearch={setSearch} user={user} onEditProfile={() => setShowProfile(true)} theme={theme} setTheme={setTheme} /><div className="content">{content}</div></main>
      <nav className="mobile-nav" aria-label="Primary navigation">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button key={id} className={active === id ? "active" : ""} onClick={() => setActive(id)}><Icon size={19} /><span>{label}</span></button>
        ))}
      </nav>
      {showProfile && <ProfileModal user={user} onClose={() => setShowProfile(false)} onSave={saveProfile} onLogout={() => { setShowProfile(false); logout(); }} />}
      {showAdd && <AddHabitModal onClose={closeHabitModal} onAdd={addHabit} habit={editingHabit} />}
    </div>
  );
}
