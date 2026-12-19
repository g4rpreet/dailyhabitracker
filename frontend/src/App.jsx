import { useEffect, useMemo, useState } from "react";
import {
  Activity, BarChart3, Bell, CalendarDays, Camera, Check, ChevronDown, Clock3,
  Dumbbell, Eye, EyeOff, Flame, LayoutDashboard, LogOut, Plus, Search, Settings,
  Sparkles, Target, Trophy, Utensils, X,
} from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const now = new Date();
const todayKey = now.toISOString().slice(0, 10);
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
      <section className="auth-brand">
        <div className="auth-brand-top">
          <div className="brand-logo"><Check size={23} strokeWidth={3} /></div>
          <strong>HABITRACKER</strong>
        </div>
        <div className="auth-copy">
          <span>YOUR DAILY ROUTINE</span>
          <h1>Move forward,<br /><em>one habit at a time.</em></h1>
          <p>Build consistency, track progress, and turn small actions into lasting results.</p>
        </div>
        <div className="runner-stage" aria-hidden="true">
          <div className="runner-sun" />
          <div className="runner-grid" />
          <svg className="running-man" viewBox="0 0 520 430" role="img">
            <defs>
              <linearGradient id="runnerShirt" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#6d28d9" />
              </linearGradient>
              <linearGradient id="runnerShoe" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#e9d5ff" />
                <stop offset="100%" stopColor="#a78bfa" />
              </linearGradient>
            </defs>
            <ellipse cx="286" cy="376" rx="188" ry="24" fill="#050816" opacity=".78" />
            <ellipse cx="286" cy="370" rx="150" ry="10" fill="#8b5cf6" opacity=".12" />
            <circle cx="334" cy="92" r="43" fill="#b98b74" />
            <path d="M302 89c8-43 57-50 78-18c7 12 7 27 2 40c-12-2-25-11-33-24c-12 9-29 12-47 2z" fill="#171229" />
            <path d="M329 129c41 10 61 45 55 87l-58 23l-43-96c11-18 25-18 46-14z" fill="url(#runnerShirt)" />
            <path d="M337 143c-4 37-10 62-20 91" fill="none" stroke="#c4b5fd" strokeWidth="4" opacity=".35" />
            <path d="M322 148c-38 8-70 29-98 63l-48-18c-10-4-19 4-14 13l11 23c3 7 9 12 16 14l72 22l74-65z" fill="#b98b74" />
            <path d="M229 215l-54-18l-24 23l58 42z" fill="url(#runnerShirt)" />
            <path d="M163 208l-41 22c-10 5-13 17-7 26l8 12l21-12l37-25z" fill="#b98b74" />
            <path d="M379 198c37 13 61 35 81 62l-34 19c-25-22-49-37-78-43z" fill="#b98b74" />
            <path d="M454 256l27 25c8 8 7 20-2 27l-9 7l-24-22l-24-20z" fill="#b98b74" />
            <path d="M325 226c18 41 31 80 34 122l-69 6l-15-86z" fill="#3b2a74" />
            <path d="M290 260l-51 57l-78 34l-28-45l91-76z" fill="#31255d" />
            <path d="M224 324l-58 30l-31 25c-11 9-7 25 7 27l51 5l69-67z" fill="#b98b74" />
            <path d="M359 342l-25 67l-78 8l-2-31l78-9z" fill="#b98b74" />
            <path d="M259 386l-42 6l-32 17c-10 6-8 21 4 23l83 7l23-35z" fill="url(#runnerShoe)" />
            <path d="M333 409l-2 18l82 1c11 0 17-12 10-20l-16-17l-67 2z" fill="url(#runnerShoe)" />
            <path d="M309 150l68 47" stroke="#c4b5fd" strokeWidth="8" strokeLinecap="round" opacity=".22" />
            <path d="M93 302l-35 8M114 332l-47 20M426 290l44 13" stroke="#8b5cf6" strokeWidth="5" strokeLinecap="round" opacity=".45" />
          </svg>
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
      <button className="brand" onClick={() => setActive("dashboard")}><span className="brand-mark"><Check size={17} strokeWidth={3} /></span><strong>HABITRACKER</strong></button>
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

