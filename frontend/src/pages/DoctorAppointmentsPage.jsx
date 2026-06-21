import { useEffect, useState, useCallback } from "react";
import { 
  Search, 
  Calendar, 
  Filter, 
  Clock, 
  CheckCircle, 
  XCircle, 
  MoreHorizontal,
  Loader2,
  CalendarCheck,
  ChevronDown,
  AlertCircle
} from "lucide-react";
import api from "../lib/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Badge from "../components/ui/Badge";
import { formatTime12h, formatDate } from "../lib/utils";

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [filters, setFilters] = useState({
    status: "all",
    search: "",
    startDate: "",
    endDate: "",
  });

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/doctor/appointments", { params: filters });
      setAppointments(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAppointments();
    }, 300);
    return () => clearTimeout(timer);
  }, [loadAppointments]);

  const changeStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      await api.patch(`/doctor/appointments/${id}/status`, { status });
      await loadAppointments();
    } catch (err) {
      alert(err.response?.data?.message || err.message || "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const isAnyFilterActive = filters.status !== "all" || filters.search !== "" || filters.startDate !== "" || filters.endDate !== "";

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-blue-900">Manage Appointments</h1>
          <p className="text-slate-500">Track and manage your patient requests and schedule.</p>
        </div>
        {isAnyFilterActive && (
          <Button 
            variant="outline" 
            onClick={() => setFilters({ status: "all", search: "", startDate: "", endDate: "" })}
            className="border-blue-200 text-blue-700 h-10 px-4 text-xs font-bold gap-2"
          >
            <XCircle size={14} /> Clear All Filters
          </Button>
        )}
      </div>

      <Card className="p-6">
        {filters.startDate && filters.endDate && filters.startDate > filters.endDate && (
          <p className="mb-4 text-xs font-bold text-red-500 animate-pulse bg-red-50 p-2 rounded-lg border border-red-100 flex items-center gap-2">
            <AlertCircle size={14} /> Warning: "From" date should be earlier than "To" date.
          </p>
        )}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4 lg:grid-cols-5">
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <Input 
              placeholder="Search patient name or email..." 
              className="pl-10 h-11"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <select 
            className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="rejected">Rejected</option>
          </select>
          <Input 
            type="date" 
            placeholder="From Date"
            className="h-11"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          />
          <Input 
            type="date" 
            placeholder="To Date"
            className="h-11"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          />
        </div>
      </Card>

      <div className="space-y-4">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : appointments.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-20 border-dashed border-slate-200">
            <div className="h-16 w-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 mb-4">
              <Calendar size={32} />
            </div>
            <p className="text-slate-500 font-medium">No appointments found matching your filters.</p>
            <Button 
              variant="outline" 
              className="mt-4" 
              onClick={() => setFilters({ status: "all", search: "", startDate: "", endDate: "" })}
            >
              Clear Filters
            </Button>
          </Card>
        ) : (
          <div className="grid gap-4">
            {appointments.map((item) => (
              <Card key={item._id} className="hover:shadow-md transition-all border-l-4 border-l-blue-500">
                <div className="flex flex-col gap-6 md:flex-row md:items-center">
                  <div className="flex flex-1 items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-lg shadow-sm border border-blue-100">
                      {item.patient?.name?.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-lg leading-tight">{item.patient?.name}</h3>
                      <p className="text-sm text-slate-500">{item.patient?.email}</p>
                    </div>
                  </div>

                  <div className="flex gap-8 px-2">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-tight mb-1">Date</span>
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                        <Calendar size={14} className="text-blue-500" /> {formatDate(item.date)}
                      </div>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-tight mb-1">Time</span>
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                        <Clock size={14} className="text-blue-500" /> {formatTime12h(item.time)} - {formatTime12h(item.endTime)}
                      </div>
                    </div>
                  </div>

                  <div className="min-w-[100px] flex items-center justify-center">
                    <Badge value={item.status} />
                  </div>

                  <div className="flex flex-wrap gap-2 md:min-w-[280px] justify-end">
                    {updatingId === item._id ? (
                      <div className="flex h-9 w-full items-center justify-center bg-blue-50 rounded-xl">
                        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                      </div>
                    ) : (
                      <>
                        {item.status === "pending" && (
                          <>
                            <Button 
                              onClick={() => changeStatus(item._id, "confirmed")} 
                              className="h-9 text-xs px-4 bg-green-600 hover:bg-green-700 gap-1.5"
                            >
                              <CheckCircle size={14} /> Confirm
                            </Button>
                            <Button 
                              variant="danger" 
                              onClick={() => changeStatus(item._id, "rejected")} 
                              className="h-9 text-xs px-4 gap-1.5"
                            >
                              <XCircle size={14} /> Reject
                            </Button>
                          </>
                        )}
                        {item.status === "confirmed" && (
                          <Button 
                            variant="outline" 
                            onClick={() => changeStatus(item._id, "completed")} 
                            className="h-9 text-xs px-4 border-blue-200 text-blue-700 hover:bg-blue-50 gap-1.5"
                          >
                            <CalendarCheck size={14} /> Mark Completed
                          </Button>
                        )}
                        {item.status === "rejected" && (
                           <span className="text-xs italic text-slate-400 font-medium">Rejected - Settled</span>
                        )}
                      </>
                    )}
                  </div>
                </div>
                {item.notes && (
                  <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Reason / Notes:</p>
                    <p className="text-sm text-slate-600 italic">"{item.notes}"</p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
