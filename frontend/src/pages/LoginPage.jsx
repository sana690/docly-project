import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { useAuth } from "../state/AuthContext";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      navigate(`/${user.role}`, { replace: true });
    }
  }, [user, navigate]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const result = await login(form);
      const role = result.data.user.role;
      navigate(`/${role}`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to login right now.");
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-70px)] items-center justify-center p-4 bg-slate-50">
      <div className="flex w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-blue-100">
        {/* Left Side: Image & Branding */}
        <div className="relative hidden w-1/2 lg:block">
          <img 
            src="/login-bg.jpg" 
            alt="Modern Medical Center" 
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-blue-900/40 backdrop-blur-[2px]" />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center text-white">
            <h2 className="text-4xl font-bold mb-4 drop-shadow-md">Advanced Healthcare Management</h2>
            <p className="text-lg text-blue-50 drop-shadow-md">Experience a seamless connection between patients and doctors with Docly's state-of-the-art platform.</p>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="w-full p-8 lg:w-1/2 sm:p-12">
          <div className="mb-10 text-center lg:text-left">
            <h1 className="text-3xl font-extrabold text-blue-900 mb-2">Welcome Back</h1>
            <p className="text-slate-500">Please enter your credentials to access your account.</p>
          </div>

          {error && (
            <div className="mb-6 rounded-2xl bg-red-50 border border-red-100 p-4 text-sm font-bold text-red-700 animate-in shake duration-300">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Email Address</label>
              <Input 
                placeholder="doctor@docly.com" 
                value={form.email} 
                onChange={(e) => setForm({ ...form, email: e.target.value })} 
                className="h-12 rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Password</label>
              <PasswordInput
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="h-12 rounded-xl"
              />
            </div>
            <Button className="w-full h-12 rounded-xl shadow-lg shadow-blue-100 text-lg font-bold mt-2">
              Sign In
            </Button>
          </form>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm font-medium">
            <p className="text-slate-500">
              Don't have an account?{" "}
              <Link className="text-blue-700 font-bold hover:underline" to="/register">Create one</Link>
            </p>
            <Link className="text-blue-700 font-bold hover:underline" to="/forgot-password">Forgot password?</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
