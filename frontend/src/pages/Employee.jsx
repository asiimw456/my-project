import { useState, useEffect } from "react";
import api from "../api/axios";
import Layout from "../components/Layout";

const emptyForm = { firstName: "", lastName: "", position: "", address: "", telephone: "", gender: "", hiredDate: "", department: "" };

export default function Employee() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const load = async () => {
    const [empRes, deptRes] = await Promise.all([api.get("/employees"), api.get("/departments")]);
    setEmployees(empRes.data);
    setDepartments(deptRes.data);
  };

  useEffect(() => { load(); }, []);

  const notify = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg(null), 3000);
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) {
        await api.put(`/employees/${editId}`, form);
        notify("success", "Employee updated successfully!");
      } else {
        await api.post("/employees", form);
        notify("success", "Employee added successfully!");
      }
      resetForm();
      load();
    } catch (err) {
      notify("error", err.response?.data?.message || "Error saving employee");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (emp) => {
    setForm({
      firstName: emp.firstName || "",
      lastName: emp.lastName || "",
      position: emp.position || "",
      address: emp.address || "",
      telephone: emp.telephone || "",
      gender: emp.gender || "",
      hiredDate: emp.hiredDate ? emp.hiredDate.substring(0, 10) : "",
      department: emp.department?._id || "",
    });
    setEditId(emp._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this employee?")) return;
    try {
      await api.delete(`/employees/${id}`);
      notify("success", "Employee deleted.");
      load();
    } catch {
      notify("error", "Failed to delete employee.");
    }
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-800">Employee Management</h1>
        <p className="text-slate-500 text-sm mt-1">Add, edit and manage employee records</p>
      </div>

      {/* Alert */}
      {msg && (
        <div className={`mb-5 px-4 py-3 rounded-lg text-sm font-medium border ${
          msg.type === "success"
            ? "bg-emerald-50 border-emerald-300 text-emerald-700"
            : "bg-red-50 border-red-300 text-red-700"
        }`}>
          {msg.text}
        </div>
      )}

      {/* Form */}
      <div className={`rounded-xl shadow-sm border mb-8 overflow-hidden ${editId ? "border-amber-300" : "border-slate-200"}`}>
        <div className={`px-6 py-4 ${editId ? "bg-gradient-to-r from-amber-500 to-amber-400" : "bg-gradient-to-r from-indigo-600 to-indigo-500"}`}>
          <h2 className="text-base font-bold text-white">
            {editId ? "Edit Employee Record" : "Add New Employee"}
          </h2>
          <p className="text-white/70 text-xs mt-0.5">
            {editId ? "Update the fields below and click Save" : "Fill in the form below to register a new employee"}
          </p>
        </div>

        <div className="bg-white px-6 py-6">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: "First Name", key: "firstName", type: "text", placeholder: "e.g. Jean", required: true },
              { label: "Last Name", key: "lastName", type: "text", placeholder: "e.g. Mutoni", required: true },
              { label: "Position", key: "position", type: "text", placeholder: "e.g. Technician" },
              { label: "Address", key: "address", type: "text", placeholder: "e.g. Kigali" },
              { label: "Telephone", key: "telephone", type: "text", placeholder: "e.g. 0788000000" },
              { label: "Hired Date", key: "hiredDate", type: "date", placeholder: "" },
            ].map(({ label, key, type, placeholder, required }) => (
              <div key={key}>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{label}</label>
                <input
                  type={type}
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={e => setForm({ ...form, [key]: e.target.value })}
                  required={required}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
                />
              </div>
            ))}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Gender</label>
              <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition">
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Department</label>
              <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} required
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition">
                <option value="">Select Department</option>
                {departments.map(d => (
                  <option key={d._id} value={d._id}>{d.departmentName} ({d.departmentCode})</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex gap-3 justify-end pt-1">
              {editId && (
                <button type="button" onClick={resetForm}
                  className="border border-slate-300 text-slate-600 hover:bg-slate-100 px-5 py-2 rounded-lg text-sm font-semibold transition">
                  Cancel
                </button>
              )}
              <button type="submit" disabled={loading}
                className={`text-white px-8 py-2 rounded-lg font-semibold text-sm transition disabled:opacity-60 flex items-center gap-2 ${
                  editId ? "bg-amber-500 hover:bg-amber-600" : "bg-indigo-600 hover:bg-indigo-700"
                }`}>
                {loading && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>}
                {loading ? "Saving..." : editId ? "Update Employee" : "Save Employee"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800">Employee List</h2>
          <span className="text-xs text-slate-500 bg-slate-100 px-3 py-1 rounded-full font-medium">{employees.length} total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase text-xs border-b border-slate-200">
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Position</th>
                <th className="px-4 py-3 text-left">Department</th>
                <th className="px-4 py-3 text-left">Gender</th>
                <th className="px-4 py-3 text-left">Telephone</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400 text-sm">
                    No employees found. Add one using the form above.
                  </td>
                </tr>
              ) : employees.map((emp, i) => (
                <tr key={emp._id}
                  className={`transition-colors ${editId === emp._id ? "bg-amber-50" : "hover:bg-slate-50"}`}>
                  <td className="px-4 py-3 text-slate-400 text-xs">{i + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                        {emp.firstName?.[0]}{emp.lastName?.[0]}
                      </div>
                      <span className="font-semibold text-slate-800">{emp.firstName} {emp.lastName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{emp.position || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="bg-teal-100 text-teal-700 px-2 py-1 rounded-full text-xs font-semibold">
                      {emp.department?.departmentName || "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{emp.gender || "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{emp.telephone || "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(emp)}
                        className="bg-amber-400 hover:bg-amber-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(emp._id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
