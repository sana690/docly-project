import { useEffect, useState } from "react";
import { CalendarPlus2, Filter, Search, User, Clock, CheckCircle2, XCircle, AlertCircle, Loader2 } from "lucide-react";
import api from "../lib/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Badge from "../components/ui/Badge";
import { formatTime12h, formatDate } from "../lib/utils";

const todayStr = new Date().toISOString().split("T")[0];

export default function PatientDashboardPage() {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [filters, setFilters] = useState({ gender: "", specialization: "" });
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  
  // Booking Modal State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingDate, setBookingDate] = useState(todayStr);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingNotes, setBookingNotes] = useState("");
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [docRes, appRes, specRes] = await Promise.all([
        api.get("/patient/doctors", { params: filters }),
        api.get("/patient/appointments"),
        api.get("/auth/specializations")
      ]);
      setDoctors(docRes.data.data);
      setAppointments(appRes.data.data);
      setSpecializations(specRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const applyFilters = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/patient/doctors", { params: filters });
      setDoctors(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openBookingModal = (doctor) => {
    setSelectedDoctor(doctor);
    setBookingDate(todayStr);
    setSelectedSlot(null);
    setBookingNotes("");
    setBookingError("");
    setBookingSuccess("");
    setShowBookingModal(true);
    fetchSlots(doctor.id, todayStr);
  };

  const fetchSlots = async (doctorId, date) => {
    setSlotsLoading(true);
    setSelectedSlot(null);
    try {
      const { data } = await api.get(`/patient/doctors/${doctorId}/available-slots`, { params: { date } });
      setAvailableSlots(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleDateChange = (e) => {
    const date = e.target.value;
    setBookingDate(date);
    fetchSlots(selectedDoctor.id, date);
  };

  const confirmBooking = async () => {
    if (!selectedSlot) return;
    setBookingLoading(true);
    setBookingError("");
    try {
      await api.post("/patient/appointments", {
        doctorId: selectedDoctor.id,
        date: bookingDate,
        time: selectedSlot.startTime,
        notes: bookingNotes
      });
      setBookingSuccess("Appointment requested successfully!");
      setTimeout(() => {
        setShowBookingModal(false);
        loadData();
      }, 2000);
    } catch (err) {
      setBookingError(err.response?.data?.message || err.message || "Booking failed.");
    } finally {
      setBookingLoading(false);
    }
  };

  const cancelAppointment = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      await api.patch(`/patient/appointments/${id}/cancel`);
      loadData();
    } catch (err) {
      alert("Could not cancel appointment.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-blue-900">Welcome to Your Dashboard</h1>
        <p className="text-slate-500">Find doctors and manage your medical appointments.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Sidebar: Filters */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="sticky top-24">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-blue-800">
              <Filter size={18} /> Filter Doctors
            </h2>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Gender</label>
                <select 
                  className="w-full h-10 px-3 rounded-lg border border-blue-100 bg-white text-sm"
                  value={filters.gender}
                  onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
                >
                  <option value="">All Genders</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Specialization</label>
                <select 
                  className="w-full h-10 px-3 rounded-lg border border-blue-100 bg-white text-sm"
                  value={filters.specialization}
                  onChange={(e) => setFilters({ ...filters, specialization: e.target.value })}
                >
                  <option value="">All Specializations</option>
                  {specializations.map(s => <option key={s._id} value={s.name}>{s.name}</option>)}
                </select>
              </div>
              <Button className="w-full" onClick={applyFilters} disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "Search Doctors"}
              </Button>
            </div>
          </Card>
        </div>

        {/* Main Content: Doctors List & Appointments */}
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h2 className="mb-4 text-xl font-bold text-blue-900 flex items-center gap-2">
              <User size={20} /> Available Doctors
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {loading ? (
                Array(4).fill(0).map((_, i) => (
                  <div key={i} className="h-40 rounded-2xl bg-blue-50/50 animate-pulse border border-blue-100" />
                ))
              ) : doctors.length === 0 ? (
                <p className="col-span-full py-10 text-center text-slate-400 italic">No doctors match your criteria.</p>
              ) : (
                doctors.map((doc) => (
                  <Card key={doc.id} className="hover:shadow-lg transition-all border-blue-50 group">
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded-full bg-blue-100 border border-blue-200 overflow-hidden">
                        {doc.profileImage ? (
                          <img src={doc.profileImage} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xl font-bold text-blue-400">
                            {doc.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-800 truncate group-hover:text-blue-700 transition-colors cursor-pointer" onClick={() => openBookingModal(doc)}>
                          {doc.name}
                        </h3>
                        <p className="text-xs text-slate-500">{doc.specialization} • {doc.gender}</p>
                        <p className="text-[10px] text-blue-600 font-bold uppercase mt-1">{doc.experienceYears} Years Exp.</p>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      className="w-full mt-4 border-blue-100 text-blue-700 hover:bg-blue-600 hover:text-white transition-all text-xs h-9"
                      onClick={() => openBookingModal(doc)}
                    >
                      Book Appointment
                    </Button>
                  </Card>
                ))
              )}
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-bold text-blue-900 flex items-center gap-2">
              <CalendarPlus2 size={20} /> My Appointments
            </h2>
            <Card className="p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-blue-50 border-b border-blue-100">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-blue-800 uppercase">Doctor</th>
                      <th className="px-6 py-4 text-xs font-bold text-blue-800 uppercase">Schedule</th>
                      <th className="px-6 py-4 text-xs font-bold text-blue-800 uppercase">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-blue-800 uppercase text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {appointments.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="px-6 py-10 text-center text-slate-400 italic">No appointments booked yet.</td>
                      </tr>
                    ) : (
                      appointments.map((item) => (
                        <tr key={item._id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-semibold text-slate-800">{item.doctor?.name}</p>
                            <p className="text-xs text-slate-500">{item.doctor?.email}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-slate-700">{formatDate(item.date)}</span>
                              <span className="text-xs text-slate-500">{formatTime12h(item.time)} - {formatTime12h(item.endTime)}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <Badge value={item.status} />
                          </td>
                          <td className="px-6 py-4 text-right">
                            {["pending", "confirmed"].includes(item.status) && (
                              <button 
                                onClick={() => cancelAppointment(item._id)}
                                className="text-xs font-bold text-red-500 hover:underline"
                              >
                                Cancel
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-2xl animate-in zoom-in duration-200">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white">
                  <Clock size={28} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-blue-900">Book Appointment</h3>
                  <p className="text-sm text-slate-500">With <span className="font-bold text-blue-700">{selectedDoctor?.name}</span> on <span className="font-bold text-blue-700">{formatDate(bookingDate)}</span></p>
                </div>
              </div>
              <button onClick={() => setShowBookingModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <XCircle className="text-slate-400" size={24} />
              </button>
            </div>

            {bookingSuccess && (
              <div className="mb-6 p-4 rounded-2xl bg-green-50 border border-green-100 flex items-center gap-3 text-green-700 animate-in slide-in-from-top">
                <CheckCircle2 size={20} />
                <p className="text-sm font-bold">{bookingSuccess}</p>
              </div>
            )}
            
            {bookingError && (
              <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-100 flex items-center gap-3 text-red-700">
                <AlertCircle size={20} />
                <p className="text-sm font-bold">{bookingError}</p>
              </div>
            )}

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-tight">Step 1: Select Date</label>
                  <Input 
                    type="date" 
                    min={todayStr} 
                    value={bookingDate} 
                    onChange={handleDateChange}
                    className="h-12 text-base"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-tight">Step 2: Choose Time Slot</label>
                  <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {slotsLoading ? (
                      <div className="h-12 flex items-center justify-center bg-blue-50/50 rounded-xl">
                        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                      </div>
                    ) : availableSlots.length === 0 ? (
                      <div className="py-3 px-4 bg-amber-50 text-amber-700 text-xs font-medium rounded-xl border border-amber-100">
                        No available slots for this date.
                      </div>
                    ) : (
                      availableSlots.map((slot, i) => {
                        const isDisabled = slot.isBooked || slot.isPast;
                        return (
                          <button
                            key={i}
                            disabled={isDisabled}
                            onClick={() => setSelectedSlot(slot)}
                            className={`flex items-center justify-between p-4 rounded-2xl text-sm font-bold transition-all border ${
                              selectedSlot === slot 
                              ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200 ring-2 ring-blue-600 ring-offset-2' 
                              : isDisabled
                              ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed opacity-75'
                              : 'bg-white border-blue-100 text-slate-700 hover:border-blue-400 hover:bg-blue-50/30'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <Clock size={16} className={selectedSlot === slot ? "text-blue-200" : "text-blue-500"} />
                              <span>{formatTime12h(slot.startTime)} - {formatTime12h(slot.endTime)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                selectedSlot === slot ? 'bg-blue-500 text-white' : 'bg-blue-50 text-blue-600'
                              }`}>
                                {slot.duration} min
                              </span>
                              {slot.isBooked && <span className="text-[10px] text-red-500 font-bold uppercase">Booked</span>}
                              {slot.isPast && !slot.isBooked && <span className="text-[10px] text-amber-600 font-bold uppercase">Passed</span>}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-tight">Optional: Notes for Doctor</label>
                <textarea 
                  className="w-full h-24 rounded-2xl border border-blue-100 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
                  placeholder="Tell the doctor about your symptoms..."
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                />
              </div>

              <div className="flex gap-4 pt-4">
                <Button 
                  variant="outline" 
                  className="flex-1 h-12 rounded-2xl"
                  onClick={() => setShowBookingModal(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-[2] h-12 rounded-2xl shadow-xl shadow-blue-200"
                  disabled={!selectedSlot || bookingLoading}
                  onClick={confirmBooking}
                >
                  {bookingLoading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : "Confirm Appointment"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
