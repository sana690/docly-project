import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { useAuth } from "../state/AuthContext";

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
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
      await register(form);
      navigate("/patient");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to register right now.");
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-70px)] items-center justify-center p-4 bg-slate-50">
      <div className="flex w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-blue-100">
        {/* Left Side: Form */}
        <div className="w-full p-8 lg:w-1/2 sm:p-12">
          <div className="mb-10 text-center lg:text-left">
            <h1 className="text-3xl font-extrabold text-blue-900 mb-2">Join Our Community</h1>
            <p className="text-slate-500">Create your patient account to start booking appointments with expert doctors.</p>
          </div>

          {error && (
            <div className="mb-6 rounded-2xl bg-red-50 border border-red-100 p-4 text-sm font-bold text-red-700 animate-in shake duration-300">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Full Name</label>
              <Input 
                placeholder="John Doe" 
                value={form.name} 
                onChange={(e) => setForm({ ...form, name: e.target.value })} 
                className="h-12 rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Email Address</label>
              <Input 
                placeholder="john@example.com" 
                value={form.email} 
                onChange={(e) => setForm({ ...form, email: e.target.value })} 
                className="h-12 rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Secure Password</label>
              <PasswordInput
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="h-12 rounded-xl"
              />
            </div>
            <Button className="w-full h-12 rounded-xl shadow-lg shadow-blue-100 text-lg font-bold mt-2">
              Create Account
            </Button>
          </form>

          <div className="mt-8 text-center sm:text-left">
            <p className="text-sm font-medium text-slate-500">
              Already have an account?{" "}
              <Link className="text-blue-700 font-bold hover:underline" to="/login">Sign In</Link>
            </p>
          </div>
        </div>

        {/* Right Side: Image & Branding */}
        <div className="relative hidden w-1/2 lg:block">
          <img 
            src="/register-bg.jpg" 
            alt="Stethoscope and Medical Device" 
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-blue-900/30 backdrop-blur-[1px]" />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center text-white">
            <h2 className="text-4xl font-bold mb-4 drop-shadow-md">Patient-First Healthcare</h2>
            <p className="text-lg text-blue-50 drop-shadow-md">Sign up today and get instant access to the best medical professionals in your area.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
