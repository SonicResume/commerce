import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, UserRound, Headphones, LogOut } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";

export default function PortalLayout() {
  const navigate = useNavigate();

  const logout = async () => {
    try {
      await signOut(auth);
      navigate("/login", { replace: true });
    } catch {
      alert("Unable to sign out. Please try again.");
    }
  };

  const navStyle = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
      isActive
        ? "border-slate-900 text-slate-900"
        : "border-transparent text-slate-500 hover:text-slate-900"
    }`;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="NOAH Commerce" className="h-9 w-9 object-contain" />
            <div>
              <div className="text-xl font-bold tracking-tight text-slate-900">
                NOAH Commerce
              </div>
              <div className="text-xs text-slate-500">
                Customer Portal
              </div>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            <NavLink to="/dashboard" className={navStyle}>
              <LayoutDashboard size={18} /> Dashboard
            </NavLink>
            <NavLink to="/account" className={navStyle}>
              <UserRound size={18} /> My Account
            </NavLink>
            <NavLink to="/support" className={navStyle}>
              <Headphones size={18} /> Support
            </NavLink>
            <button onClick={logout}
              className="flex items-center gap-2 px-4 py-3 text-sm font-semibold text-slate-600 hover:text-red-700">
              <LogOut size={18} /> Sign Out
            </button>
          </nav>
        </div>
      </header>

      <main className="w-full">
        <Outlet />
      </main>
    </div>
  );
}
