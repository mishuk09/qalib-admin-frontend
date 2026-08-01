import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const UniversalNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  if (location.pathname === "/signin" || location.pathname === "/signup") {
    return null;
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/signin");
  };

  return (
    <header className="border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <a href="/" className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
            Q
          </a>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Qalib admin Panel</h1>
            <p className="text-xs text-slate-500">Admin workspace</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default UniversalNavbar;