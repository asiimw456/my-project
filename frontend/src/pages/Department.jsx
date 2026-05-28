import { useState, useEffect } from "react";
import api from "../api/axios";
import Layout from "../components/Layout";

export default function Department() {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({ departmentCode: "", departmentName: "", grossSalary: "", totalDeduction: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const presets = [
    { departmentCode: "CW", departmentName: "Carwash", grossSalary: 300000, totalDeduction: 20000 },
    { departmentCode: "ST", departmentName: "Stock", grossSalary: 200000, totalDeduction: 5000 },
    { departmentCode: "MC", departmentName: "Mechanic", grossSalary: 450000, totalDeduction: 40000 },
    { departmentCode: "ADMS", departmentName: "Administration Staff", grossSalary: 600000, totalDeduction: 70000 },
  ];

  const load = async () => {
    const res = await api.get("/departments");
    setDepartments(res.data);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/departments", { ...form, grossSalary: Number(form.grossSalary), totalDeduction: Number(form.totalDeduction) });
      setMsg({ type: "success", text: "Department added successfully!" });
      setForm({ departmentCode: "", departmentName: "", grossSalary: "", totalDeduction: "" });
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Error adding department" });
    } finally {
      setLoading(false);
      setTimeout(() => setMsg(null), 3000);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this department?")) return;
    await api.delete(`/departments/${id}`);
    load();
  };

  const seedPreset = async (preset) => {
    try {
      await api.post("/departments", preset);
      setMsg({ type: "success", text: `${preset.departmentName} added!` });
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Already exists" });
    }
    setTimeout(() => setMsg(null), 3000);
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-gray-800">🏢 Departments</h1>
        <p className="text-gray-500 text-sm mt-1">Manage department records and salary structures</p>
      </div>

      {msg && (
        <div className={`mb-4 px-4 py-3 rounded-lg text-sm font-medium ${msg.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
          {msg.type === "success" ? "✅" : "❌"} {msg.text}
        </div>
      )}

      {/* Quick Seed */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mb-6">
        <h2 className="text-sm font-bold text-blue-700 mb-3">⚡ Quick Add Preset Departments</h2>
        <div className="flex flex-wrap gap-2">
          {presets.map(p => (
            <button key={p.departmentCode} onClick={() => seedPreset(p)}
              className="bg-white border border-blue-300 text-blue-700 hover:bg-blue-600 hover:text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
              + {p.departmentName}
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-2xl shadow-md p-6 mb-8">
        <h2 className="text-lg font-bold text-gray-700 mb-5 border-b pb-3">➕ Add New Department</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: "Department Code", key: "departmentCode", placeholder: "e.g. CW" },
            { label: "Department Name", key: "departmentName", placeholder: "e.g. Carwash" },
            { label: "Gross Salary (RWF)", key: "grossSalary", placeholder: "e.g. 300000" },
            { label: "Total Deduction (RWF)", key: "totalDeduction", placeholder: "e.g. 20000" },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
              <input
                type={["grossSalary", "totalDeduction"].includes(key) ? "number" : "text"}
                placeholder={placeholder}
                value={form[key]}
                onChange={e => setForm({ ...form, [key]: e.target.value })}
                required
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          ))}

          {/* Net preview */}
          {form.grossSalary && form.totalDeduction && (
            <div className="sm:col-span-2 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 text-sm text-emerald-700 font-medium">
              💡 Net Salary Preview: <strong>{(Number(form.grossSalary) - Number(form.totalDeduction)).toLocaleString()} RWF</strong>
            </div>
          )}

          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-2.5 rounded-lg font-semibold text-sm transition-colors disabled:opacity-60 flex items-center gap-2">
              {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> : "💾"}
              {loading ? "Saving..." : "Save Department"}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-lg font-bold text-gray-700 mb-4 border-b pb-3">📋 Department List ({departments.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase text-xs">
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">Code</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-right">Gross Salary</th>
                <th className="px-4 py-3 text-right">Total Deduction</th>
                <th className="px-4 py-3 text-right">Net Salary</th>
                <th className="px-4 py-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {departments.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">No departments yet. Use Quick Add above.</td></tr>
              ) : departments.map((d, i) => (
                <tr key={d._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                  <td className="px-4 py-3">
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-bold">{d.departmentCode}</span>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-800">{d.departmentName}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{d.grossSalary?.toLocaleString()} RWF</td>
                  <td className="px-4 py-3 text-right text-red-500 font-medium">- {d.totalDeduction?.toLocaleString()} RWF</td>
                  <td className="px-4 py-3 text-right text-emerald-600 font-bold">
                    {(d.grossSalary - d.totalDeduction)?.toLocaleString()} RWF
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(d._id)}
                      className="bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1 rounded-lg text-xs font-semibold transition-colors">
                      🗑 Delete
                    </button>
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
