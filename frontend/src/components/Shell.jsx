import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { BarChart3, Bug, CalendarDays, CalendarPlus, ChevronsLeft, ChevronsRight, ListChecks, LogOut, Menu, Moon, QrCode, Receipt, Scissors, Settings, Sun, UserCog, Users, Wallet } from "lucide-react";
import { useAuth } from "../lib/auth";
import { useThemeMode } from "../lib/theme";
import Logo from "./Logo";
import Avatar from "./Avatar";
import ProfileMenu from "./ProfileMenu";
import { Button, Modal } from "./ui";

// One left sidebar listing every page for the signed-in role, in a flat list (no categories).
const NAV = {
  customer: [
    { to: "/app/book", label: "Book Appointment", icon: CalendarPlus },
    { to: "/app/bookings", label: "My Bookings", icon: ListChecks },
  ],
  staff: [
    { to: "/salon/calendar", label: "Booking Calendar", icon: CalendarDays },
    { to: "/salon/new-booking", label: "New Booking", icon: CalendarPlus },
    { to: "/salon/customers", label: "Customers", icon: Users },
    { to: "/salon/salaries", label: "My Salary Slips", icon: Wallet },
  ],
  admin: [
    { to: "/salon/dashboard", label: "Sales Dashboard", icon: BarChart3 },
    { to: "/salon/calendar", label: "Booking Calendar", icon: CalendarDays },
    { to: "/salon/new-booking", label: "New Booking", icon: CalendarPlus },
    { to: "/salon/customers", label: "Customers", icon: Users },
    { to: "/salon/services", label: "Services", icon: Scissors },
    { to: "/salon/billing", label: "Billing", icon: Receipt },
    { to: "/salon/salaries", label: "Salaries", icon: Wallet },
    { to: "/salon/team", label: "Team", icon: UserCog },
    { to: "/salon/scan-qr", label: "Scan to Book QR", icon: QrCode },
    { to: "/salon/settings", label: "Salon & Email", icon: Settings },
  ],
};

// God mode: everything an admin sees, plus the developer's watch page.
NAV.developer = [...NAV.admin, { to: "/salon/developer", label: "Activity & errors", icon: Bug }];

