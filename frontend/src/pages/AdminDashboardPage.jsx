import { useEffect, useState } from "react";
import { BarChart3, Users, Calendar, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../lib/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({});

  const load = async () => {
    const [statsRes] = await Promise.all([api.get("/admin/dashboard-stats")]);
    setStats(statsRes.data.data);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-blue-800">
          <BarChart3 size={20} /> Appointment Overview
        </h2>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {["total", "pending", "confirmed", "rejected", "cancelled", "completed"].map((k) => (
            <div key={k} className="rounded-lg border border-blue-100 bg-blue-50 p-3">
              <p className="text-xs uppercase text-slate-500">{k}</p>
              <p className="text-2xl font-bold text-blue-800">{stats[k] || 0}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-blue-800">
          <Users size={20} /> Doctor Management
        </h2>
        <p className="mb-4 text-sm text-slate-600">
          Open the dedicated doctors page to add, edit, activate/deactivate, and soft delete doctors.
        </p>
        <Link to="/admin/doctors">
          <Button>Go to Manage Doctors</Button>
        </Link>
      </Card>

      <Card>
        <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-blue-800">
          <Calendar size={20} /> Appointment Monitoring
        </h2>
        <p className="mb-4 text-sm text-slate-600">
          Monitor all appointments across the system. Filter by date, doctor, and status.
        </p>
        <Link to="/admin/appointments">
          <Button variant="outline" className="border-blue-200 text-blue-700 hover:bg-blue-50">
            Monitor Appointments
          </Button>
        </Link>
      </Card>

      <Card>
        <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-blue-800">
          <ShieldCheck size={20} /> Specialization Management
        </h2>
        <p className="mb-4 text-sm text-slate-600">
          Manage the list of medical specializations. Add, edit, or remove specialties available in the clinic.
        </p>
        <Link to="/admin/specializations">
          <Button variant="outline" className="border-blue-200 text-blue-700 hover:bg-blue-50">
            Manage Specializations
          </Button>
        </Link>
      </Card>
    </div>
  );
}
