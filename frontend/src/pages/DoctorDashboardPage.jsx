import { useEffect, useState } from "react";
import { 
  Users, 
  Calendar, 
  CheckCircle, 
  Clock, 
  TrendingUp, 
  ArrowRight,
  Loader2,
  CalendarCheck
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../lib/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

export default function DoctorDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const { data } = await api.get("/doctor/stats");
        setStats(data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  const statCards = [
    { title: "Total Appointments", value: stats?.total, icon: Users, color: "bg-blue-500" },
    { title: "Pending", value: stats?.pending, icon: Clock, color: "bg-amber-500" },
    { title: "Confirmed", value: stats?.confirmed, icon: CheckCircle, color: "bg-green-500" },
    { title: "Completed", value: stats?.completed, icon: CalendarCheck, color: "bg-indigo-500" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-blue-900">Dashboard Overview</h1>
        <p className="text-slate-500 mt-1">Quick summary of your practice and upcoming schedule.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s, i) => (
          <Card key={i} className="relative overflow-hidden group hover:shadow-lg transition-all">
            <div className={`absolute top-0 right-0 h-24 w-24 -mr-8 -mt-8 rounded-full opacity-10 ${s.color}`} />
            <div className="flex items-center gap-4">
              <div className={`rounded-xl p-3 text-white ${s.color}`}>
                <s.icon size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{s.title}</p>
                <p className="text-2xl font-bold text-slate-800">{s.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="flex flex-col justify-between p-8 bg-gradient-to-br from-blue-600 to-blue-800 text-white border-none shadow-blue-200">
          <div>
            <h2 className="text-2xl font-bold mb-2">Manage Appointments</h2>
            <p className="text-blue-100 mb-6">Review patient requests, filter by date, and update status.</p>
          </div>
          <Link to="/doctor/appointments">
            <Button className="w-full bg-white text-blue-700 hover:bg-blue-50 gap-2 border-none h-12 text-base font-bold">
              View Appointments <ArrowRight size={18} />
            </Button>
          </Link>
        </Card>

        <Card className="flex flex-col justify-between p-8 bg-white border-blue-100">
          <div>
            <h2 className="text-2xl font-bold text-blue-900 mb-2">Set Availability</h2>
            <p className="text-slate-500 mb-6">Define your working hours and slots for patients to book.</p>
          </div>
          <Link to="/doctor/availability">
            <Button variant="outline" className="w-full border-blue-200 text-blue-700 hover:bg-blue-50 gap-2 h-12 text-base font-bold">
              Update Slots <Calendar size={18} />
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
