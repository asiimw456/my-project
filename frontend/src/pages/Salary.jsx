import { useState, useEffect } from "react";
import api from "../api/axios";
import Layout from "../components/Layout";

export default function Salary() {
  const [salaries, setSalaries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ employee: "", grossSalary: "", totalDeduction: "", month: "" });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const load = async () => {
    const [salRes, empRes] = await Promise.all([api.get("/salaries"), api.get("/employees")]);
    setSalaries(salRes.data);
    setEmployees(empRes.data);
  };

  useEffect(() => { load(); }, []);

  // Auto-fill salary from department when employee is selected
  const handleEmployeeChange = (empId) => {
    const emp = employees.find(e => e._id === empId);
    if (emp?.department) {
      setForm(f => ({
        ...f,
        employee: empId,
        grossSalary: emp.department.grossSalary || "",
        totalDeduction: emp.department.totalDeduction || "",
      }));
    } else {
      setForm(f => ({ ...f, employee: empId }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, grossSalary: Number(form.grossSalary), totalDeduction: Number(form.totalDeduction) };
      if (editId) {
        await api.put(`/salaries/${editId}`, payload);
        setMsg({ type: "success", text: "Salary updated successfully!" });
        setEditId(null);
      } else {
        await api.post("/salaries", payload);
        setMsg({ type: "success", text: "Salary record added!" });
      }
      setForm({ employee: "", grossSalary: "", totalDeduction: "", month: "" });
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Error saving salary" });
    } finally {
      setLoading(false);
      setTimeout(() => setMsg(null), 3000);
    }
  };

  const handleEdit = (s) => {
    setEditId(s._id);
    setForm({ employee: s.employee?._id || "", grossSalary: s.grossSalary, totalDeduction: s.totalDeduction, month: s.month });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this salary record?")) return;
    await api.delete(`/salaries/${id}`);
    load();
  };

  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-gray-800">💰 Salary Management</h1>
        <p className="text-gray-500 text-sm mt-1">Add, update and delete employee salary records</p>
      </div>

      {msg && (
        <div className={`mb-4 px-4 py-3 rounded-lg text-sm font-medium ${msg.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
          {msg.type === "success" ? "✅" : "❌"} {msg.text}
        </div>
      )}

      {/* Form */}
      <div className="bg-white rounded-2xl shadow-md p-6 mb-8">
        <h2 className="text-lg font-bold text-gray-700 mb-5 border-b pb-3">
          {editId ? "✏️ Edit Salary Record" : "➕ Add Salary Record"}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Employee */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Employee</label>
            <select value={form.employee} onChange={e => handleEmployeeChange(e.target.value)} required
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400">
              <option value="">Select Employee</option>
              {employees.map(emp => (
                <option key={emp._id} value={emp._id}>{emp.firstName} {emp.lastName}</option>
              ))}
            </select>
          </div>

          {/* Month */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Month</label>
            <select value={form.month} onChange={e => setForm({ ...form, month: e.target.value })} required
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400">
              <option value="">Select Month</option>
              {months.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          {/* Gross */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Gross Salary (RWF)</label>
            <input type="number" placeholder="e.g. 300000" value={form.grossSalary}
              onChange={e => setForm({ ...form, grossSalary: e.target.value })} required
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
          </div>

          {/* Deduction */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Total Deduction (RWF)</label>
            <input type="number" placeholder="e.g. 20000" value={form.totalDeduction}
              onChange={e => setForm({ ...form, totalDeduction: e.target.value })} required
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
          </div>

          {/* Net preview */}
          {form.grossSalary && form.totalDeduction && (
            <div className="sm:col-span-2 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 text-sm text-emerald-700 font-medium">
              💡 Net Salary: <strong>{(Number(form.grossSalary) - Number(form.totalDeduction)).toLocaleString()} RWF</strong>
            </div>
          )}

          <div className="sm:col-span-2 flex gap-3 justify-end">
            {editId && (
              <button type="button" onClick={() => { setEditId(null); setForm({ employee: "", grossSalary: "", totalDeduction: "", month: "" }); }}
                className="border border-gray-300 text-gray-600 hover:bg-gray-50 px-6 py-2.5 rounded-lg font-semibold text-sm transition-colors">
                Cancel
              </button>
            )}
            <button type="submit" disabled={loading}
              className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-2.5 rounded-lg font-semibold text-sm transition-colors disabled:opacity-60 flex items-center gap-2">
              {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> : "💾"}
              {loading ? "Saving..." : editId ? "Update" : "Save Salary"}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-lg font-bold text-gray-700 mb-4 border-b pb-3">📋 Salary Records ({salaries.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase text-xs">
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">Employee</th>
                <th className="px-4 py-3 text-left">Department</th>
                <th className="px-4 py-3 text-left">Month</th>
                <th className="px-4 py-3 text-right">Gross</th>
                <th className="px-4 py-3 text-right">Total Deduction</th>
                <th className="px-4 py-3 text-right">Net Salary</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {salaries.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-400">No salary records yet.</td></tr>
              ) : salaries.map((s, i) => (
                <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{s.employee?.firstName} {s.employee?.lastName}</td>
                  <td className="px-4 py-3">
                    <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-full text-xs font-medium">
                      {s.employee?.department?.departmentName || "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{s.month}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{s.grossSalary?.toLocaleString()} RWF</td>
                  <td className="px-4 py-3 text-right text-red-500">- {s.totalDeduction?.toLocaleString()} RWF</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-600">{s.netSalary?.toLocaleString()} RWF</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(s)}
                        className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1 rounded-lg text-xs font-semibold transition-colors">
                        ✏️ Edit
                      </button>
                      <button onClick={() => handleDelete(s._id)}
                        className="bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1 rounded-lg text-xs font-semibold transition-colors">
                        🗑 Delete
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
