import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Links depend on who is logged in.
function buildLinks(role) {
  const links = [{ to: "/", label: "Events", end: true }];
  if (role === "attendee") links.push({ to: "/attendee-dashboard", label: "My RSVPs" });
  if (role === "organizer") links.push({ to: "/organizer-dashboard", label: "My events" });
  return links;
}

const pillBase = "rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500";
const pillActive = "bg-slate-900 text-white";
const pillIdle = "text-slate-600 hover:bg-white hover:text-slate-900";
const outlineBtn =
  "rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500";
const darkBtn =
  "rounded-full bg-slate-900 px-4 py-1.5 text-sm font-semibold text-white hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500";

export default function Navbar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = buildLinks(role);
  const savedName = (() => {
    try {
      return localStorage.getItem("name");
    } catch {
      return null;
    }
  })();
  const displayName = user?.displayName || user?.name || savedName || user?.email || "Account";

  async function handleLogout() {
    setOpen(false);
    await logout();
    navigate("/");
  }

  const linkClass = ({ isActive }) => `${pillBase} ${isActive ? pillActive : pillIdle}`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-[#faf7f5]/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 font-semibold text-slate-900" onClick={() => setOpen(false)}>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white" aria-hidden="true">
            G
          </span>
          Gather
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 rounded-full border border-slate-200 bg-white/60 p-1 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="max-w-40 truncate text-sm text-slate-600">{displayName}</span>
              <button type="button" onClick={handleLogout} className={outlineBtn}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={outlineBtn}>Log in</Link>
              <Link to="/register" className={darkBtn}>Register</Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 md:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-slate-200 bg-[#faf7f5] px-4 py-3 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} onClick={() => setOpen(false)} className={linkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
            {user ? (
              <>
                <span className="truncate text-sm text-slate-600">{displayName}</span>
                <button type="button" onClick={handleLogout} className={outlineBtn}>Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className={outlineBtn}>Log in</Link>
                <Link to="/register" onClick={() => setOpen(false)} className={darkBtn}>Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}