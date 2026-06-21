import { useEffect, useState } from "react";
import { Plus, Trash2, Edit3, Loader2 } from "lucide-react";
import api from "../lib/api";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

export default function AdminSpecializationPage() {
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState({ name: "", description: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/specializations");
      setSpecializations(data.data);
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
    setEditingId("");
    setForm({ name: "", description: "" });
    setError("");
    setShowModal(true);
  };

  const openEditModal = (spec) => {
    setEditingId(spec._id);
    setForm({ name: spec.name, description: spec.description || "" });
    setError("");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingId) {
        await api.patch(`/admin/specializations/${editingId}`, form);
      } else {
        await api.post("/admin/specializations", form);
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this specialization?")) return;
    try {
      await api.delete(`/admin/specializations/${id}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-blue-900">Manage Specializations</h1>
          <p className="text-slate-500 text-sm">Add or remove medical specializations available in the system.</p>
        </div>
        <Button className="gap-2" onClick={openAddModal}>
          <Plus size={16} /> Add New
        </Button>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-blue-50 border-b border-blue-100">
                  <th className="px-6 py-4 text-xs font-bold text-blue-800 uppercase">Specialization</th>
                  <th className="px-6 py-4 text-xs font-bold text-blue-800 uppercase">Description</th>
                  <th className="px-6 py-4 text-xs font-bold text-blue-800 uppercase text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {specializations.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="px-6 py-10 text-center text-slate-400">No specializations found.</td>
                  </tr>
                ) : (
                  specializations.map((spec) => (
                    <tr key={spec._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-800">{spec.name}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{spec.description || "-"}</td>
                      <td className="px-6 py-4 text-right flex justify-end gap-2">
                        <button 
                          onClick={() => openEditModal(spec)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit3 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(spec._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-blue-800 mb-4">
              {editingId ? "Edit Specialization" : "Add Specialization"}
            </h3>
            {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-100">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Name</label>
                <Input 
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Cardiology"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Description</label>
                <textarea 
                  className="w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all min-h-[100px]"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Brief description..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)} disabled={saving}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving} className="min-w-[100px]">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : (editingId ? "Save Changes" : "Add")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
