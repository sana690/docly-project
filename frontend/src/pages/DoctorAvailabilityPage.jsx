import { useEffect, useState } from "react";
import { 
  Clock, 
  Calendar, 
  Trash2, 
  Plus, 
  Loader2, 
  Save,
  AlertCircle,
  Info
} from "lucide-react";
import api from "../lib/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { formatTime12h, addMinutes, formatDate } from "../lib/utils";

const todayStr = new Date().toLocaleDateString('en-CA');
const defaultRange = { startTime: "", endTime: "" };

export default function DoctorAvailabilityPage() {
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [availabilityMap, setAvailabilityMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadProfile = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/doctor/profile");
      const availabilityData = data.data?.profile?.availability;
      if (Array.isArray(availabilityData) && availabilityData.length) {
        const grouped = availabilityData.reduce((acc, slot) => {
          const date = slot.date || todayStr;
          if (!acc[date]) acc[date] = [];
          acc[date].push({ startTime: slot.startTime, endTime: slot.endTime });
          return acc;
        }, {});
        setAvailabilityMap(grouped);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const currentRanges = availabilityMap[selectedDate] || [];

  const updateRange = (rangeIndex, key, value) => {
    setAvailabilityMap((prev) => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).map((range, idx) =>
        idx === rangeIndex ? { ...range, [key]: value } : range
      ),
    }));
  };

  const addRange = () => {
    setAvailabilityMap((prev) => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), { ...defaultRange }],
    }));
  };

  const removeRange = (rangeIndex) => {
    setAvailabilityMap((prev) => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).filter((_, idx) => idx !== rangeIndex),
    }));
  };

  const addNextSlot = () => {
    const ranges = availabilityMap[selectedDate] || [];
    let nextStart = "";
    let nextEnd = "";

    if (ranges.length > 0) {
      const lastSlot = ranges[ranges.length - 1];
      if (lastSlot.endTime) {
        nextStart = addMinutes(lastSlot.endTime, 5);
        nextEnd = addMinutes(nextStart, 15);
      }
    }

    setAvailabilityMap((prev) => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), { startTime: nextStart, endTime: nextEnd }],
    }));
  };

  const saveAvailability = async () => {
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const flattened = [];
      const nowStr = new Date().toLocaleDateString('en-CA');
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      
      const datesToProcess = Object.entries(availabilityMap);
      if (datesToProcess.length === 0) {
        throw new Error("No availability data found to save.");
      }

      for (const [date, ranges] of datesToProcess) {
        if (date < nowStr) continue; // Skip past dates
        
        for (const range of ranges) {
          // Strict check for empty fields
          if (!range.startTime || !range.endTime) {
            throw new Error(`Please complete all time ranges for ${date} or remove empty rows.`);
          }
          
          const start = range.startTime.split(":").map(Number);
          const end = range.endTime.split(":").map(Number);
          const startMin = start[0] * 60 + start[1];
          const endMin = end[0] * 60 + end[1];
          const diff = endMin - startMin;
          
          if (startMin >= endMin) {
            throw new Error(`On ${date}, start time (${formatTime12h(range.startTime)}) must be earlier than end time (${formatTime12h(range.endTime)}).`);
          }

          if (diff < 15) {
            throw new Error(`On ${date}, range ${formatTime12h(range.startTime)}-${formatTime12h(range.endTime)} is less than 15 minutes.`);
          }

          // If it's today, the slot must end in the future
          if (date === nowStr && endMin <= currentMinutes) {
            throw new Error(`On ${date}, the range ${formatTime12h(range.startTime)}-${formatTime12h(range.endTime)} has already passed. Please remove or update it.`);
          }
          
          flattened.push({ date, ...range });
        }
      }
      
      if (flattened.length === 0) {
        throw new Error("At least one valid future time range is required to save availability.");
      }

      await api.put("/doctor/availability", { availability: flattened });
      setMessage("Availability updated successfully.");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Could not save availability.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-blue-900">Availability Management</h1>
        <p className="text-slate-500">Set your working hours for patients to see and book.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block tracking-wider">Choose Date</label>
            <Input 
              type="date" 
              min={todayStr} 
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setMessage("");
                setError("");
              }}
              className="h-12 text-lg font-bold border-blue-100"
            />
            <div className="mt-6 space-y-3 p-4 bg-blue-50 rounded-2xl border border-blue-100">
              <div className="flex items-start gap-2 text-xs text-blue-700">
                <Info size={16} className="mt-0.5 flex-shrink-0" />
                <p>Select a date to set your available time slots.</p>
              </div>
              <div className="flex items-start gap-2 text-xs text-blue-700">
                <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                <p>Each slot must be at least 15 minutes long.</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="min-h-[400px] flex flex-col shadow-xl border-blue-50">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-blue-900 flex items-center gap-2">
                <Clock className="text-blue-600" /> Time Ranges for {formatDate(selectedDate)}
              </h2>
              <div className="flex gap-2">
                <Button 
                  onClick={addNextSlot} 
                  variant="outline" 
                  className="h-9 px-4 border-blue-200 text-blue-700 hover:bg-blue-50 gap-2 text-xs"
                  title="Adds a 15-min slot starting 5 mins after the last one"
                >
                  <Plus size={14} /> Add Next
                </Button>
                <Button 
                  onClick={addRange} 
                  variant="outline" 
                  className="h-9 px-4 border-blue-200 text-blue-700 hover:bg-blue-50 gap-2 text-xs"
                >
                  <Plus size={14} /> Add Manual
                </Button>
              </div>
            </div>

            <div className="flex-1 space-y-4">
              {currentRanges.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="h-16 w-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 mb-4">
                    <Clock size={32} />
                  </div>
                  <p className="text-slate-500 font-medium">No slots defined for this date.</p>
                  <p className="text-xs text-slate-400 mt-1">Click 'Add Slot' to start scheduling.</p>
                </div>
              ) : (
                currentRanges.map((range, idx) => (
                  <div key={`${selectedDate}-${idx}`} className="group flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-blue-200 transition-all animate-in slide-in-from-right duration-200">
                    <div className="flex-1 grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">From</label>
                        <Input 
                          type="time" 
                          value={range.startTime}
                          onChange={(e) => updateRange(idx, "startTime", e.target.value)}
                          className="h-12 text-lg font-bold"
                        />
                        <p className="text-[10px] text-blue-500 font-bold mt-1 text-center">{formatTime12h(range.startTime)}</p>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">To</label>
                        <Input 
                          type="time" 
                          value={range.endTime}
                          onChange={(e) => updateRange(idx, "endTime", e.target.value)}
                          className="h-12 text-lg font-bold"
                        />
                        <p className="text-[10px] text-blue-500 font-bold mt-1 text-center">{formatTime12h(range.endTime)}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center min-w-[70px] bg-blue-50 rounded-xl p-2 border border-blue-100">
                      <span className="text-[10px] font-bold text-blue-400 uppercase">Duration</span>
                      <span className="text-sm font-bold text-blue-700">
                        {range.startTime && range.endTime ? (
                          (() => {
                            const diff = (range.endTime.split(":").reduce((h, m) => h * 60 + +m)) - (range.startTime.split(":").reduce((h, m) => h * 60 + +m));
                            return diff > 0 ? `${diff} min` : "Invalid";
                          })()
                        ) : "--"}
                      </span>
                    </div>

                    <button 
                      onClick={() => removeRange(idx)}
                      className="mt-4 p-3 text-red-500 hover:bg-red-50 rounded-2xl transition-colors"
                      title="Remove range"
                    >
                      <Trash2 size={24} />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col gap-4">
              {message && <p className="p-4 rounded-2xl bg-green-50 text-green-700 text-sm font-bold border border-green-100 animate-in fade-in">{message}</p>}
              {error && <p className="p-4 rounded-2xl bg-red-50 text-red-700 text-sm font-bold border border-red-100 animate-in shake duration-300">{error}</p>}
              
              <Button 
                onClick={saveAvailability} 
                disabled={saving} 
                className="h-14 rounded-2xl text-lg font-bold shadow-xl shadow-blue-200 gap-2"
              >
                {saving ? <Loader2 className="h-6 w-6 animate-spin mx-auto" /> : <><Save size={20} /> Save All Availability</>}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
