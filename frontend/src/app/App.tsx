import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Database,
  Gauge,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Network,
  Play,
  Router,
  Search,
  Server,
  Shield,
  Square,
  Terminal,
  Unlock,
  Upload,
  UserCheck,
  UserPlus,
  X,
  Zap,
} from "lucide-react";

import {
  apiRoutes,
  databaseTables,
  evidenceItems,
  readiness,
  roleNav,
  serviceModules,
  validationSeed,
  weekSections,
  weeks,
} from "../data/nreCatalog";
import { getWeekWorkspace } from "../api/nre";
import type { CheckStatus, LabStatus, Role, ValidationCheck } from "../types/nre";

const panelTransition = { duration: 0.22, ease: [0.22, 1, 0.36, 1] };
const routeTransition = { duration: 0.28, ease: [0.22, 1, 0.36, 1] };

interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  track: string;
  unlockAll: boolean;
  nreAccessStatus?: string;
}

interface WeekSectionApi {
  id: number;
  type: string;
  title: string;
  description: string;
  status: string;
  isLocked: boolean;
  progress: number;
  estimatedDuration: string;
  readinessCategories: string[];
  cta: { label: string; enabled: boolean; target: string };
  lockReason: string | null;
  required: boolean;
  preview: string[];
}

interface MentorDecision {
  state: string;
  score: number;
  summary: string;
  feedback: {
    whatWentWell: string;
    whatIsMissing: string;
    requiredCorrection: string;
    readinessImpact: string;
  };
}

interface RecentActivityItem {
  label: string;
  detail: string;
  time: string;
}

interface WeekWorkspaceApi {
  week: {
    id: number;
    weekNumber: number;
    title: string;
    difficulty: string;
    estimatedTime: string;
    status: string;
    progress: number;
    mentorApprovalRequired: boolean;
    unlockRequirement?: string;
  };
  nextAction: {
    label: string;
    target: string;
  };
  sections: WeekSectionApi[];
  mentorDecision: MentorDecision;
  recentActivity: RecentActivityItem[];
}

interface SignupPayload {
  fullName: string;
  email: string;
  phone: string | null;
  password: string;
  preferredTrack: string;
  skillLevel: string;
  learningMode: string;
  programDuration: string;
  currentExperience: string;
  hasUsedPacketTracer: boolean;
  hasUsedEveNg: boolean;
  hasUsedGns3: boolean;
  hasConfiguredVlans: boolean;
  hasConfiguredRouting: boolean;
  goalStatement: string;
}

// users are persisted by a small API under /api/users

function normalizePath(pathname: string) {
  if (pathname === "/" || pathname === "/login") return "/login";
  if (pathname === "/signup") return "/signup";
  return pathname;
}

function roleFromPath(path: string): Role {
  if (path.includes("/nre/mentor")) return "mentor";
  if (path.includes("/nre/admin")) return "admin";
  return "trainee";
}

function statusTone(status: string) {
  if (["passed", "completed", "running", "accepted", "Unlocked"].includes(status)) return "bg-green-50 text-green-700 border-green-200";
  if (["failed", "validation_failed", "needs_correction"].includes(status)) return "bg-red-50 text-red-700 border-red-200";
  if (["warning", "under_review", "launching", "submitted"].includes(status)) return "bg-amber-50 text-amber-700 border-amber-200";
  if (["Locked", "locked", "not_started"].includes(status)) return "bg-slate-100 text-slate-500 border-slate-200";
  return "bg-sky-50 text-sky-700 border-sky-200";
}

