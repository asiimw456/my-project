import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../api/axios";

export default function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [stats, setStats] = useState({ employees: 0, departments: 0, salaries: 0, totalNet: 0 });
  const [form, setForm] = useState({ firstName: "", lastName: "", position: "", gender: "", telephone: "", address: "", hiredDate: "", department: "" });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      const [empRes, deptRes, salRes] = await Promise.all([
        api.get("/employees"),
        api.get("/departments"),
        api.get("/salaries"),
      ]);
      setEmployees(empRes.data);
      setDepartments(deptRes.data);
      const totalNet = salRes.data.reduce((sum, s) => sum + (s.netSalary || 0), 0);
      setStats({ employees: empRes.data.length, departments: deptRes.data.length, salaries: salRes.data.length, totalNet });
    } catch (err) { console.error(err); }
  };

  useEffect(() => { load(); }, []);

  const notify = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg(null), 3500); };

  const resetForm = () => {
    setForm({ firstName: "", lastName: "", position: "", gender: "", telephone: "", address: "", hiredDate: "", department: "" });
    setEditId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) {
        await api.put(`/employees/${editId}`, form);
        notify("success", "Employee updated successfully.");
      } else {
        await api.post("/employees", form);
        notify("success", "Employee added successfully.");
      }
      resetForm();
      load();
    } catch (err) {
      notify("error", err.response?.data?.message || "Something went wrong.");
    } finally { setLoading(false); }
  };

  const handleEdit = (emp) => {
    setForm({
      firstName: emp.firstName || "", lastName: emp.lastName || "",
      position: emp.position || "", gender: emp.gender || "",
      telephone: emp.telephone || "", address: emp.address || "",
      hiredDate: emp.hiredDate ? emp.hiredDate.substring(0, 10) : "",
      department: emp.department?._id || "",
    });
    setEditId(emp._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this employee? This cannot be undone.")) return;
    try {
      await api.delete(`/employees/${id}`);
      notify("success", "Employee deleted.");
      load();
    } catch { notify("error", "Failed to delete."); }
  };

  const statCards = [
    { label: "Total Employees", value: stats.employees, bg: "bg-indigo-600", light: "bg-indigo-100 text-indigo-600" },
    { label: "Departments", value: stats.departments, bg: "bg-teal-600", light: "bg-teal-100 text-teal-600" },
    { label: "Salary Records", value: stats.salaries, bg: "bg-amber-500", light: "bg-amber-100 text-amber-600" },
    { label: "Total Net Paid (RWF)", value: stats.totalNet.toLocaleString(), bg: "bg-rose-600", light: "bg-rose-100 text-rose-600" },
  ];

  return (
    <Layout>
      {/* Header */}
      <div className="mb-7">
        <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Employee Payroll Management System — Overview</p>
      </div>

      {/* Alert */}
      {msg && (
        <div className={`mb-5 px-4 py-3 rounded-lg text-sm font-medium flex items-center gap-2 ${
          msg.type === "success"
            ? "bg-emerald-50 border border-emerald-300 text-emerald-700"
            : "bg-red-50 border border-red-300 text-red-700"
        }`}>
          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${msg.type === "success" ? "bg-emerald-500" : "bg-red-500"}`}></span>
          {msg.text}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card) => (
          <div key={card.label} className={`${card.bg} rounded-xl p-5 text-white shadow-md`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/70">{card.label}</p>
            <p className="text-3xl font-extrabold mt-2 text-white">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Employee Management */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-8 overflow-hidden">
        {/* Section Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-indigo-600 to-indigo-500">
          <div>
            <h2 className="text-base font-bold text-white">Employee Management</h2>
            <p className="text-indigo-200 text-xs mt-0.5">{employees.length} employee{employees.length !== 1 ? "s" : ""} registered</p>
          </div>
          <button
            onClick={() => { resetForm(); setShowForm(prev => editId ? true : !prev); }}
            className={`text-sm px-4 py-2 rounded-lg font-semibold transition-all ${
              showForm && !editId
                ? "bg-white/20 text-white hover:bg-white/30"
                : "bg-white text-indigo-700 hover:bg-indigo-50 shadow"
            }`}
          >
            {showForm && !editId ? "Cancel" : "+ Add Employee"}
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="px-6 py-6 bg-indigo-50 border-b border-indigo-100">
            <h3 className="text-sm font-bold text-indigo-800 mb-4">
              {editId ? "Edit Employee Record" : "New Employee Record"}
            </h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "First Name", key: "firstName", type: "text", placeholder: "First name", required: true },
                { label: "Last Name", key: "lastName", type: "text", placeholder: "Last name", required: true },
                { label: "Position", key: "position", type: "text", placeholder: "e.g. Technician" },
                { label: "Telephone", key: "telephone", type: "text", placeholder: "e.g. 0788000000" },
                { label: "Address", key: "address", type: "text", placeholder: "e.g. Kigali" },
                { label: "Hired Date", key: "hiredDate", type: "date" },
              ].map(({ label, key, type, placeholder, required }) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{label}</label>
                  <input
                    type={type}
                    value={form[key]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    placeholder={placeholder}
                    required={required}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
                  />
                </div>
              ))}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Gender</label>
                <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 transition">
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Department</label>
                <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} required
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 transition">
                  <option value="">Select department</option>
                  {departments.map(d => (
                    <option key={d._id} value={d._id}>{d.departmentName} ({d.departmentCode})</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-4 flex gap-3 justify-end pt-1">
                <button type="button" onClick={resetForm}
                  className="px-5 py-2 rounded-lg border border-slate-300 text-slate-600 text-sm hover:bg-slate-100 transition">
                  Cancel
                </button>
                <button type="submit" disabled={loading}
                  className="px-6 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition disabled:opacity-60 flex items-center gap-2">
                  {loading && <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>}
                  {loading ? "Saving..." : editId ? "Update Employee" : "Save Employee"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold tracking-wide">
                <th className="px-5 py-3 text-left">#</th>
                <th className="px-5 py-3 text-left">Full Name</th>
                <th className="px-5 py-3 text-left">Position</th>
                <th className="px-5 py-3 text-left">Department</th>
                <th className="px-5 py-3 text-left">Gender</th>
                <th className="px-5 py-3 text-left">Telephone</th>
                <th className="px-5 py-3 text-left">Hired Date</th>
                <th className="px-5 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-400 text-sm">
                    No employees yet. Click <span className="font-semibold text-indigo-500">+ Add Employee</span> to get started.
                  </td>
                </tr>
              ) : employees.map((emp, i) => (
                <tr key={emp._id} className="hover:bg-indigo-50/40 transition-colors">
                  <td className="px-5 py-3.5 text-slate-400 text-xs">{i + 1}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {emp.firstName?.[0]}{emp.lastName?.[0]}
                      </div>
                      <span className="font-semibold text-slate-800">{emp.firstName} {emp.lastName}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{emp.position || "—"}</td>
                  <td className="px-5 py-3.5">
                    {emp.department?.departmentName
                      ? <span className="bg-teal-100 text-teal-700 text-xs font-semibold px-2.5 py-1 rounded-full">{emp.department.departmentName}</span>
                      : <span className="text-slate-400">—</span>}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{emp.gender || "—"}</td>
                  <td className="px-5 py-3.5 text-slate-600">{emp.telephone || "—"}</td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {emp.hiredDate ? new Date(emp.hiredDate).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(emp)}
                        className="text-xs bg-amber-100 text-amber-700 hover:bg-amber-200 font-semibold px-3 py-1.5 rounded-lg transition">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(emp._id)}
                        className="text-xs bg-red-100 text-red-600 hover:bg-red-200 font-semibold px-3 py-1.5 rounded-lg transition">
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

      {/* Department Payroll Summary */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-teal-600 to-teal-500">
          <h2 className="text-base font-bold text-white">Department Payroll Summary</h2>
          <p className="text-teal-200 text-xs mt-0.5">Gross salary, deductions and net pay per department</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold tracking-wide">
                <th className="px-5 py-3 text-left">Code</th>
                <th className="px-5 py-3 text-left">Department Name</th>
                <th className="px-5 py-3 text-right">Gross Salary</th>
                <th className="px-5 py-3 text-right">Total Deduction</th>
                <th className="px-5 py-3 text-right">Net Salary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {departments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-slate-400 text-sm">
                    No departments found. Go to the Department page to add them.
                  </td>
                </tr>
              ) : departments.map((d) => (
                <tr key={d._id} className="hover:bg-teal-50/40 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2.5 py-1 rounded-full">{d.departmentCode}</span>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{d.departmentName}</td>
                  <td className="px-5 py-3.5 text-right text-slate-600">{d.grossSalary?.toLocaleString()} RWF</td>
                  <td className="px-5 py-3.5 text-right text-red-500 font-medium">{d.totalDeduction?.toLocaleString()} RWF</td>
                  <td className="px-5 py-3.5 text-right">
                    <span className="bg-emerald-100 text-emerald-700 font-bold text-sm px-3 py-1 rounded-full">
                      {(d.grossSalary - d.totalDeduction)?.toLocaleString()} RWF
                    </span>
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