function Topbar({ active, setActive, search, setSearch, user, onEditProfile }) {
  const initials = (user?.name || "U").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const profilePicture = user?.id ? localStorage.getItem(`habitracker_avatar_${user.id}`) : "";
  return (
    <header className="topbar">
      <button className="mobile-brand" onClick={() => setActive("dashboard")}><span className="brand-mark"><Check size={15} /></span></button>
      <div className="search-box"><Search size={16} /><input id="habit-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search habits..." /><kbd>⌘ K</kbd></div>
      <div className="top-actions">
        {["dashboard", "calendar", "analytics"].map((id) => (
          <button key={id} className={`top-link ${active === id ? "active" : ""}`} onClick={() => setActive(id)}>{id[0].toUpperCase() + id.slice(1)}</button>
        ))}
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
    const key = cursor.toISOString().slice(0, 10);
    if (!visibleHabits.length) return 0;
    const completed = visibleHabits.filter((habit) => logs[`${habit.id}-${key}`]?.completed).length;
    return Math.round((completed / visibleHabits.length) * 100);
  });
  let streak = 0;
  if (visibleHabits.length) {
    const cursor = new Date(now);
    while (streak < 365) {
      const key = cursor.toISOString().slice(0, 10);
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
        <div><p className="eyebrow">{dateLabel}</p><h1>Good morning, {user.name.split(" ")[0]} <span>👋</span></h1><p>Small steps become remarkable routines.</p></div>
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
  const [color, setColor] = useState(habit?.color || "#8b5cf6");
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
        <div className="modal-heading"><div><span className="panel-kicker">{habit ? "EDIT ROUTINE" : "NEW ROUTINE"}</span><h2>{habit ? "Edit habit" : "Create a habit"}</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={18} /></button></div>
        <label>Habit name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Evening walk" autoFocus required /></label>
        <div className="form-grid"><label>Category<select value={category} onChange={(e) => setCategory(e.target.value)}><option>Health</option><option>Fitness</option><option>Mindfulness</option><option>Learning</option><option>Nutrition</option></select></label><label>Daily target<input type="number" min="1" max="100000" value={target} onChange={(e) => setTarget(e.target.value)} /></label></div>
        <div className="form-grid"><label>Unit<input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="times" /></label><label>Accent color<div className="color-options">{["#8b5cf6","#22c55e","#38bdf8","#f97316","#ec4899"].map((item)=><button type="button" key={item} aria-label={item} className={color===item?"selected":""} style={{background:item}} onClick={()=>setColor(item)} />)}</div></label></div>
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
  const save = () => {
    localStorage.setItem("habitracker_alarms", JSON.stringify(alarmsEnabled));
    localStorage.setItem("habitracker_alarm_time", alarmTime);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };
  return (
    <section><div className="page-heading"><div><p className="eyebrow">PREFERENCES</p><h1>Settings & alarms</h1></div></div>
      <div className="settings-grid">
        <article className="panel settings-card"><div className="panel-heading"><div><span className="panel-kicker">ALARM</span><h2>Daily reminder</h2></div><label className="switch"><input type="checkbox" checked={alarmsEnabled} onChange={(e)=>setAlarmsEnabled(e.target.checked)} /><i /></label></div><div className="settings-content"><label>Reminder time<input type="time" value={alarmTime} onChange={(e)=>setAlarmTime(e.target.value)} /></label><button className="primary-button" onClick={save}>{saved ? "Saved" : "Save alarm"}</button></div></article>
        <article className="panel settings-card"><div className="panel-heading"><div><span className="panel-kicker">HABITS</span><h2>Manage routines</h2></div></div><div className="settings-habits">{habits.map((habit)=><div key={habit.id}><span>{habit.name}</span><strong>{habit.reminder_enabled ? habit.reminder_time || "Remind" : "No alarm"}</strong></div>)}</div></article>
      </div>
    </section>
  );
}

function CalendarView({ habits, logs }) {
  const firstWeekday = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
  const cells = Array.from({ length: 42 }, (_, i) => {
    const day = i - firstWeekday + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });
  return <section><div className="page-heading"><div><p className="eyebrow">{monthName.toUpperCase()} {now.getFullYear()}</p><h1>Calendar</h1></div></div><article className="panel calendar-panel"><div className="calendar-head">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=><span key={d}>{d}</span>)}</div><div className="calendar-grid">{cells.map((day,i)=><div key={i} className={`calendar-cell ${day===now.getDate()?"selected":""}`}>{day&&<><span>{day}</span>{habits.some(h=>logs[`${h.id}-${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`]?.completed)&&<i className="event-dot purple" />}</>}</div>)}</div></article></section>;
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
  const completed = Object.values(logs).filter((log)=>log.completed).length;
  return <section><div className="page-heading"><div><p className="eyebrow">INSIGHTS</p><h1>Productivity analytics</h1></div></div><article className="panel chart-panel"><div className="panel-heading"><div><span className="panel-kicker">MONTHLY COMPLETION</span><h2>{completed} check-ins</h2></div></div><div className="line-chart"><svg viewBox="0 0 800 220" preserveAspectRatio="none"><defs><linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7c3aed" stopOpacity=".28"/><stop offset="100%" stopColor="#7c3aed" stopOpacity="0"/></linearGradient></defs><path d="M0 170 C70 155 120 155 180 105 C245 50 315 70 380 95 C440 120 500 150 560 125 C620 95 680 55 800 30 L800 220 L0 220 Z" fill="url(#chartFill)" /><path d="M0 170 C70 155 120 155 180 105 C245 50 315 70 380 95 C440 120 500 150 560 125 C620 95 680 55 800 30" fill="none" stroke="#7c3aed" strokeWidth="5" strokeLinecap="round" /></svg></div></article></section>;
}

