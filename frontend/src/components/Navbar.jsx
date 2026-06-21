import { useState } from "react";
import { HeartPulse, LogOut, ShieldUser, Stethoscope, UserRound } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../state/AuthContext";
import Button from "./ui/Button";
import Input from "./ui/Input";
import PasswordInput from "./ui/PasswordInput";

export default function Navbar() {
  const { user, logout, updateProfile, changePassword } = useAuth();
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const onLogout = async () => {
    await logout();
    navigate("/login");
  };

  const openProfile = () => {
    setName(user?.name || "");
    setEmail(user?.email || "");
    setCurrentPassword("");
    setNewPassword("");
    setShowPasswordChange(false);
    setMsg("");
    setErr("");
    setShowProfile(true);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    try {
      if (user?.role === "patient") {
        const result = await updateProfile({ name, email });
        setMsg(result.message || "Profile updated.");
      }
      if (showPasswordChange) {
        const result = await changePassword({ currentPassword, newPassword });
        setMsg(result.message || "Password updated.");
        setCurrentPassword("");
        setNewPassword("");
        setShowPasswordChange(false);
      }
    } catch (error) {
      setErr(error.response?.data?.message || "Unable to update profile.");
    }
  };

  const location = useLocation();

  const isActive = (path) => location.pathname === path;
  const linkClass = (path) => 
    `text-sm font-bold transition-colors ${
      isActive(path) ? "text-blue-700 underline underline-offset-4 decoration-2" : "text-slate-600 hover:text-blue-700"
    }`;

  const dashboardLink = user ? `/${user.role}` : "/";

  return (
    <>
      <header className={`border-b border-blue-100 bg-white/90 backdrop-blur sticky top-0 ${showProfile ? "z-[99999]" : "z-40"}`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-6">
            <Link to={dashboardLink} className="flex items-center gap-2 text-blue-700 hover:opacity-80 transition-opacity">
              <HeartPulse size={24} />
              <span className="text-xl font-bold">Docly</span>
            </Link>
            
            {user?.role === "doctor" && (
              <nav className="hidden md:flex items-center gap-6">
                <Link to="/doctor" className={linkClass("/doctor")}>Overview</Link>
                <Link to="/doctor/appointments" className={linkClass("/doctor/appointments")}>Appointments</Link>
                <Link to="/doctor/availability" className={linkClass("/doctor/availability")}>Availability</Link>
              </nav>
            )}
          </div>
          <div className="flex items-center gap-3">
            {user && (user.role === "patient" || user.role === "doctor" || user.role === "admin") && (
              <button
                type="button"
                onClick={openProfile}
                className="group relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 hover:bg-blue-200 transition-all shadow-sm"
                title="Open profile"
              >
                <span className="flex h-full w-full items-center justify-center rounded-full border-2 border-transparent group-hover:border-blue-300 overflow-hidden">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt={user.name} className="h-full w-full object-cover" />
                  ) : (
                    user.name ? user.name.charAt(0).toUpperCase() : "?"
                  )}
                </span>
                <div className="absolute -bottom-1 -right-1 rounded-full bg-white p-0.5 shadow-sm border border-blue-100">
                  {user.role === "admin" && <ShieldUser className="text-red-500" size={12} />}
                  {user.role === "doctor" && <Stethoscope className="text-blue-600" size={12} />}
                  {user.role === "patient" && <UserRound className="text-green-600" size={12} />}
                </div>
              </button>
            )}
            {user && <span className="hidden sm:inline text-sm font-medium text-slate-700">{user.name}</span>}
            {user ? (
              <Button variant="outline" className="gap-2 text-xs sm:text-sm py-1.5" onClick={onLogout}>
                <LogOut size={16} />
                Logout
              </Button>
            ) : (
              <Link className="text-sm font-semibold text-blue-700 hover:underline" to="/login">
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      {showProfile && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in duration-200 my-auto">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-blue-800">My Profile</h3>
              <button 
                onClick={() => setShowProfile(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <LogOut size={20} className="rotate-180" />
              </button>
            </div>
            
            {msg && <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700 border border-green-100">{msg}</p>}
            {err && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700 border border-red-100">{err}</p>}
            
            <form className="space-y-4" onSubmit={saveProfile}>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Full Name
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={user?.role === "doctor" || user?.role === "admin"}
                  className={user?.role === "doctor" || user?.role === "admin" ? "bg-slate-50 cursor-not-allowed" : ""}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Email Address
                </label>
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={user?.role === "doctor" || user?.role === "admin"}
                  className={user?.role === "doctor" || user?.role === "admin" ? "bg-slate-50 cursor-not-allowed" : ""}
                />
              </div>
              
              {(user?.role === "doctor" || user?.role === "admin") && !showPasswordChange && (
                <div className="pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full border-blue-200 text-blue-700 hover:bg-blue-50"
                    onClick={() => setShowPasswordChange(true)}
                  >
                    Change Password
                  </Button>
                </div>
              )}

              {showPasswordChange && (
                <div className="space-y-4 rounded-xl border border-blue-100 bg-blue-50/30 p-4 mt-2">
                  <p className="text-xs font-bold uppercase tracking-tight text-blue-700">Security Update</p>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Current Password</label>
                    <PasswordInput
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">New Password</label>
                    <PasswordInput
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>
                  <button
                    type="button"
                    className="text-xs font-medium text-slate-500 hover:text-blue-700 underline"
                    onClick={() => setShowPasswordChange(false)}
                  >
                    Cancel password change
                  </button>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowProfile(false)} className="px-6">
                  Close
                </Button>
                {(user?.role === "patient" || showPasswordChange) && (
                  <Button type="submit" className="px-6 shadow-md shadow-blue-200">
                    Save Changes
                  </Button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
