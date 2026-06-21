import { useEffect, useState } from "react";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import api from "../lib/api";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "../state/AuthContext";

export default function ForgotPasswordPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(`/${user.role}`, { replace: true });
    }
  }, [user, navigate]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border-blue-50">
        <Link 
          to="/login" 
          className="mb-4 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-700 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Login
        </Link>
        <h1 className="mb-2 text-2xl font-bold text-blue-900">Forgot Password</h1>
        <p className="mb-6 text-sm text-slate-500">Enter your email address and we'll send you a link to reset your password.</p>
        
        {message && <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700 border border-green-100">{message}</p>}
        {error && (
          <div className="mb-4 space-y-3">
             <p className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700 border border-red-100">{error}</p>
             <p className="text-sm text-slate-600">Don't have an account?</p>
             <Link to="/register">
               <Button variant="outline" className="w-full border-blue-200 text-blue-700 hover:bg-blue-50">
                 Create New Account
               </Button>
             </Link>
          </div>
        )}
        
        <form onSubmit={onSubmit} className="space-y-4">
          <Input 
            placeholder="Registered email address" 
            type="email"
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required
            disabled={loading}
          />
          <Button className="w-full h-11 shadow-lg shadow-blue-200" disabled={loading}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : "Send Reset Link"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