function AchievementsView() {
  const items = [
    {name:"To The Moon",detail:"Complete 50 habits",icon:"🚀",progress:0},
    {name:"Time Master",detail:"Complete 13 focus cycles",icon:"⏰",progress:0},
    {name:"Routine Rock Star",detail:"Reach a 7-day streak",icon:"🔥",progress:0},
    {name:"Team Player",detail:"Share 5 milestones",icon:"🤝",progress:0},
  ];
  return <section><div className="page-heading"><div><p className="eyebrow">YOUR COLLECTION</p><h1>Achievements</h1><p>Every milestone starts at zero.</p></div></div><div className="achievement-grid">{items.map(item=><article className="achievement-card" key={item.name}><div className="achievement-orbit"><span>{item.icon}</span></div><h3>{item.name}</h3><p>{item.detail}</p><div className="progress-track"><div style={{width:`${item.progress}%`}} /></div><small className="achievement-progress">{item.progress}% complete</small></article>)}</div></section>;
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

  const closeHabitModal = () => {
    setShowAdd(false);
    setEditingHabit(null);
  };

  const content = useMemo(() => {
    if (!user) return null;
    if (active === "calendar") return <CalendarView habits={habits} logs={logs} />;
    if (active === "habits") return <HabitsView habits={habits} logs={logs} openAddHabit={() => { setEditingHabit(null); setShowAdd(true); }} onEdit={editHabit} onDelete={deleteHabit} />;
    if (active === "analytics") return <AnalyticsView habits={habits} logs={logs} />;
    if (active === "achievements") return <AchievementsView />;
    if (active === "settings") return <SettingsView habits={habits} />;
    return <Dashboard habits={habits} logs={logs} setLogs={setLogs} openAddHabit={() => setShowAdd(true)} openSettings={() => setActive("settings")} search={search} user={user} />;
  }, [active, habits, logs, search, user]);

  if (!user) return <AuthScreen onAuth={setUser} />;

  return (
    <div className="app-shell">
      <Sidebar active={active} setActive={setActive} user={user} onLogout={logout} onEditProfile={() => setShowProfile(true)} />
      <main className="main-area"><Topbar active={active} setActive={setActive} search={search} setSearch={setSearch} user={user} onEditProfile={() => setShowProfile(true)} /><div className="content">{content}</div></main>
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
