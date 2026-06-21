import { useEffect, useState } from "react";
import { Plus, SquarePen, FileText, Loader2, Trash2, ShieldCheck, ShieldAlert } from "lucide-react";
import api from "../lib/api";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { Link } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const initialForm = {
  name: "",
  email: "",
  specialization: "",
  gender: "male",
  qualification: "",
  experienceYears: 0,
  profileImage: null,
};

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState("");
  const [form, setForm] = useState(initialForm);
  const [previewImage, setPreviewImage] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [docRes, specRes] = await Promise.all([
        api.get("/admin/doctors"),
        api.get("/admin/specializations")
      ]);
      setDoctors(docRes.data.data);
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

  const openAddModal = () => {
    setEditingDoctorId("");
    setForm(initialForm);
    setPreviewImage("");
    setError("");
    setShowModal(true);
  };

  const openEditModal = (doc) => {
    setEditingDoctorId(doc._id);
    setForm({
      name: doc.name || "",
      email: doc.email || "",
      specialization: doc.profile?.specialization || "",
      gender: doc.profile?.gender || "male",
      qualification: doc.profile?.qualification || "",
      experienceYears: doc.profile?.experienceYears || 0,
      profileImage: null,
    });
    setPreviewImage(doc.profile?.profileImage || "");
    setError("");
    setShowModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setForm({ ...form, profileImage: file });
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const submitForm = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value !== null) fd.append(key, value);
      });

      if (editingDoctorId) {
        await api.patch(`/admin/doctors/${editingDoctorId}`, fd);
      } else {
        await api.post("/admin/doctors", fd);
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save doctor details.");
    } finally {
      setSaving(false);
    }
  };

  const toggleDoctor = async (id, isActive) => {
    try {
      await api.patch(`/admin/doctors/${id}/status`, { isActive: !isActive });
      loadData();
    } catch (err) {
      alert("Error updating status");
    }
  };

  const softDelete = async (id) => {
    if (!window.confirm("Soft delete this doctor? They will be deactivated.")) return;
    try {
      await api.delete(`/admin/doctors/${id}`);
      loadData();
    } catch (err) {
      alert("Error deleting doctor");
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    doc.text("Docly - Doctors Report", 14, 15);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);
    
    const tableData = doctors.map(d => [
      d.name,
      d.email,
      d.profile?.specialization || "N/A",
      d.profile?.gender || "N/A",
      d.isActive ? "Active" : "Inactive",
      d.isDeleted ? "Deleted" : "Available"
    ]);

    autoTable(doc, {
      startY: 30,
      head: [["Name", "Email", "Specialization", "Gender", "Status", "Account"]],
      body: tableData,
    });

    doc.save("doctors-report.pdf");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-blue-900">Manage Doctors</h1>
          <p className="text-slate-500 text-sm">Add, edit and monitor doctor accounts.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" onClick={generatePDF}>
            <FileText size={16} /> Export PDF
          </Button>
          <Button className="gap-2" onClick={openAddModal}>
            <Plus size={16} /> Add Doctor
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : doctors.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-blue-200">
            No doctors found.
          </div>
        ) : (
          doctors.map((doc) => (
            <Card key={doc._id} className="relative overflow-hidden group">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 flex-shrink-0 rounded-full bg-blue-50 border border-blue-100 overflow-hidden">
                  {doc.profile?.profileImage ? (
                    <img src={doc.profile.profileImage} alt={doc.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xl font-bold text-blue-300">
                      {doc.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-800 truncate">{doc.name}</h3>
                  <p className="text-xs text-slate-500 truncate">{doc.email}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[10px] font-bold text-blue-600 uppercase">
                      {doc.profile?.specialization || "General"}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${doc.isActive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                      {doc.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
                <div className="flex gap-1">
                  <button 
                    onClick={() => openEditModal(doc)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <SquarePen size={18} />
                  </button>
                  <button 
                    onClick={() => toggleDoctor(doc._id, doc.isActive)}
                    className={`p-2 rounded-lg transition-colors ${doc.isActive ? 'text-amber-600 hover:bg-amber-50' : 'text-green-600 hover:bg-green-50'}`}
                    title={doc.isActive ? "Deactivate" : "Activate"}
                  >
                    {doc.isActive ? <ShieldAlert size={18} /> : <ShieldCheck size={18} />}
                  </button>
                </div>
                <button 
                  onClick={() => softDelete(doc._id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </Card>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl animate-in zoom-in duration-200 my-8">
            <h3 className="text-xl font-bold text-blue-800 mb-4">
              {editingDoctorId ? "Edit Doctor Profile" : "Add New Doctor"}
            </h3>
            {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-100">{error}</p>}
            
            <form onSubmit={submitForm} className="space-y-6">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="w-full md:w-1/3 flex flex-col items-center">
                   <div className="h-32 w-32 rounded-2xl bg-blue-50 border-2 border-dashed border-blue-200 flex items-center justify-center overflow-hidden relative group">
                      {previewImage ? (
                        <img src={previewImage} className="h-full w-full object-cover" />
                      ) : (
                        <div className="text-center p-2">
                          <Plus className="mx-auto h-8 w-8 text-blue-300" />
                          <span className="text-[10px] text-blue-400 font-bold uppercase">Upload Photo</span>
                        </div>
                      )}
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="absolute inset-0 opacity-0 cursor-pointer" 
                        onChange={handleImageChange}
                      />
                   </div>
                   <p className="mt-2 text-[10px] text-slate-400 text-center italic">Supported formats: JPG, PNG, WEBP</p>
                </div>
                
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Full Name</label>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Email Address</label>
                    <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Specialization</label>
                    <select 
                      className="w-full h-10 px-3 rounded-lg border border-blue-100 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={form.specialization}
                      onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                      required
                    >
                      <option value="">Select Specialization</option>
                      {specializations.map(s => <option key={s._id} value={s.name}>{s.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Gender</label>
                    <select 
                      className="w-full h-10 px-3 rounded-lg border border-blue-100 bg-white text-sm"
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Qualification</label>
                    <Input value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} placeholder="e.g. MBBS, MD" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Experience (Years)</label>
                    <Input type="number" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)} disabled={saving}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving} className="px-8">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : (editingDoctorId ? "Update Doctor" : "Create Doctor")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