export default function Shell() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mode, toggleMode] = useThemeMode();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  // Sidebar starts expanded; collapsing it to icons is remembered per browser.
  const [collapsed, setCollapsedState] = useState(() => { try { return localStorage.getItem("gm_sidebar") === "closed"; } catch { return false; } });
  const setCollapsed = (next) => setCollapsedState((c) => {
    const value = typeof next === "function" ? next(c) : next;
    try { localStorage.setItem("gm_sidebar", value ? "closed" : "open"); } catch { /* storage blocked */ }
    return value;
  });

  const items = NAV[user.role] || NAV.customer;
  const page = items.find((i) => pathname.startsWith(i.to)) || items[0];
  const home = items[0].to;

  const askSignOut = () => { setMobileOpen(false); setConfirmingLogout(true); };
  const signOut = () => { logout(); navigate("/"); };
  const toggleSidebar = () => (window.matchMedia("(min-width: 1024px)").matches ? setCollapsed((c) => !c) : setMobileOpen((o) => !o));

  // On desktop the sidebar can shrink to an icon strip (labels hidden, shown as tooltips); the mobile drawer is always full width.
  const label = collapsed ? "lg:hidden" : "";
  const rowBtn = `flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium text-ink-secondary hover:bg-surface-3 hover:text-ink-primary ${collapsed ? "lg:justify-center lg:px-0" : ""}`;

  return (
    <div className="flex h-full bg-surface-0 text-ink-primary">
      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)} />}

      {/* Single left navbar */}
      <aside aria-label="Main navigation" className={`${mobileOpen ? "fixed inset-y-0 left-0 z-40 flex" : "hidden lg:flex"} w-[216px] ${collapsed ? "lg:w-14" : "lg:w-[216px]"} shrink-0 flex-col border-r border-border bg-surface-1`}>
        <Link to="/" title="The Grooming Master" className={`flex items-center gap-2.5 px-3 py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink-muted ${collapsed ? "lg:justify-center lg:px-0" : ""}`}>
          <Logo variant="badge" className="h-8 w-8 shrink-0 rounded-lg" />
          <span className={`min-w-0 ${label}`}>
            <span className="block text-sm font-semibold leading-tight">The Grooming Master</span>
            <span className="block text-[10px] text-ink-muted">Luxury salon console</span>
          </span>
        </Link>

        <nav className="flex-1 space-y-1 overflow-y-auto border-t border-border px-2.5 py-3">
          {items.map(({ to, label: text, icon: Icon }) => (
            <NavLink key={to} to={to} title={text} onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium ${collapsed ? "lg:justify-center lg:px-0" : ""} ${isActive ? "bg-accent text-accent-foreground" : "text-ink-secondary hover:bg-surface-3 hover:text-ink-primary"}`}>
              <Icon size={16} className="shrink-0" /> <span className={`truncate ${label}`}>{text}</span>
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1 border-t border-border px-2.5 py-2">
          <button onClick={toggleMode} title="Toggle light / dark" className={`${rowBtn} w-full`}>
            {mode === "dark" ? <Sun size={16} className="shrink-0" /> : <Moon size={16} className="shrink-0" />} <span className={label}>{mode === "dark" ? "Light mode" : "Dark mode"}</span>
          </button>
          <button onClick={() => setCollapsed((c) => !c)} title={collapsed ? "Expand sidebar" : "Collapse sidebar"} className={`${rowBtn} hidden w-full lg:flex`}>
            {collapsed ? <ChevronsRight size={16} className="shrink-0" /> : <ChevronsLeft size={16} className="shrink-0" />} <span className={label}>Collapse</span>
          </button>
        </div>

        <div className={`flex items-center gap-2.5 border-t border-border px-4 py-2.5 text-xs text-ink-muted ${collapsed ? "lg:justify-center lg:px-0" : ""}`}>
          <Avatar user={user} size={30} />
          <div className={`min-w-0 ${label}`}>
            <div className="truncate font-medium text-ink-secondary">{user.name}</div>
            <div>{user.role === "developer" ? "Developer" : user.role === "admin" ? "Salon admin" : user.role === "staff" ? "Salon staff" : "Customer"}</div>
          </div>
        </div>
        <button onClick={askSignOut} title="Sign out" className={`flex items-center gap-2 border-t border-border px-4 py-3 text-[13px] text-ink-secondary hover:bg-surface-3 ${collapsed ? "lg:justify-center lg:px-0" : ""}`}>
          <LogOut size={14} className="shrink-0" /> <span className={label}>Logout</span>
        </button>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-[42px] shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border bg-surface-1 px-3 py-1.5 sm:flex-nowrap sm:px-4 sm:py-0">
          <button onClick={toggleSidebar} aria-label="Toggle sidebar" className="-m-1 p-1 text-ink-muted hover:text-ink-primary"><Menu size={18} /></button>
          <h1 className="min-w-0 flex-1 truncate text-[15px] font-semibold sm:flex-none">{page.label}</h1>
          <nav aria-label="Breadcrumb" className="hidden text-[11px] text-link sm:block">
            <Link to={home} className="hover:underline">Home</Link> <span className="text-ink-muted">/</span> <span>{page.label}</span>
          </nav>
          {/* Phones: the page's action buttons drop to their own row under the title (wrapper is display:contents); from sm up they sit in the bar beside the profile. */}
          <div className="contents sm:ml-auto sm:flex sm:items-center sm:gap-2">
            <div id="topbar-actions" className="order-last flex w-full flex-wrap items-center gap-2 empty:hidden sm:order-none sm:w-auto sm:flex-nowrap" />
            <div className="ml-auto sm:ml-0"><ProfileMenu user={user} onSignOut={askSignOut} /></div>
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4"><Outlet /></main>
      </div>
      {confirmingLogout && (
        <Modal title="Log out" onClose={() => setConfirmingLogout(false)}>
          <p className="text-sm text-ink-secondary">Are you sure you want to log out?</p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" autoFocus onClick={() => setConfirmingLogout(false)}>Cancel</Button>
            <Button onClick={signOut}><LogOut size={14} /> Log out</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