function StatusBadge({ status, label }: { status: string; label?: string }) {
  const live = ["running", "launching", "submitted"].includes(status);
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold uppercase tracking-wide ${statusTone(status)}`}>
      <span className={`h-1.5 w-1.5 rounded-full bg-current ${live ? "animate-pulse" : ""}`} />
      {label || status.replaceAll("_", " ")}
    </span>
  );
}

function ProgressBar({ value, tone = "bg-sky-500" }: { value: number; tone?: string }) {
  const width = `${Math.max(0, Math.min(100, value))}%`;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <motion.div className={`h-full rounded-full ${tone}`} initial={false} animate={{ width }} transition={{ duration: 0.45, ease: "easeOut" }} />
    </div>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={`rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow ${className}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={panelTransition}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));
  const [role, setRole] = useState<Role>(() => roleFromPath(normalizePath(window.location.pathname)));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [currentUser, setCurrentUser] = useState<PlatformUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(() => localStorage.getItem('authToken'));
  const [activeWeekWorkspace, setActiveWeekWorkspace] = useState<WeekWorkspaceApi | null>(null);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const reduceMotion = useReducedMotion();

  const activeUser = useMemo(() => currentUser ? users.find((user) => user.id === currentUser.id) || currentUser : null, [currentUser, users]);
  const unlockAllActive = Boolean(activeUser?.unlockAll);

  useEffect(() => {
    const onPop = () => {
      const next = normalizePath(window.location.pathname);
      setPath(next);
      if (next.startsWith("/nre")) setRole(roleFromPath(next));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  function navigate(nextPath: string) {
    const clean = nextPath.split("?")[0];
    window.history.pushState(null, "", clean);
    setPath(clean);
    setRole(roleFromPath(clean));
    setMobileOpen(false);
  }

  // Authenticate with credentials { email, password }
  async function authenticate(creds: { email: string; password: string } | PlatformUser) {
    // if called with PlatformUser from legacy code, map to creds with demo-password
    let email: string, password: string;
    if ((creds as any).email && (creds as any).password) {
      email = (creds as any).email;
      password = (creds as any).password;
    } else {
      const u = creds as PlatformUser;
      email = u.email;
      password = 'demo-password';
    }
    try {
      const r = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data?.message || 'Login failed');
      localStorage.setItem('authToken', data.token);
      setAuthToken(data.token);
      setCurrentUser({ id: data.user.id, name: data.user.fullName, email: data.user.email, role: data.user.role as any, track: '', unlockAll: false });
      setRole(data.user.role as any);
      navigate(data.redirectTo || roleNav[data.user.role][0].path);
    } catch (e: any) {
      // fallback: if passed PlatformUser, sign-in locally
      if ((creds as PlatformUser).id) {
        const u = creds as PlatformUser;
        setCurrentUser(u);
        setRole(u.role);
        navigate(roleNav[u.role][0].path);
      } else {
        window.alert(e?.message ? String(e.message) : 'Login failed');
      }
    }
  }

  async function signupUser(payload: any) {
    try {
      const r = await fetch('/api/auth/signup/trainee', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!r.ok) {
        const err = await r.json();
        throw new Error(err.message || 'Signup failed');
      }
      await r.json();
      // after signup, auto-login using provided email/password
      await authenticate({ email: payload.email, password: payload.password });
    } catch (e: any) {
      window.alert(String(e.message || e));
    }
  }

  function logout() {
    setCurrentUser(null);
    setMobileOpen(false);
    navigate("/login");
  }

  function setUserUnlockAll(userId: string, enabled: boolean) {
    fetch(`/api/users/${userId}/unlock`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ unlockAll: enabled }) })
      .then((r) => r.json())
      .then((updated) => {
        setUsers((items) => items.map((user) => user.id === updated.id ? updated : user));
        // if the active user was updated, refresh currentUser
        if (currentUser?.id === updated.id) setCurrentUser(updated as PlatformUser);
      });
  }

  useEffect(() => {
    // initial load: if auth token present, fetch /api/auth/me
    const token = localStorage.getItem('authToken');
    if (token) {
      fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then((data) => {
          if (data?.user) {
            setCurrentUser({ id: data.user.id, name: data.user.fullName, email: data.user.email, role: data.user.role as any, track: '', unlockAll: false });
            setRole(data.user.role as any);
            setAuthToken(token);
          }
        })
        .catch(() => {
          // fallback: still fetch public users
          fetch('/api/users').then((r) => r.json()).then((list) => setUsers(list)).catch(() => {});
        });
    } else {
      fetch('/api/users').then((r) => r.json()).then((list) => setUsers(list)).catch(() => {});
    }
  }, []);

  if (!activeUser || path === "/login" || path === "/signup") {
    return path === "/signup" ? (
      <SignupPage onSignup={signupUser} onLogin={() => navigate("/login")} />
    ) : (
      <LoginPage users={users} onLogin={authenticate} onSignup={() => navigate("/signup")} />
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-950">
      <AnimatePresence>
        {mobileOpen && (
          <motion.button
            aria-label="Close menu overlay"
            className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={panelTransition}
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>
      <RoleSidebar activePath={path} user={activeUser} mobileOpen={mobileOpen} onNavigate={navigate} onLogout={logout} unlockAllActive={unlockAllActive} />
      <div className="min-w-0 flex-1">
        <TopHeader user={activeUser} path={path} onMenu={() => setMobileOpen(true)} unlockAllActive={unlockAllActive} />
        <main className="min-h-[calc(100vh-64px)] overflow-hidden bg-slate-50">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${role}-${path}`}
              initial={reduceMotion ? false : { opacity: 0, y: 12, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, filter: "blur(2px)" }}
              transition={routeTransition}
            >
              <RouteRenderer path={path} role={role} onNavigate={navigate} unlockAllActive={unlockAllActive} users={users} currentUser={activeUser} authToken={authToken} onSetUserUnlockAll={setUserUnlockAll} />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto grid min-h-screen max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={routeTransition}>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-sky-500 text-white">
              <Network size={24} />
            </div>
            <div>
              <p className="text-2xl font-black tracking-[0.12em]">EDMAPRA</p>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-300">NRE by ETS.NTECH</p>
            </div>
          </div>
          <h1 className="mt-10 max-w-xl text-4xl font-black tracking-normal text-white sm:text-5xl">Networking readiness for real operational roles.</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
            Sign in as a trainee, mentor, or admin. Each account opens only its assigned workspace, while admins can enable unlock-all testing for selected users.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {["Private labs", "Mentor reviews", "Admin controls"].map((item) => (
              <div key={item} className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm font-bold text-slate-200">{item}</div>
            ))}
          </div>
        </motion.div>
        {children}
      </div>
    </div>
  );
}

function LoginPage({ users, onLogin, onSignup }: { users: PlatformUser[]; onLogin: (creds: { email: string; password: string }) => void; onSignup: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState('');
  const selectedUser = users.find((user) => user.email === email);

  return (
    <AuthShell>
      <Card className="mx-auto w-full max-w-xl border-slate-700 bg-white p-6 text-slate-950 shadow-2xl">
        <div className="mb-6">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-sky-600">Secure access</p>
          <h2 className="mt-1 text-3xl font-black tracking-normal">Login</h2>
          <p className="mt-2 text-sm text-slate-500">Enter your registered email and password to access your role-based dashboard.</p>
        </div>

        <label className="block">
          <span className="text-sm font-bold text-slate-700">Email</span>
          <div className="mt-1 flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
            <Mail size={17} className="text-slate-400" />
            <input
              list="user-emails"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full bg-transparent text-sm font-semibold outline-none"
              placeholder="you@company.test"
            />
            <datalist id="user-emails">
              {users.map((user) => (
                <option key={user.id} value={user.email} />
              ))}
            </datalist>
          </div>
        </label>

        <label className="mt-4 block">
          <span className="text-sm font-bold text-slate-700">Password</span>
          <div className="mt-1 flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
            <KeyRound size={17} className="text-slate-400" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent text-sm font-semibold outline-none" />
          </div>
        </label>
        <p className="mt-3 text-sm text-slate-500">Seeded trainee login: <strong>jean.marc@edmapra.test</strong> / <strong>demo-password</strong></p>

        {selectedUser && (
          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-black text-slate-950">{selectedUser.name}</p>
                <p className="text-sm text-slate-500">{selectedUser.track}</p>
              </div>
              <StatusBadge status={selectedUser.unlockAll ? "running" : selectedUser.role} label={selectedUser.unlockAll ? "Unlock all active" : selectedUser.role} />
            </div>
          </div>
        )}

        <button onClick={() => onLogin({ email, password })} className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-sky-500 px-4 py-3 text-sm font-black text-white transition hover:bg-sky-600">
          <UserCheck size={17} /> Login
        </button>
        <button onClick={onSignup} className="mt-3 flex w-full items-center justify-center gap-2 rounded-md border border-slate-200 px-4 py-3 text-sm font-black text-slate-700 transition hover:border-sky-300 hover:text-sky-700">
          <UserPlus size={17} /> Create account
        </button>
      </Card>
    </AuthShell>
  );
}

function SignupPage({ onSignup, onLogin }: { onSignup: (user: SignupPayload) => void; onLogin: () => void }) {
  const [name, setName] = useState("New Trainee");
  const [email, setEmail] = useState("new.user@edmapra.test");
  const [password, setPassword] = useState('TestPass123!');
  const [preferredTrack, setPreferredTrack] = useState('Advanced Networking Readiness');
  const [skillLevel, setSkillLevel] = useState('Intermediate');
  const [learningMode, setLearningMode] = useState('Online');

  function submit() {
    onSignup({
      fullName: name.trim() || "New User",
      email: email.trim() || `user-${Date.now()}@edmapra.test`,
      phone: null,
      password,
      preferredTrack,
      skillLevel,
      learningMode,
      programDuration: '8 Weeks',
      currentExperience: '',
      hasUsedPacketTracer: false,
      hasUsedEveNg: false,
      hasUsedGns3: false,
      hasConfiguredVlans: false,
      hasConfiguredRouting: false,
      goalStatement: ''
    });
  }

  return (
    <AuthShell>
      <Card className="mx-auto w-full max-w-xl border-slate-700 bg-white p-6 text-slate-950 shadow-2xl">
        <div className="mb-6">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-sky-600">New account</p>
          <h2 className="mt-1 text-3xl font-black tracking-normal">Sign up</h2>
          <p className="mt-2 text-sm text-slate-500">Create an account and enter the dashboard assigned to that account type.</p>
        </div>
        <div className="grid gap-4">
          <label className="block">
            <span className="text-sm font-bold text-slate-700">Full name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold outline-none focus:border-sky-400" />
          </label>
          <label className="block">
            <span className="text-sm font-bold text-slate-700">Email</span>
            <input value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold outline-none focus:border-sky-400" />
          </label>
          <label className="block">
            <span className="text-sm font-bold text-slate-700">Password</span>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold outline-none focus:border-sky-400" />
          </label>
          <p className="text-sm text-slate-500">Trainee signup is supported in this demo. Mentor and admin accounts must be created by an administrator or via invite flow.</p>
        </div>
        <button onClick={submit} className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-sky-500 px-4 py-3 text-sm font-black text-white transition hover:bg-sky-600">
          <UserPlus size={17} /> Sign up
        </button>
        <button onClick={onLogin} className="mt-3 w-full rounded-md border border-slate-200 px-4 py-3 text-sm font-black text-slate-700 transition hover:border-sky-300 hover:text-sky-700">
          Back to login
        </button>
      </Card>
    </AuthShell>
  );
}

function RoleSidebar({ activePath, user, mobileOpen, onNavigate, onLogout, unlockAllActive }: { activePath: string; user: PlatformUser; mobileOpen: boolean; onNavigate: (path: string) => void; onLogout: () => void; unlockAllActive: boolean }) {
  const role = user.role;
  return (
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-800 bg-[#030213] text-slate-200 transition-transform lg:sticky lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="border-b border-slate-800 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500 text-white">
            <Network size={21} />
          </div>
          <div>
            <p className="text-lg font-black tracking-[0.12em] text-white">EDMAPRA</p>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">NRE by ETS.NTECH</p>
          </div>
        </div>
        <div className="mt-5 rounded-lg bg-slate-900 p-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Signed in</p>
          <p className="mt-1 text-sm font-black text-white">{user.name}</p>
          <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-sky-300">{role}</p>
          {unlockAllActive && <div className="mt-3"><StatusBadge status="running" label="Unlock all" /></div>}
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        <p className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">{role} zone</p>
        {roleNav[role].map((item) => {
          const Icon = item.icon;
          const active = activePath === item.path.split("?")[0];
          return (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${active ? "bg-sky-500 text-white shadow-lg shadow-sky-950/25" : "text-slate-300 hover:bg-slate-900 hover:text-white"}`}
            >
              <Icon size={17} />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.badge && <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-950">{item.badge}</span>}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3 rounded-lg bg-slate-900 p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-sm font-black text-slate-950">{user.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-white">{user.name}</p>
            <p className="truncate text-xs text-slate-400">{user.track}</p>
          </div>
          <button onClick={onLogout} className="rounded-md p-1 text-slate-500 transition hover:bg-slate-800 hover:text-white" aria-label="Log out">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function TopHeader({ user, path, onMenu, unlockAllActive }: { user: PlatformUser; path: string; onMenu: () => void; unlockAllActive: boolean }) {
  const role = user.role;
  const label = roleNav[role].find((item) => item.path.split("?")[0] === path)?.label || "Week Workspace";
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur">
      <button className="rounded-md border border-slate-200 p-2 lg:hidden" onClick={onMenu} aria-label="Open menu">
        <Menu size={18} />
      </button>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">EDMAPRA NRE / {role} / {user.name}</p>
        <h1 className="truncate text-lg font-black tracking-normal text-slate-950">{label}</h1>
      </div>
      {unlockAllActive && <StatusBadge status="running" label="Unlock all mode" />}
      <StatusBadge status="running" label="Platform live" />
    </header>
  );
}

function RouteRenderer({
  path,
  role,
  onNavigate,
  unlockAllActive,
  users,
  currentUser,
  authToken,
  onSetUserUnlockAll,
}: {
  path: string;
  role: Role;
  onNavigate: (path: string) => void;
  unlockAllActive: boolean;
  users: PlatformUser[];
  currentUser: PlatformUser;
  authToken: string | null;
  onSetUserUnlockAll: (userId: string, enabled: boolean) => void;
}) {
  if (role === "mentor") return <MentorZone path={path} />;
  if (role === "admin") return <AdminZone path={path} users={users} currentUser={currentUser} onSetUserUnlockAll={onSetUserUnlockAll} />;
  if (path.includes("/scenario-library")) return <ScenarioLibrary onNavigate={onNavigate} unlockAllActive={unlockAllActive} />;
  if (path === "/unauthorized") return <UnauthorizedPage />;
  if (path === "/nre/trainee/access-pending") return <AccessPendingPage />;
  if (path.match(/\/nre\/trainee\/weeks\/\d+\/configuration-workbench/)) return <ConfigurationWorkbench onNavigate={onNavigate} unlockAllActive={unlockAllActive} currentUser={currentUser} />;
  if (path.match(/\/nre\/trainee\/weeks\/\d+\/brief/)) return <ScenarioBriefPage onNavigate={onNavigate} />;
  if (path.match(/\/nre\/trainee\/weeks\/\d+\/design-studio/)) return <DesignStudioPage onNavigate={onNavigate} />;
  if (path.match(/\/nre\/trainee\/weeks\/\d+\/troubleshooting-arena/)) return <TroubleshootingArenaPage onNavigate={onNavigate} />;
  if (path.match(/\/nre\/trainee\/weeks\/\d+\/security-hardening/)) return <SecurityHardeningPage onNavigate={onNavigate} />;
  if (path.match(/\/nre\/trainee\/weeks\/\d+\/operations-report/)) return <OperationsReportPage />;
  if (path.match(/\/nre\/trainee\/weeks\/\d+\/evidence/) || path.endsWith("/nre/trainee/evidence")) return <EvidenceSubmissionPage />;
  if (path.match(/\/nre\/trainee\/weeks\/\d+\/feedback/) || path.endsWith("/nre/trainee/mentor-feedback")) return <MentorFeedbackPage />;
  if (path.match(/\/nre\/trainee\/weeks\/\d+$/)) return <WeekWorkspace onNavigate={onNavigate} unlockAllActive={unlockAllActive} authToken={authToken} />;
  if (path.endsWith("/attempts")) return <AttemptsPage />;
  if (path.endsWith("/readiness-report")) return <ReadinessReport />;
  return <TraineeDashboard onNavigate={onNavigate} unlockAllActive={unlockAllActive} />;
}

function Page({ eyebrow, title, subtitle, children }: { eyebrow: string; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6">
      <motion.div className="flex flex-col gap-3 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={panelTransition}>
        <div>
          <p className="text-xs font-black uppercase tracking-[0.22em] text-sky-600">{eyebrow}</p>
          <h2 className="mt-1 text-2xl font-black tracking-normal text-slate-950">{title}</h2>
          {subtitle && <p className="mt-1 max-w-3xl text-sm text-slate-500">{subtitle}</p>}
        </div>
      </motion.div>
      {children}
    </div>
  );
}

function MetricCard({ label, value, sub, icon: Icon, tone = "text-sky-600" }: { label: string; value: string; sub: string; icon: typeof Activity; tone?: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-black tracking-normal text-slate-950">{value}</p>
          <p className="mt-1 text-sm text-slate-500">{sub}</p>
        </div>
        <div className={`rounded-lg bg-slate-50 p-2 ${tone}`}>
          <Icon size={20} />
        </div>
      </div>
    </Card>
  );
}

function TraineeDashboard({ onNavigate, unlockAllActive }: { onNavigate: (path: string) => void; unlockAllActive: boolean }) {
  return (
    <Page
      eyebrow="EDMAPRA NRE / Trainee Dashboard"
      title="Welcome back, Jean Marc"
      subtitle={unlockAllActive ? "Unlock-all mode is active for this user. All weeks and sections are available for platform testing." : "Current Track: Advanced Networking Readiness. Current Week: Week 1 - Switching and Switchport Security."}
    >
      {unlockAllActive && (
        <Card className="border-sky-200 bg-sky-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Unlock className="text-sky-600" size={20} />
              <div>
                <p className="font-black text-slate-950">Unlock-all testing mode</p>
                <p className="text-sm text-slate-600">Admin has enabled full access to every trainee function for this account.</p>
              </div>
            </div>
            <StatusBadge status="running" label="All content unlocked" />
          </div>
        </Card>
      )}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Overall Readiness" value="42%" sub="Early operational readiness" icon={Gauge} />
        <MetricCard label="Week Progress" value="38%" sub="Design Studio completed" icon={Activity} tone="text-green-600" />
        <MetricCard label="Next Action" value="Design" sub="Complete Design Studio before lab launch" icon={ChevronRight} tone="text-amber-600" />
        <MetricCard label="Mentor Feedback" value="1" sub="Pending review note" icon={MessageSquare} tone="text-slate-700" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black tracking-normal">Week 1 Mission Control</h3>
              <p className="text-sm text-slate-500">Complete each required section to unlock the next operational stage.</p>
            </div>
            <button onClick={() => onNavigate("/nre/trainee/weeks/1")} className="rounded-md bg-sky-500 px-4 py-2 text-sm font-bold text-white hover:bg-sky-600">Continue Week</button>
          </div>
          <SectionStepper compact unlockAllActive={unlockAllActive} />
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="text-amber-500" size={19} />
            <h3 className="text-lg font-black tracking-normal">Weak Areas</h3>
          </div>
          <div className="space-y-3">
            {["Verification discipline", "Guest isolation reasoning", "Port security documentation", "Operational timing"].map((item, index) => (
              <div key={item} className="flex items-center gap-3">
                <span className={`h-2.5 w-2.5 rounded-full ${index < 2 ? "bg-red-500" : "bg-amber-500"}`} />
                <span className="flex-1 text-sm font-semibold text-slate-700">{item}</span>
                <span className="text-xs font-bold uppercase text-slate-400">{index < 2 ? "high" : "medium"}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-lg font-black tracking-normal">Readiness Breakdown</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {readiness.map((item) => (
              <div key={item.label} className="rounded-lg border border-slate-200 p-3">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-slate-700">{item.label}</p>
                  <p className="text-sm font-black text-slate-950">{item.score}%</p>
                </div>
                <ProgressBar value={item.score} tone={item.score < 45 ? "bg-amber-500" : "bg-sky-500"} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-lg font-black tracking-normal">Recent Attempts</h3>
          <div className="mt-4 space-y-3">
            {[
              ["ATT-981", "Configuration Workbench", "running", "Attempt 1 of 3"],
              ["ATT-966", "Design Studio", "passed", "Week 1 design accepted"],
              ["ATT-942", "Scenario Brief", "passed", "Viewed and acknowledged"],
            ].map(([id, title, status, sub]) => (
              <div key={id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
                <div>
                  <p className="font-bold text-slate-950">{title}</p>
                  <p className="text-sm text-slate-500">{id} - {sub}</p>
                </div>
                <StatusBadge status={status} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </Page>
  );
}

function UnauthorizedPage() {
  return (
    <Page eyebrow="EDMAPRA NRE / Unauthorized" title="Access denied" subtitle="This page is restricted to authenticated trainees with active NRE access.">
      <Card className="p-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-amber-500">Unauthorized</p>
        <h3 className="mt-4 text-2xl font-black text-slate-950">You do not have permission to access this content.</h3>
        <p className="mt-3 text-sm text-slate-500">Sign in with a trainee account or contact your mentor if you believe this is an error.</p>
      </Card>
    </Page>
  );
}

function AccessPendingPage() {
  return (
    <Page eyebrow="EDMAPRA NRE / Access Pending" title="NRE access pending" subtitle="Your trainee account is recognized but NRE access has not been activated yet.">
      <Card className="p-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-500">Access pending</p>
        <h3 className="mt-4 text-2xl font-black text-slate-950">Your NRE access is being approved.</h3>
        <p className="mt-3 text-sm text-slate-500">Once your training access is active, return to the scenario library to continue your week workspace.</p>
      </Card>
    </Page>
  );
}

function ScenarioBriefPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <Page eyebrow="EDMAPRA NRE / Scenario Brief" title="Scenario Brief" subtitle="Read the mission context, constraints, success criteria, and required evidence before starting the design.">
      <Card className="space-y-6 p-6">
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <h3 className="text-lg font-black text-slate-950">Business context</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">ETS.NTECH is preparing a secure training network for the EDMAPRA advanced networking cohort. The current network is flat, insecure, and poorly documented.</p>
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-950">Mission outcome</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Design and implement a segmented Layer 2 access network that isolates management, guest, admin, and technical users while preserving operational access.</p>
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <h4 className="font-black text-slate-900">Constraints</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>Guest users must not reach management.</li>
              <li>Management access is isolated on VLAN 99.</li>
              <li>Design must support VLANs 10, 20, 30, and 99.</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <h4 className="font-black text-slate-900">Success criteria</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>Correct VLAN assignments for Admin, Technical, Guest, and Management.</li>
              <li>Secure management access via SSH only.</li>
              <li>Guest isolation and port security are documented.</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <h4 className="font-black text-slate-900">Evidence required</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>Topology screenshot</li>
              <li>VLAN table</li>
              <li>IP addressing table</li>
              <li>show vlan brief</li>
              <li>show interfaces status</li>
              <li>show port-security</li>
              <li>Ping or validation result</li>
            </ul>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <h4 className="text-lg font-black text-slate-950">Week 1 technical problem</h4>
          <p className="mt-3 text-sm leading-6 text-slate-600">Guest users are currently mixed into the admin and technical network. One switch port is in violation state and management access from the wrong VLAN is possible. You must create a clean access-layer design and secure the lab before launching the live environment.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-slate-500">When you’re ready, move to the design studio to capture the network topology and VLAN plan.</div>
          <button onClick={() => onNavigate('/nre/trainee/weeks/1/design-studio')} className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-black text-white hover:bg-sky-600">Start Design Studio</button>
        </div>
      </Card>
    </Page>
  );
}

function DesignStudioPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return <SimpleSectionPage title="Design Studio" icon={Network} onNavigate={onNavigate} />;
}

function TroubleshootingArenaPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return <SimpleSectionPage title="Troubleshooting Arena" icon={Zap} onNavigate={onNavigate} />;
}

function SecurityHardeningPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return <SimpleSectionPage title="Security & Hardening" icon={Shield} onNavigate={onNavigate} />;
}

function OperationsReportPage() {
  return <OperationsReport />;
}

function EvidenceSubmissionPage() {
  return <EvidenceCenter />;
}

function MentorFeedbackPage() {
  return <MentorFeedback />;
}

function ScenarioLibrary({ onNavigate, unlockAllActive }: { onNavigate: (path: string) => void; unlockAllActive: boolean }) {
  const [query, setQuery] = useState("");
  const visibleWeeks = unlockAllActive ? weeks.map((week) => ({ ...week, status: "Unlocked" as const, progress: Math.max(week.progress, 100) })) : weeks;
  const filtered = visibleWeeks.filter((week) => week.title.toLowerCase().includes(query.toLowerCase()) || week.skills.join(" ").toLowerCase().includes(query.toLowerCase()));
  return (
    <Page eyebrow="EDMAPRA NRE / Scenario Library" title="Weekly Mission Library" subtitle={unlockAllActive ? "Unlock-all mode is active. Every week is available for full functionality testing." : "Unlocked weeks are available to trainees. Locked weeks show the exact readiness gate required to proceed."}>
      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} className="w-full rounded-md border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-sky-400" placeholder="Search weeks, skills, or readiness topics" />
        </div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        {filtered.map((week) => (
          <Card key={week.id} className={`p-5 transition ${week.status === "Locked" ? "opacity-70" : "hover:border-sky-300 hover:shadow-md"}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <StatusBadge status={week.status} />
                  <span className="rounded-md border border-slate-200 px-2 py-1 text-[11px] font-bold uppercase text-slate-500">{week.difficulty}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500"><Clock size={13} />{week.estimated}</span>
                </div>
                <h3 className="text-xl font-black tracking-normal text-slate-950">Week {week.id}: {week.title}</h3>
                {week.status === "Locked" && <p className="mt-2 text-sm font-semibold text-slate-500">Unlock requirement: {week.unlockRequirement}</p>}
              </div>
              {week.status === "Locked" ? <Lock className="text-slate-400" /> : <Router className="text-sky-500" />}
            </div>
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-600">Progress</span>
                <span className="font-black text-slate-950">{week.progress}%</span>
              </div>
              <ProgressBar value={week.progress} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {week.skills.map((skill) => <span key={skill} className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">{skill}</span>)}
            </div>
            <button disabled={week.status === "Locked"} onClick={() => onNavigate(`/nre/trainee/weeks/${week.id}`)} className="mt-5 inline-flex items-center gap-2 rounded-md bg-sky-500 px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300">
              {week.status === "Locked" ? "Locked" : "Start Week"} <ChevronRight size={16} />
            </button>
          </Card>
        ))}
      </div>
    </Page>
  );
}

function SectionStepper({ compact = false, unlockAllActive = false }: { compact?: boolean; unlockAllActive?: boolean }) {
  const sections = unlockAllActive ? weekSections.map((section) => ({ ...section, status: section.status === "completed" ? section.status : "available" as const })) : weekSections;
  return (
    <motion.div className={`grid gap-3 ${compact ? "md:grid-cols-4" : "lg:grid-cols-8"}`} initial="hidden" animate="visible">
      {sections.map((section, index) => (
        <motion.div
          key={section.type}
          className={`rounded-lg border p-3 transition duration-200 hover:-translate-y-0.5 hover:shadow-sm ${section.status === "locked" ? "border-slate-200 bg-slate-50 text-slate-400" : "border-slate-200 bg-white"}`}
          variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
          transition={{ ...panelTransition, delay: index * 0.035 }}
        >
          <div className="flex items-center justify-between">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-black text-slate-700">{index + 1}</span>
            {section.status === "completed" && <CheckCircle2 className="text-green-500" size={17} />}
            {section.status === "locked" && <Lock size={15} />}
          </div>
          <p className="mt-3 text-sm font-black leading-tight text-slate-950">{section.title}</p>
          <p className="mt-1 text-xs font-semibold uppercase text-slate-400">{section.weight}% weight</p>
        </motion.div>
      ))}
    </motion.div>
  );
}

function WeekWorkspace({ onNavigate, unlockAllActive, authToken }: { onNavigate: (path: string) => void; unlockAllActive: boolean; authToken: string | null }) {
  const [workspace, setWorkspace] = useState<WeekWorkspaceApi | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadWorkspace() {
      setLoading(true);
      setError(null);
      try {
        const match = window.location.pathname.match(/\/nre\/trainee\/weeks\/(\d+)$/);
        const weekId = match ? match[1] : '1';
        const payload = await getWeekWorkspace(weekId);
        setWorkspace(payload.data as WeekWorkspaceApi);
      } catch (e: any) {
        if (e?.name === 'ApiError') {
          setError(e.message || 'Unable to load week workspace');
        } else {
          setError('Unable to load week workspace');
        }
      } finally {
        setLoading(false);
      }
    }
    loadWorkspace();
  }, [authToken, onNavigate]);

  if (loading) {
    return (
      <Page eyebrow="EDMAPRA NRE / Week Workspace" title="Loading week workspace...">
        <Card className="p-8 text-center">
          <p className="text-sm font-semibold text-slate-500">Fetching your mission control page.</p>
        </Card>
      </Page>
    );
  }

  if (error || !workspace) {
    return (
      <Page eyebrow="EDMAPRA NRE / Week Workspace" title="Week workspace unavailable">
        <Card className="p-8">
          <h3 className="text-lg font-black text-slate-950">Unable to display this week</h3>
          <p className="mt-2 text-sm text-slate-500">{error || 'The trainee workspace data could not be loaded.'}</p>
        </Card>
      </Page>
    );
  }

  const statusTone = workspace.week.status === 'completed' ? 'bg-green-50 text-green-700 border-green-200' : workspace.week.status === 'under_review' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <Page eyebrow="EDMAPRA NRE / Week Workspace" title={`Week ${workspace.week.weekNumber} — ${workspace.week.title}`} subtitle="Design, configure, secure, troubleshoot, document, and submit evidence for a professional Layer 2 access network mission.">
      <div className="grid gap-4 lg:grid-cols-[0.78fr_0.22fr]">
        <Card className="p-6">
          <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-600">Mission control</p>
              <h3 className="mt-2 text-2xl font-black text-slate-950">Week {workspace.week.weekNumber} — {workspace.week.title}</h3>
              <p className="mt-2 max-w-3xl text-sm text-slate-500">This operational workspace guides you through scenario context, design, implementation, troubleshooting, hardening, reporting, evidence submission, and mentor review.</p>
            </div>
            <div className="space-y-3 rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Difficulty</p>
                <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-black text-white">{workspace.week.difficulty}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Estimated time</p>
                <span className="text-sm font-bold text-slate-700">{workspace.week.estimatedTime}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Status</p>
                <span className={`rounded-full border px-3 py-1 text-xs font-black ${statusTone}`}>{workspace.week.status.replaceAll('_', ' ')}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Progress</p>
                <span className="text-sm font-bold text-slate-700">{workspace.week.progress}%</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Mentor approval</p>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700">{workspace.week.mentorApprovalRequired ? 'Required' : 'Not required'}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[0.8fr_0.2fr]">
            <Card className="border-slate-200 bg-slate-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Mission summary</p>
              <h4 className="mt-2 text-xl font-black text-slate-950">Week objective</h4>
              <p className="mt-3 text-sm leading-6 text-slate-600">Build a segmented Layer 2 access network for ETS.NTECH, secure switchports, isolate management traffic, troubleshoot broken VLAN assignments, document the complete implementation, and submit evidence for mentor validation.</p>
            </Card>
            <Card className="border-slate-200 bg-slate-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Current next action</p>
              <p className="mt-2 text-lg font-black text-slate-950">{workspace.nextAction.label}</p>
              <button onClick={() => onNavigate(workspace.nextAction.target)} className="mt-5 w-full rounded-2xl bg-sky-500 px-4 py-3 text-sm font-black text-white hover:bg-sky-600">Continue</button>
            </Card>
          </div>

          <Card className="mt-6 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Section stepper</p>
                <p className="mt-1 text-sm text-slate-500">Follow mission modules in order from briefing through mentor feedback.</p>
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Step order</span>
            </div>
            <div className="mt-4 grid gap-3 lg:grid-cols-8">
              {workspace.sections.map((section, index) => (
                <div key={section.type} className={`rounded-3xl border p-3 text-center ${section.isLocked ? 'border-slate-200 bg-slate-50 text-slate-400' : 'border-slate-200 bg-white'} focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500`} tabIndex={0}>
                  <div className="flex items-center justify-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-black text-slate-700">{index + 1}</span>
                    {section.status === 'completed' ? <CheckCircle2 className="text-green-500" size={16} /> : section.isLocked ? <Lock size={16} className="text-slate-400" /> : null}
                  </div>
                  <p className="mt-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">{section.type.replaceAll('_', ' ')}</p>
                </div>
              ))}
            </div>
          </Card>

          <div className="mt-6 grid gap-4 xl:grid-cols-3">
            <Card className="p-5 xl:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Mission modules</p>
                  <h3 className="mt-2 text-xl font-black text-slate-950">Weekly mission cards</h3>
                </div>
                <StatusBadge status={workspace.week.status} label={workspace.week.status.replaceAll('_', ' ')} />
              </div>
              <div className="mt-6 grid gap-4">
                {workspace.sections.map((section) => (
                  <Card key={section.type} className="border-slate-200 p-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0">
                        <div className="flex items-center gap-3">
                          {section.type === 'scenario_brief' && <BookOpen className="text-sky-500" size={22} />}
                          {section.type === 'design_studio' && <Network className="text-sky-500" size={22} />}
                          {section.type === 'configuration_workbench' && <Terminal className="text-sky-500" size={22} />}
                          {section.type === 'troubleshooting_arena' && <Zap className="text-sky-500" size={22} />}
                          {section.type === 'security_hardening' && <Shield className="text-sky-500" size={22} />}
                          {section.type === 'operations_report' && <ClipboardCheck className="text-sky-500" size={22} />}
                          {section.type === 'evidence_submission' && <Upload className="text-sky-500" size={22} />}
                          {section.type === 'mentor_feedback' && <MessageSquare className="text-sky-500" size={22} />}
                          <div>
                            <p className="text-lg font-black text-slate-950">{section.title}</p>
                            <p className="mt-1 text-sm text-slate-500">{section.description}</p>
                          </div>
                        </div>
                        <div className="mt-4 grid gap-2 sm:grid-cols-2">
                          <div className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">
                            <span className="font-semibold text-slate-900">Duration:</span> {section.estimatedDuration}
                          </div>
                          <div className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">
                            <span className="font-semibold text-slate-900">Readiness:</span> {section.readinessCategories.join(', ')}
                          </div>
                        </div>
                        <div className="mt-4">
                          <div className="flex items-center justify-between gap-3 text-sm text-slate-500">
                            <span>Progress</span>
                            <span className="font-semibold text-slate-900">{section.progress}%</span>
                          </div>
                          <ProgressBar value={section.progress} tone={section.isLocked ? 'bg-slate-300' : 'bg-sky-500'} />
                        </div>
                        {section.isLocked && section.lockReason ? (
                          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                            <span className="font-semibold">Locked:</span> {section.lockReason}
                          </div>
                        ) : null}
                      </div>
                      <div className="flex flex-col items-stretch gap-3">
                        <StatusBadge status={section.status} label={section.status.replaceAll('_', ' ')} />
                        <button
                          onClick={() => onNavigate(section.cta.target)}
                          disabled={!section.cta.enabled}
                          className={`rounded-2xl px-4 py-3 text-sm font-black transition ${section.cta.enabled ? 'bg-sky-500 text-white hover:bg-sky-600' : 'cursor-not-allowed bg-slate-200 text-slate-500'}`}>
                          {section.cta.enabled ? section.cta.label : 'Locked'}
                        </button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>

            <div className="space-y-4">
              <Card className="border-slate-200 bg-slate-50 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Mentor decision</p>
                <h3 className="mt-2 text-xl font-black text-slate-950">{workspace.mentorDecision.state}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{workspace.mentorDecision.summary}</p>
                <div className="mt-4 rounded-2xl bg-white p-4 text-sm text-slate-700 shadow-sm">
                  <p className="font-semibold">Score: <span className="text-slate-950">{workspace.mentorDecision.score}%</span></p>
                  <p className="mt-3"><span className="font-semibold">What went well:</span> {workspace.mentorDecision.feedback.whatWentWell}</p>
                  <p className="mt-2"><span className="font-semibold">What is missing:</span> {workspace.mentorDecision.feedback.whatIsMissing}</p>
                </div>
                <button onClick={() => onNavigate(workspace.sections.find((section) => section.type === 'mentor_feedback')?.cta.target || '/nre/trainee/mentor-feedback')} className="mt-5 w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white hover:bg-slate-800">View Mentor Feedback</button>
              </Card>

              <Card className="border-slate-200 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Recent activity</p>
                <div className="mt-4 space-y-3">
                  {workspace.recentActivity.map((item) => (
                    <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                      <p className="font-semibold text-slate-900">{item.label}</p>
                      <p className="mt-1 text-sm text-slate-500">{item.detail}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">{item.time}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </Card>
      </div>
    </Page>
  );
}

function ConfigurationWorkbench({ onNavigate, unlockAllActive, currentUser }: { onNavigate: (path: string) => void; unlockAllActive: boolean; currentUser: PlatformUser }) {
  const [labStatus, setLabStatus] = useState<LabStatus>("not_started");
  const [showLaunch, setShowLaunch] = useState(false);
  const [launchStep, setLaunchStep] = useState(0);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [checks, setChecks] = useState<ValidationCheck[]>([]);
  const [evidence, setEvidence] = useState<Record<string, boolean>>({ "Topology screenshot": true, "VLAN table": true, "IP addressing table": true });
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [labInstanceId, setLabInstanceId] = useState<number | null>(null);
  const [terminalUrl, setTerminalUrl] = useState<string | null>(null);
  const [topology, setTopology] = useState<any | null>(null);

  const validationSummary = useMemo(() => ({
    passed: checks.filter((item) => item.status === "passed").length,
    failed: checks.filter((item) => item.status === "failed").length,
    warnings: checks.filter((item) => item.status === "warning").length,
  }), [checks]);

  function startLaunch() {
    if (!currentUser) return; // must be signed in
    setShowLaunch(false);
    setLabStatus("launching");
    setLaunchStep(0);
    // determine weekId from path
    const match = window.location.pathname.match(/\/nre\/trainee\/weeks\/(\d+)\/configuration-workbench/);
    const weekId = match ? Number(match[1]) : 1;
    // create attempt
    fetch(`/api/nre/weeks/${weekId}/sections/configuration_workbench/attempts`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: currentUser.id, labTemplateId: 1 }) })
      .then((r) => r.json())
      .then((attempt) => {
        setAttemptId(attempt.id);
        // call run-lab
        return fetch(`/api/nre/attempts/${attempt.id}/run-lab`, { method: 'POST' }).then((r) => r.json()).then((launch) => ({ attempt, launch }));
      })
      .then(({ attempt, launch }) => {
        if (launch.status === 'capacity_wait') {
          setLabStatus('capacity_wait');
          return;
        }
        // progress steps
        const timers = [400, 800, 1200, 1600, 2000].map((delay, index) => window.setTimeout(() => setLaunchStep(index + 1), delay));
        setTimeout(() => {
          setLabStatus('running');
          setLabInstanceId(launch.labInstanceId);
          setTerminalUrl(launch.terminalUrl);
          setTopology(launch.topology);
          setChecks([]);
        }, 2200);
      })
      .catch(() => {
        setLabStatus('lab_error');
      });
    return undefined;
  }

  function runValidation() {
    if (!attemptId) return;
    setLabStatus('validation_running');
    fetch(`/api/nre/attempts/${attemptId}/validate`, { method: 'POST' }).then((r) => r.json()).then((result) => {
      setChecks(result.checks);
      setLabStatus(result.status === 'validation_passed' ? 'validation_passed' : 'validation_failed');
    }).catch(() => setLabStatus('lab_error'));
  }

  function submitWork() {
    if (!attemptId) return;
    fetch(`/api/nre/attempts/${attemptId}/submit`, { method: 'POST' }).then((r) => r.json()).then(() => {
      setLabStatus('submitted');
    }).catch(() => setLabStatus('lab_error'));
  }

  return (
    <Page eyebrow="EDMAPRA NRE / Configuration Workbench" title="Week 1 - Switching and Switchport Security" subtitle="Launch a private controlled lab instance, work in a terminal, validate technical progress, upload evidence, and submit for mentor review.">
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-white p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={labStatus} />
            <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">Attempt 1 of 3</span>
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600"><Clock size={13} />01:47:12 remaining</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <ActionButton icon={Play} label="Launch Lab" onClick={() => setShowLaunch(true)} disabled={labStatus !== "not_started" && labStatus !== "destroyed"} />
            <ActionButton icon={Terminal} label="Open Terminal" onClick={() => terminalUrl && window.open(terminalUrl, '_blank')} disabled={!terminalUrl} />
            <ActionButton icon={ClipboardCheck} label="Run Validation" onClick={runValidation} disabled={labStatus !== "running" && labStatus !== "validation_failed"} />
            <ActionButton icon={Upload} label="Submit Work" onClick={submitWork} disabled={labStatus === "not_started" || labStatus === "launching"} />
            <ActionButton icon={Square} label="End Lab" onClick={() => { if (attemptId) fetch(`/api/nre/attempts/${attemptId}/end-lab`, { method: 'POST' }).then(()=>setLabStatus('destroyed')); else setLabStatus('destroyed'); }} disabled={labStatus === "not_started"} quiet />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {labStatus === "not_started" && (
          <motion.div className="p-5" key="not-started" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={panelTransition}>
            <div className="rounded-lg border border-dashed border-sky-300 bg-sky-50 p-8 text-center">
              <Server className="mx-auto text-sky-600" size={40} />
              <h3 className="mt-3 text-xl font-black tracking-normal">Create a private controlled lab instance for this attempt.</h3>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">Containerlab orchestration is hidden behind EDMAPRA actions. Trainees launch, validate, submit, and end the lab without seeing raw infrastructure commands.</p>
              <button onClick={() => setShowLaunch(true)} className="mt-5 rounded-md bg-sky-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-600">Launch Lab</button>
            </div>
          </motion.div>
          )}

          {labStatus === "launching" && <LaunchProgress step={launchStep} />}

          {labStatus !== "not_started" && labStatus !== "launching" && (
          <motion.div className="grid min-h-[720px] gap-0 xl:grid-cols-[300px_1fr_330px]" key="workspace" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={panelTransition}>
            <InstructionPanel />
            <div className="border-y border-slate-200 bg-slate-50 xl:border-x xl:border-y-0">
              <TopologyViewer selected={selectedNode} onSelect={setSelectedNode} status={labStatus} topology={topology} />
              <TerminalPanel />
            </div>
            <RightWorkbenchPanel checks={checks} summary={validationSummary} evidence={evidence} setEvidence={setEvidence} onSubmit={submitWork} />
          </motion.div>
          )}
        </AnimatePresence>
      </Card>

      <BackendContract />
      {showLaunch && <LaunchModal onCancel={() => setShowLaunch(false)} onStart={startLaunch} />}
      {selectedNode && <NodeDetailDrawer node={selectedNode} onClose={() => setSelectedNode(null)} />}
    </Page>
  );
}

function ActionButton({ icon: Icon, label, onClick, disabled, quiet }: { icon: typeof Activity; label: string; onClick?: () => void; disabled?: boolean; quiet?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${quiet ? "border-slate-200 text-slate-600 hover:bg-slate-50" : "border-sky-500 bg-sky-500 text-white hover:bg-sky-600"}`}>
      <Icon size={16} /> {label}
    </button>
  );
}

function LaunchModal({ onCancel, onStart }: { onCancel: () => void; onStart: () => void }) {
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={panelTransition}>
      <Card className="w-full max-w-lg p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-black tracking-normal">Start Configuration Lab?</h3>
            <p className="mt-2 text-sm text-slate-600">This will create a private lab instance for your attempt.</p>
          </div>
          <button onClick={onCancel} className="rounded-md p-1 text-slate-500 hover:bg-slate-100"><X size={18} /></button>
        </div>
        <div className="mt-5 space-y-3 rounded-lg bg-slate-50 p-4 text-sm">
          <InfoRow label="Lab" value="Week 1 - Switching and Switchport Security" />
          <InfoRow label="Estimated time" value="2 hours" />
          <InfoRow label="Attempt" value="1 of 3" />
          <InfoRow label="Timer" value="Starts immediately after launch" />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} className="rounded-md border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600">Cancel</button>
          <button onClick={onStart} className="rounded-md bg-sky-500 px-4 py-2 text-sm font-bold text-white">Start Lab</button>
        </div>
      </Card>
    </motion.div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-4"><span className="font-semibold text-slate-500">{label}</span><span className="text-right font-bold text-slate-900">{value}</span></div>;
}

function LaunchProgress({ step }: { step: number }) {
  const steps = ["Creating private lab instance", "Loading Containerlab topology template", "Starting lab nodes", "Preparing terminal access", "Running initial health check"];
  return (
    <div className="p-8">
      <div className="mx-auto max-w-2xl">
        <h3 className="text-xl font-black tracking-normal">Launching lab instance</h3>
        <div className="mt-5 space-y-3">
          {steps.map((item, index) => (
            <motion.div key={item} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ ...panelTransition, delay: index * 0.04 }}>
              {index < step ? <CheckCircle2 className="text-green-500" size={19} /> : <Clock className="text-slate-400" size={19} />}
              <span className="font-semibold text-slate-700">{item}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InstructionPanel() {
  const tasks = ["Create VLAN 10, 20, 30, and 99 on SW1.", "Assign access ports eth1-eth4 to the correct VLANs.", "Configure management SVI on VLAN 99.", "Enable SSH and disable Telnet access.", "Apply port security and verify Guest isolation."];
  return (
    <aside className="space-y-5 bg-white p-5">
      <div>
        <p className="text-xs font-black uppercase tracking-wide text-sky-600">Mission & Tasks</p>
        <h3 className="mt-1 text-lg font-black tracking-normal">Access switching readiness</h3>
        <p className="mt-2 text-sm text-slate-600">Build a secure segmented LAN for Admin, Tech, Guest, and Management hosts.</p>
      </div>
      <div>
        <p className="mb-2 text-xs font-black uppercase text-slate-400">Required tasks</p>
        <div className="space-y-2">
          {tasks.map((task) => <div key={task} className="rounded-md bg-slate-50 p-2 text-sm font-semibold text-slate-700">{task}</div>)}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-black uppercase text-slate-400">Addressing table</p>
        <div className="overflow-hidden rounded-lg border border-slate-200 text-xs">
          {[
            ["VLAN", "Host", "IP"],
            ["10", "Admin-PC", "192.168.10.10"],
            ["20", "Tech-PC", "192.168.20.10"],
            ["30", "Guest-PC", "192.168.30.10"],
            ["99", "Mgmt-Host", "192.168.99.10"],
          ].map((row, index) => (
            <div key={row.join("-")} className={`grid grid-cols-3 ${index === 0 ? "bg-slate-900 font-black text-white" : "border-t border-slate-200 bg-white text-slate-600"}`}>
              {row.map((cell) => <span key={cell} className="p-2">{cell}</span>)}
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
        <p className="text-xs font-black uppercase text-amber-700">Command hints</p>
        <p className="mt-1 text-sm text-amber-800">Use show vlan brief, show interfaces status, show port-security, and ping tests before validation.</p>
      </div>
    </aside>
  );
}

function TopologyViewer({ selected, onSelect, status, topology }: { selected: string | null; onSelect: (node: string) => void; status: LabStatus; topology?: any | null }) {
  const nodes = topology?.nodes || [
    { id: "sw1", label: "SW1", sub: "Access Switch", x: "47%", y: "45%", color: "bg-green-500", icon: Router },
    { id: "admin", label: "Admin-PC", sub: "VLAN 10 / 192.168.10.10", x: "12%", y: "16%", color: "bg-green-500", icon: Server },
    { id: "tech", label: "Tech-PC", sub: "VLAN 20 / 192.168.20.10", x: "12%", y: "73%", color: "bg-green-500", icon: Server },
    { id: "guest", label: "Guest-PC", sub: "VLAN 30 / 192.168.30.10", x: "74%", y: "16%", color: status === "validation_failed" ? "bg-red-500" : "bg-green-500", icon: Server },
    { id: "mgmt", label: "Mgmt-Host", sub: "VLAN 99 / 192.168.99.10", x: "73%", y: "73%", color: "bg-green-500", icon: Server },
  ];
  return (
    <div className="border-b border-slate-200 p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-sky-600">Graphical Topology</p>
          <h3 className="text-lg font-black tracking-normal">Containerlab topology viewer</h3>
        </div>
        <StatusBadge status={status === "validation_failed" ? "warning" : "running"} label="Nodes healthy" />
      </div>
      <div className="relative h-[360px] overflow-hidden rounded-lg border border-slate-200 bg-white">
        <TopologyLink fromX="22%" fromY="26%" toX="50%" toY="49%" label="eth1 -> eth1 / VLAN 10" />
        <TopologyLink fromX="22%" fromY="77%" toX="50%" toY="52%" label="eth1 -> eth2 / VLAN 20" />
        <TopologyLink fromX="73%" fromY="27%" toX="53%" toY="49%" label="eth1 -> eth3 / VLAN 30" />
        <TopologyLink fromX="73%" fromY="76%" toX="53%" toY="52%" label="eth1 -> eth4 / VLAN 99" />
        {nodes.map((node) => {
          const Icon = node.icon;
          return (
            <button key={node.id} onClick={() => onSelect(node.id)} className={`absolute z-10 w-40 -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-white p-3 text-left shadow-sm transition hover:shadow-md ${selected === node.id ? "border-sky-500 ring-2 ring-sky-100" : "border-slate-200"}`} style={{ left: node.x, top: node.y }}>
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${node.color}`} />
                <Icon size={16} className="text-slate-600" />
                <span className="font-black text-slate-950">{node.label}</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-slate-500">{node.sub}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TopologyLink({ fromX, fromY, toX, toY, label }: { fromX: string; fromY: string; toX: string; toY: string; label: string }) {
  return (
    <div className="absolute inset-0">
      <svg className="h-full w-full">
        <line x1={fromX} y1={fromY} x2={toX} y2={toY} stroke="#94A3B8" strokeWidth="2" strokeDasharray="6 5" />
      </svg>
      <span className="absolute rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-slate-500" style={{ left: `calc((${fromX} + ${toX}) / 2)`, top: `calc((${fromY} + ${toY}) / 2)` }}>{label}</span>
    </div>
  );
}

function TerminalPanel() {
  return (
    <div className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-sky-600">Web Terminal</p>
          <h3 className="text-lg font-black tracking-normal">Jumpbox session placeholder</h3>
        </div>
        <div className="flex gap-2">
          {["Reconnect", "Clear", "Copy output", "Download session log"].map((item) => <button key={item} className="rounded-md border border-slate-200 px-2 py-1 text-xs font-bold text-slate-600">{item}</button>)}
        </div>
      </div>
      <pre className="min-h-[210px] overflow-auto rounded-lg bg-[#030213] p-4 text-sm leading-7 text-green-300">
{`edmapra-lab@jumpbox:~$ labctl nodes
NAME       STATUS    MGMT-IP
sw1        running   172.20.20.11
admin-pc   running   172.20.20.21
tech-pc    running   172.20.20.22
guest-pc   running   172.20.20.23
mgmt-host  running   172.20.20.24

edmapra-lab@jumpbox:~$ connect sw1
sw1# show vlan brief
sw1# configure terminal`}
      </pre>
    </div>
  );
}

function RightWorkbenchPanel({ checks, summary, evidence, setEvidence, onSubmit }: { checks: ValidationCheck[]; summary: { passed: number; failed: number; warnings: number }; evidence: Record<string, boolean>; setEvidence: (evidence: Record<string, boolean>) => void; onSubmit: () => void }) {
  return (
    <aside className="space-y-5 bg-white p-5">
      <Card className="p-4 shadow-none">
        <p className="text-xs font-black uppercase text-slate-400">Lab timer</p>
        <p className="mt-1 text-3xl font-black text-slate-950">01:47:12</p>
        <p className="mt-1 text-sm text-slate-500">Expires at 2026-06-18T15:30:00Z</p>
      </Card>
      <Card className="p-4 shadow-none">
        <p className="text-xs font-black uppercase text-slate-400">Validation summary</p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-md bg-green-50 p-2"><p className="font-black text-green-700">{summary.passed}</p><p className="text-[11px] font-bold text-green-700">Passed</p></div>
          <div className="rounded-md bg-red-50 p-2"><p className="font-black text-red-700">{summary.failed}</p><p className="text-[11px] font-bold text-red-700">Failed</p></div>
          <div className="rounded-md bg-amber-50 p-2"><p className="font-black text-amber-700">{summary.warnings}</p><p className="text-[11px] font-bold text-amber-700">Warnings</p></div>
        </div>
        <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
          {checks.map((check) => (
            <div key={check.name} className="rounded-md border border-slate-200 p-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-700">{check.name}</p>
                <StatusBadge status={check.status} />
              </div>
              <p className="mt-1 text-xs text-slate-500">{check.feedback}</p>
            </div>
          ))}
        </div>
      </Card>
      <Card className="p-4 shadow-none">
        <p className="text-xs font-black uppercase text-slate-400">Evidence checklist</p>
        <div className="mt-3 space-y-2">
          {evidenceItems.map((item) => (
            <label key={item} className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
              <input type="checkbox" checked={Boolean(evidence[item])} onChange={(event) => setEvidence({ ...evidence, [item]: event.target.checked })} className="h-4 w-4 accent-sky-500" />
              {item}
            </label>
          ))}
        </div>
        <button onClick={onSubmit} className="mt-4 w-full rounded-md bg-slate-950 px-4 py-2 text-sm font-bold text-white">Submit Work</button>
      </Card>
    </aside>
  );
}

function NodeDetailDrawer({ node, onClose }: { node: string; onClose: () => void }) {
  const details: Record<string, { name: string; type: string; ip: string; vlan: string; interfaces: string }> = {
    sw1: { name: "SW1 Access Switch", type: "switch", ip: "192.168.99.2", vlan: "10, 20, 30, 99", interfaces: "eth1-eth4 access, mgmt0" },
    admin: { name: "Admin-PC", type: "host", ip: "192.168.10.10", vlan: "10", interfaces: "eth1 -> SW1 eth1" },
    tech: { name: "Tech-PC", type: "host", ip: "192.168.20.10", vlan: "20", interfaces: "eth1 -> SW1 eth2" },
    guest: { name: "Guest-PC", type: "host", ip: "192.168.30.10", vlan: "30", interfaces: "eth1 -> SW1 eth3" },
    mgmt: { name: "Mgmt-Host", type: "host", ip: "192.168.99.10", vlan: "99", interfaces: "eth1 -> SW1 eth4" },
  };
  const item = details[node];
  return (
    <motion.div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm border-l border-slate-200 bg-white p-5 shadow-xl" initial={{ x: "100%" }} animate={{ x: 0 }} transition={panelTransition}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase text-sky-600">Node detail</p>
          <h3 className="text-xl font-black tracking-normal">{item.name}</h3>
        </div>
        <button onClick={onClose} className="rounded-md p-1 text-slate-500 hover:bg-slate-100"><X size={18} /></button>
      </div>
      <div className="mt-5 space-y-3">
        <InfoRow label="Type" value={item.type} />
        <InfoRow label="Status" value="running" />
        <InfoRow label="IP" value={item.ip} />
        <InfoRow label="VLAN" value={item.vlan} />
        <InfoRow label="Interfaces" value={item.interfaces} />
        <InfoRow label="Validation" value={node === "guest" ? "failed isolation" : "passed"} />
      </div>
      <button className="mt-6 w-full rounded-md bg-sky-500 px-4 py-2 text-sm font-bold text-white">Open Console</button>
    </motion.div>
  );
}

function BackendContract() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="p-5">
        <h3 className="text-lg font-black tracking-normal">Launch API Contract</h3>
        <pre className="mt-3 overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-6 text-slate-100">
{`POST /api/nre/attempts/:attemptId/launch
{
  "attemptId": 981,
  "labInstanceName": "edmapra-nre-u42-w1-a981",
  "status": "running",
  "expiresAt": "2026-06-18T15:30:00Z",
  "terminalUrl": "/api/nre/attempts/981/terminal",
  "topology": { "nodes": [], "links": [] }
}`}
        </pre>
      </Card>
      <Card className="p-5">
        <h3 className="text-lg font-black tracking-normal">Backend Modules</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {serviceModules.map((module) => <span key={module} className="rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">{module}</span>)}
        </div>
      </Card>
      <Card className="p-5">
        <h3 className="text-lg font-black tracking-normal">Database Tables</h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {databaseTables.map((table) => <span key={table} className="rounded-md border border-slate-200 px-2 py-1 text-xs font-bold text-slate-600">{table}</span>)}
        </div>
      </Card>
    </div>
  );
}

function SimpleSectionPage({ title, icon: Icon, onNavigate }: { title: string; icon: typeof Activity; onNavigate?: (path: string) => void }) {
  return (
    <Page eyebrow="EDMAPRA NRE / Week Section" title={title} subtitle="Section prototype using mock API-shaped data and readiness-weighted progression rules.">
      <Card className="p-8">
        <Icon className="text-sky-500" size={36} />
        <h3 className="mt-4 text-xl font-black tracking-normal">{title}</h3>
        <p className="mt-2 max-w-3xl text-slate-600">This section is part of the Week 1 readiness flow. It contributes to readiness scoring, section progress, mentor review context, and week unlock logic.</p>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <MetricCard label="Status" value="Ready" sub="Available to trainee" icon={CheckCircle2} />
          <MetricCard label="API" value="/api/nre" sub="Backend namespace" icon={Database} />
          <MetricCard label="Weight" value="14%" sub="Readiness contribution" icon={BarChart3} />
        </div>
        {onNavigate ? (
          <button onClick={() => onNavigate('/nre/trainee/weeks/1')} className="mt-6 rounded-2xl bg-sky-500 px-5 py-3 text-sm font-black text-white hover:bg-sky-600">Return to Week Workspace</button>
        ) : null}
      </Card>
    </Page>
  );
}

function OperationsReport() {
  const fields = ["Network implemented", "Main devices", "VLANs created", "Security controls applied", "Verification tests", "Problems encountered", "Final status", "Recommendation"];
  return (
    <Page eyebrow="EDMAPRA NRE / Operations Report" title="Operations Report" subtitle="Structured documentation that maps directly to nre_operations_reports.">
      <Card className="p-5">
        <div className="grid gap-4 md:grid-cols-2">
          {fields.map((field) => (
            <label key={field} className="block">
              <span className="text-sm font-bold text-slate-600">{field}</span>
              <textarea className="mt-1 h-28 w-full rounded-md border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-sky-400" placeholder={`Document ${field.toLowerCase()}...`} />
            </label>
          ))}
        </div>
        <button className="mt-5 rounded-md bg-sky-500 px-4 py-2 text-sm font-bold text-white">Submit Operations Report</button>
      </Card>
    </Page>
  );
}

function EvidenceCenter() {
  return (
    <Page eyebrow="EDMAPRA NRE / Evidence" title="Evidence Submission" subtitle="Required evidence is tracked by attempt, section, status, and mentor comment.">
      <Card className="p-5">
        <div className="grid gap-3 md:grid-cols-2">
          {evidenceItems.map((item, index) => (
            <div key={item} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
              <div className="flex items-center gap-3">
                <Upload className={index < 3 ? "text-green-500" : "text-slate-400"} size={18} />
                <span className="font-semibold text-slate-700">{item}</span>
              </div>
              <StatusBadge status={index < 3 ? "uploaded" : "missing"} />
            </div>
          ))}
        </div>
      </Card>
    </Page>
  );
}

function MentorFeedback() {
  return (
    <Page eyebrow="EDMAPRA NRE / Mentor Feedback" title="Mentor Feedback Panel" subtitle="Mentor decisions update readiness scoring, correction requirements, and week unlock state.">
      <Card className="p-5">
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            ["What went well", "Your VLAN naming and addressing documentation were clear and operationally useful."],
            ["What is missing", "Guest isolation still needs correction and a verification screenshot."],
            ["Required correction", "Fix VLAN 30 assignment, rerun validation, then attach show vlan brief and ping evidence."],
          ].map(([title, body]) => (
            <div key={title} className="rounded-lg border border-slate-200 p-4">
              <h3 className="text-lg font-black tracking-normal">{title}</h3>
              <p className="mt-2 text-sm text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </Card>
    </Page>
  );
}

function AttemptsPage() {
  return (
    <Page eyebrow="EDMAPRA NRE / My Attempts" title="My Attempts" subtitle="Attempt history mirrors nre_attempts status, score, decision, and lab instance fields.">
      <Card className="overflow-hidden">
        {[
          ["981", "Week 1", "Configuration Workbench", "validation_failed", "82", "edmapra-nre-u42-w1-a981"],
          ["966", "Week 1", "Design Studio", "passed", "88", "design-only"],
          ["942", "Week 1", "Scenario Brief", "passed", "100", "brief"],
        ].map((row) => (
          <div key={row[0]} className="grid gap-3 border-b border-slate-200 p-4 last:border-b-0 md:grid-cols-6">
            {row.map((cell, index) => index === 3 ? <StatusBadge key={cell} status={cell} /> : <span key={`${cell}-${index}`} className="font-semibold text-slate-700">{cell}</span>)}
          </div>
        ))}
      </Card>
    </Page>
  );
}

function ReadinessReport() {
  return (
    <Page eyebrow="EDMAPRA NRE / Readiness Report" title="Readiness Report" subtitle="Readiness scores are category-based and can be adjusted by mentor feedback.">
      <Card className="p-5">
        <div className="grid gap-3 md:grid-cols-2">
          {readiness.map((item) => (
            <div key={item.label} className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black tracking-normal">{item.label}</h3>
                <span className="text-xl font-black">{item.score}%</span>
              </div>
              <ProgressBar value={item.score} tone={item.score < 45 ? "bg-amber-500" : "bg-green-500"} />
            </div>
          ))}
        </div>
      </Card>
    </Page>
  );
}

function MentorZone({ path }: { path: string }) {
  return (
    <Page eyebrow="EDMAPRA NRE / Mentor Zone" title={path.includes("review-queue") ? "Review Queue" : "Mentor Dashboard"} subtitle="Mentors review evidence, score rubric categories, issue decisions, and update readiness feedback.">
      <div className="grid gap-4 lg:grid-cols-[0.35fr_0.65fr]">
        <Card className="p-5">
          <h3 className="text-lg font-black tracking-normal">Pending Reviews</h3>
          <div className="mt-4 space-y-3">
            {["Jean Marc - Week 1 Configuration", "Amara Diallo - SSH Hardening", "Koffi Mensah - OSPF Incident"].map((item, index) => (
              <div key={item} className="rounded-lg border border-slate-200 p-3">
                <p className="font-bold text-slate-900">{item}</p>
                <p className="text-sm text-slate-500">Attempt #{981 - index} - submitted for mentor decision</p>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="text-lg font-black tracking-normal">Attempt Review</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {["Configuration Correctness", "Troubleshooting Logic", "Evidence Quality", "Security Awareness", "Documentation", "Professional Explanation"].map((item) => (
              <label key={item} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
                <span className="font-semibold text-slate-700">{item}</span>
                <input type="number" min="0" max="20" className="w-20 rounded-md border border-slate-200 p-2 text-right" placeholder="0" />
              </label>
            ))}
          </div>
          <textarea className="mt-4 h-32 w-full rounded-md border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-sky-400" placeholder="Mentor feedback: what went well, what is missing, required correction, readiness impact..." />
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="rounded-md bg-green-600 px-4 py-2 text-sm font-bold text-white">Approve</button>
            <button className="rounded-md bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950">Needs Correction</button>
            <button className="rounded-md bg-red-600 px-4 py-2 text-sm font-bold text-white">Fail</button>
          </div>
        </Card>
      </div>
    </Page>
  );
}

function AdminZone({ path, users, currentUser, onSetUserUnlockAll }: { path: string; users: PlatformUser[]; currentUser: PlatformUser; onSetUserUnlockAll: (userId: string, enabled: boolean) => void }) {
  const [poolStatus, setPoolStatus] = useState<any | null>(null);
  const isManager = path === "/nre/admin/containerlab-manager";

  useEffect(() => {
    if (!isManager) return;
    // load status for template 1 (MVP)
    fetch('/api/nre/admin/lab-pools/1/status').then((r) => r.json()).then((s) => setPoolStatus(s)).catch(() => setPoolStatus(null));
  }, [isManager]);
  const isUsersPage = path === "/nre/admin/users";

  return (
    <Page eyebrow="EDMAPRA NRE / Admin Zone" title={adminTitle(path)} subtitle="Admin tools are scoped to the admin role and never appear in the trainee sidebar.">
      <div className="grid gap-4 lg:grid-cols-[0.6fr_0.4fr]">
        <Card className="p-5">
          <h3 className="text-lg font-black tracking-normal">Program Builder</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {weeks.map((week) => (
              <div key={week.id} className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-black text-slate-950">Week {week.id}</p>
                  <StatusBadge status={week.status} />
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-700">{week.title}</p>
                <p className="mt-1 text-xs text-slate-500">Unlock rule: {week.unlockRequirement || "unlocked by default"}</p>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="text-lg font-black tracking-normal">API Namespace</h3>
            <div className="mt-3 max-h-72 space-y-2 overflow-auto">
              {apiRoutes.map((route) => <code key={route} className="block rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700">{route}</code>)}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="text-lg font-black tracking-normal">Containerlab Manager</h3>
            <p className="mt-2 text-sm text-slate-600">Templates, validation scripts, topology JSON paths, lab duration, and max attempts are modeled through nre_lab_templates.</p>
            {isManager && (
              <div className="mt-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">Week 1 Switching Build Lab</p>
                    <p className="text-xs text-slate-500">templateId: 1</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { fetch('/api/nre/admin/lab-pools/1/prewarm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ count: 3 }) }).then(r=>r.json()).then(()=>fetch('/api/nre/admin/lab-pools/1/status').then(r=>r.json()).then(s=>setPoolStatus(s))); }} className="rounded-md bg-sky-500 px-3 py-2 text-sm font-bold text-white">Pre-warm 3</button>
                    <button onClick={() => { fetch('/api/nre/admin/lab-pools/1/replenish', { method: 'POST' }).then(r=>r.json()).then(()=>fetch('/api/nre/admin/lab-pools/1/status').then(r=>r.json()).then(s=>setPoolStatus(s))); }} className="rounded-md border border-slate-200 px-3 py-2 text-sm font-bold">Replenish</button>
                    <button onClick={() => { fetch('/api/nre/admin/lab-pools/1/health-check', { method: 'POST' }).then(()=>fetch('/api/nre/admin/lab-pools/1/status').then(r=>r.json()).then(s=>setPoolStatus(s))); }} className="rounded-md border border-slate-200 px-3 py-2 text-sm font-bold">Health Check</button>
                    <button onClick={() => { fetch('/api/nre/admin/lab-pools/1/destroy-idle', { method: 'POST' }).then(r=>r.json()).then(()=>fetch('/api/nre/admin/lab-pools/1/status').then(r=>r.json()).then(s=>setPoolStatus(s))); }} className="rounded-md border border-red-200 px-3 py-2 text-sm font-bold text-red-600">Destroy Idle</button>
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-sm font-semibold">Pool status</p>
                  {poolStatus ? (
                    <div className="mt-2 text-sm">
                      <div>Ready: <strong>{poolStatus.ready}</strong></div>
                      <div>Active: <strong>{poolStatus.active}</strong></div>
                      <div>Preparing: <strong>{poolStatus.preparing}</strong></div>
                      <div>Failed: <strong>{poolStatus.failed}</strong></div>
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">Loading...</p>
                  )}
                </div>
              </div>
            )}
          </Card>

          {isUsersPage && (
            <Card className="p-5">
              <h3 className="text-lg font-black tracking-normal">Users & Unlock Controls</h3>
              <p className="mt-2 text-sm text-slate-600">Toggle "Unlock all" to enable full content access for a specific user.</p>
              <div className="mt-4 space-y-3">
                {users.map((u) => (
                  <div key={u.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
                    <div>
                      <p className="font-black text-slate-950">{u.name} <span className="ml-2 text-xs font-semibold text-slate-500">({u.role})</span></p>
                      <p className="text-sm text-slate-500">{u.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={u.unlockAll ? "running" : u.role} label={u.unlockAll ? "Unlock all active" : u.role} />
                      {currentUser?.role === "admin" && (
                        <button onClick={() => onSetUserUnlockAll(u.id, !u.unlockAll)} className={`rounded-md px-3 py-2 text-sm font-bold transition ${u.unlockAll ? "bg-amber-500 text-slate-900" : "bg-sky-500 text-white"}`}>
                          {u.unlockAll ? "Disable" : "Enable"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </Page>
  );
}

function adminTitle(path: string) {
  const match = roleNav.admin.find((item) => item.path === path);
  return match?.label || "Admin Dashboard";
}
