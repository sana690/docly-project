import { useEffect, useState } from "react";
import { Calendar, Filter, Search, User } from "lucide-react";
import api from "../lib/api";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import { formatTime12h, formatDate } from "../lib/utils";

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [doctorId, setDoctorId] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [appRes, docRes] = await Promise.all([
        api.get("/admin/appointments", {
          params: { date, doctorId, status, search },
        }),
        api.get("/admin/doctors"),
      ]);
      setAppointments(appRes.data.data);
      setDoctors(docRes.data.data);
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [date, doctorId, status]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-blue-900">Appointment Monitoring</h1>
          <p className="text-slate-500 text-sm">Track and monitor all appointments in the system.</p>
        </div>
      </div>

      <Card className="p-4">
        <form onSubmit={handleSearch} className="grid grid-cols-1 gap-4 md:grid-cols-4 items-end">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Calendar size={12} /> Select Date
            </label>
            <Input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <User size={12} /> Filter by Doctor
            </label>
            <select 
              className="w-full h-10 px-3 rounded-lg border border-blue-100 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
            >
              <option value="">All Doctors</option>
              {doctors.map(doc => (
                <option key={doc._id} value={doc._id}>{doc.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Filter size={12} /> Status
            </label>
            <select 
              className="w-full h-10 px-3 rounded-lg border border-blue-100 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
              <option value="rejected">Rejected</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Search size={12} /> Search Patient
            </label>
            <div className="flex gap-2">
              <Input 
                placeholder="Name or email..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Button type="submit" variant="primary" className="px-4">
                <Search size={18} />
              </Button>
            </div>
          </div>
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-blue-50/50 border-b border-blue-100">
                <th className="px-6 py-4 text-xs font-bold text-blue-800 uppercase tracking-wider">Patient</th>
                <th className="px-6 py-4 text-xs font-bold text-blue-800 uppercase tracking-wider">Doctor</th>
                <th className="px-6 py-4 text-xs font-bold text-blue-800 uppercase tracking-wider">Schedule</th>
                <th className="px-6 py-4 text-xs font-bold text-blue-800 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-blue-800 uppercase tracking-wider text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                      <p className="text-sm font-medium">Loading appointments...</p>
                    </div>
                  </td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-slate-400">
                    <p className="text-sm font-medium">No appointments found for the selected criteria.</p>
                  </td>
                </tr>
              ) : (
                appointments.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">{app.patient?.name}</p>
                      <p className="text-xs text-slate-500">{app.patient?.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-700">Dr. {app.doctor?.name}</p>
                      <p className="text-xs text-slate-500">{app.doctor?.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-slate-700">{formatDate(app.date)}</span>
                        <span className="text-xs text-slate-500">
                          {formatTime12h(app.time)} {app.endTime ? `- ${formatTime12h(app.endTime)}` : ""}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge value={app.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      {app.notes ? (
                        <div className="group relative inline-block">
                          <button className="text-xs text-blue-600 font-medium hover:underline">
                            View Notes
                          </button>
                          <div className="invisible group-hover:visible absolute right-0 bottom-full mb-2 w-64 p-3 bg-white border border-blue-100 rounded-lg shadow-xl z-50 text-left">
                            <p className="text-xs font-bold text-blue-800 mb-1 underline">Patient Notes:</p>
                            <p className="text-xs text-slate-600 italic whitespace-normal">"{app.notes}"</p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-300 italic">No notes</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
