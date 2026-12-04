import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { UserPlus, Menu, X, LayoutDashboard, User, LogOut } from "lucide-react";
import API from "../api/axios";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const fetchUser = useCallback(async () => {
    try {
      const res = await API.get("/users/current-user");
      setUser(res.data?.data ?? null);
    } catch {
      setUser(null);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (!authChecked) return;
    const hasToken = Boolean(localStorage.getItem("token"));
    if (hasToken && !user) {
      fetchUser();
    } else if (!hasToken && user) {
      setUser(null);
    }
  }, [location.pathname, authChecked, user, fetchUser]);

  useEffect(() => {
    setMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    setMobileMenuOpen(false);
    localStorage.removeItem("token");
    API.post("/users/logout").catch(() => {});
    setUser(null);
    navigate("/login");
  };

  const initials = useMemo(() => {
    if (!user?.name) return "U";
    return user.name
      .trim()
      .split(/\s+/)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }, [user?.name]);

  const handleScrollToOrNavigate = (anchor) => {
    setMobileMenuOpen(false);
    if (location.pathname === "/") {
      const el = document.getElementById(anchor);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    navigate(`/#${anchor}`);
  };

  const isActive = (path) => location.pathname === path;

  const navItemClass = (active) =>
    `px-3.5 py-1.5 rounded-lg text-[13px] select-none cursor-pointer transition-colors duration-150 ease-out ${
      active
        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-semibold"
        : "text-slate-600 font-medium border border-transparent hover:text-slate-900 hover:bg-slate-100"
    }`;

  const mobileNavItemClass = (active) =>
    `w-full text-left px-3.5 py-2.5 rounded-lg text-sm select-none cursor-pointer transition-colors duration-150 ease-out ${
      active
        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-semibold"
        : "text-slate-600 font-medium border border-transparent hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 py-3">
        {/* Left: Brand Logo */}
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-2.5 text-left cursor-pointer focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-4H9l3-6 3 6h-2v4z" />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Equi<span className="text-emerald-600">Pay</span>
          </span>
        </button>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => navigate("/")}
                className={navItemClass(isActive("/"))}
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className={navItemClass(isActive("/dashboard"))}
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => navigate("/groups")}
                className={navItemClass(
                  isActive("/groups") || location.pathname.startsWith("/groups")
                )}
              >
                Groups
              </button>
              <button
                type="button"
                onClick={() => navigate("/friends")}
                className={navItemClass(isActive("/friends"))}
              >
                Friends
              </button>
              <button
                type="button"
                onClick={() => navigate("/profile")}
                className={navItemClass(isActive("/profile"))}
              >
                Profile
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleScrollToOrNavigate("features")}
                className={navItemClass(false)}
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => handleScrollToOrNavigate("how-it-works")}
                className={navItemClass(false)}
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className={navItemClass(isActive("/dashboard"))}
              >
                Dashboard
              </button>
            </>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                className={`flex items-center gap-2.5 rounded-xl border py-1.5 pl-1.5 pr-3 text-left cursor-pointer transition-colors duration-150 ease-out ${
                  menuOpen
                    ? "border-emerald-300 bg-emerald-50/70"
                    : "border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                {user?.profilePhoto ? (
                  <img
                    src={user.profilePhoto}
                    alt={user.name || "profile"}
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-[11px] font-bold text-white">
                    {initials}
                  </div>
                )}
                <span className="max-w-[120px] truncate capitalize text-xs font-semibold text-slate-900">
                  {user?.name || "Account"}
                </span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-150 ${
                    menuOpen ? "rotate-180 text-emerald-600" : ""
                  }`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200/90 bg-white py-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.08)] z-50">
                  <div className="border-b border-slate-100 bg-slate-50/75 px-4 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Signed in as
                    </p>
                    <p className="mt-0.5 truncate capitalize text-xs font-semibold text-slate-900">
                      {user.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">{user.email}</p>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/dashboard");
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors duration-150 cursor-pointer"
                    >
                      <LayoutDashboard className="h-4 w-4 text-slate-400" />
                      <span>Dashboard Workspace</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/profile");
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors duration-150 cursor-pointer"
                    >
                      <User className="h-4 w-4 text-slate-400" />
                      <span>Profile Settings</span>
                    </button>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors duration-150 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4 text-rose-500" />
                      <span>Sign Out Account</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="inline-flex items-center justify-center h-9 px-3.5 rounded-xl bg-white text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-colors duration-150 cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => navigate("/login?register=1")}
                className="inline-flex items-center justify-center h-9 px-4 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 transition-colors duration-150 cursor-pointer"
              >
                Get Started
              </button>
            </>
          )}
        </div>

        {/* Mobile menu button toggle */}
        <div className="flex items-center gap-2 md:hidden">
          {user && (
            <button
              type="button"
              onClick={() => navigate("/friends")}
              aria-label="Friends"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <UserPlus className="h-4 w-4 text-emerald-600" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-md md:hidden">
          {user ? (
            <>
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                {user?.profilePhoto ? (
                  <img
                    src={user.profilePhoto}
                    alt={user.name || "profile"}
                    className="h-9 w-9 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate capitalize text-xs font-semibold text-slate-900">{user.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{user.email}</p>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate("/");
                  }}
                  className={mobileNavItemClass(isActive("/"))}
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate("/dashboard");
                  }}
                  className={mobileNavItemClass(isActive("/dashboard"))}
                >
                  Dashboard Workspace
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate("/groups");
                  }}
                  className={mobileNavItemClass(
                    isActive("/groups") || location.pathname.startsWith("/groups")
                  )}
                >
                  Groups Workspace
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate("/friends");
                  }}
                  className={mobileNavItemClass(isActive("/friends"))}
                >
                  Friends List
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate("/profile");
                  }}
                  className={mobileNavItemClass(isActive("/profile"))}
                >
                  Profile Settings
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 w-full rounded-xl border border-rose-200/80 bg-rose-50 px-3.5 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-100 transition-colors duration-150 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => handleScrollToOrNavigate("features")}
                className={mobileNavItemClass(false)}
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => handleScrollToOrNavigate("how-it-works")}
                className={mobileNavItemClass(false)}
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/dashboard");
                }}
                className={mobileNavItemClass(isActive("/dashboard"))}
              >
                Dashboard
              </button>
              <div className="mt-2 flex gap-2.5 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate("/login");
                  }}
                  className="flex-1 inline-flex items-center justify-center h-10 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors duration-150 cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate("/login?register=1");
                  }}
                  className="flex-1 inline-flex items-center justify-center h-10 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 transition-colors duration-150 cursor-pointer"
                >
                  Get Started
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}