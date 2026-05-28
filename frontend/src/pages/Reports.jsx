import { useEffect, useState, useRef } from "react";
import api from "../api/axios";
import Layout from "../components/Layout";

export default function Reports() {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("");
  const printRef = useRef();

  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  useEffect(() => {
    api.get("/salaries").then(res => {
      setData(res.data);
      setFiltered(res.data);
    });
  }, []);

  useEffect(() => {
    if (selectedMonth) {
      setFiltered(data.filter(s => s.month === selectedMonth));
    } else {
      setFiltered(data);
    }
  }, [selectedMonth, data]);

  const totalGross = filtered.reduce((s, r) => s + (r.grossSalary || 0), 0);
  const totalDeduction = filtered.reduce((s, r) => s + (r.totalDeduction || 0), 0);
  const totalNet = filtered.reduce((s, r) => s + (r.netSalary || 0), 0);

  const handlePrint = () => window.print();

  return (
    <Layout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">📊 Monthly Payroll Report</h1>
          <p className="text-gray-500 text-sm mt-1">View and print employee payroll by month</p>
        </div>
        <button onClick={handlePrint}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 transition-colors print:hidden">
          🖨️ Print Report
        </button>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-2xl shadow-md p-5 mb-6 print:hidden">
        <label className="block text-xs font-semibold text-gray-600 mb-2">Filter by Month</label>
        <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}
          className="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-full sm:w-64">
          <option value="">All Months</option>
          {months.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 print:hidden">
        <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl p-5 text-white">
          <p className="text-sm text-white/80">Total Gross</p>
          <p className="text-2xl font-extrabold mt-1">{totalGross.toLocaleString()} RWF</p>
        </div>
        <div className="bg-gradient-to-br from-red-500 to-red-700 rounded-2xl p-5 text-white">
          <p className="text-sm text-white/80">Total Deduction</p>
          <p className="text-2xl font-extrabold mt-1">{totalDeduction.toLocaleString()} RWF</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-2xl p-5 text-white">
          <p className="text-sm text-white/80">Total Net Salary</p>
          <p className="text-2xl font-extrabold mt-1">{totalNet.toLocaleString()} RWF</p>
        </div>
      </div>

      {/* Printable Report */}
      <div ref={printRef} className="bg-white rounded-2xl shadow-md p-6">
        {/* Print Header */}
        <div className="hidden print:block text-center mb-6 border-b pb-4">
          <h1 className="text-2xl font-extrabold">EPMS — Employee Payroll Management System</h1>
          <p className="text-gray-600 mt-1">Monthly Payroll Report {selectedMonth ? `— ${selectedMonth}` : ""}</p>
          <p className="text-gray-400 text-sm mt-1">Generated on: {new Date().toLocaleDateString()}</p>
        </div>

        <h2 className="text-lg font-bold text-gray-700 mb-4 border-b pb-3 print:hidden">
          📋 Payroll Table {selectedMonth && <span className="text-blue-600">— {selectedMonth}</span>} ({filtered.length} records)
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-800 text-white text-xs uppercase">
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">First Name</th>
                <th className="px-4 py-3 text-left">Last Name</th>
                <th className="px-4 py-3 text-left">Position</th>
                <th className="px-4 py-3 text-left">Department</th>
                <th className="px-4 py-3 text-left">Month</th>
                <th className="px-4 py-3 text-right">Gross Salary</th>
                <th className="px-4 py-3 text-right">Total Deduction</th>
                <th className="px-4 py-3 text-right">Net Salary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-10 text-gray-400">No payroll records found.</td></tr>
              ) : filtered.map((s, i) => (
                <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{s.employee?.firstName}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{s.employee?.lastName}</td>
                  <td className="px-4 py-3 text-gray-600">{s.employee?.position || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-full text-xs font-medium print:bg-transparent print:text-black">
                      {s.employee?.department?.departmentName || "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{s.month}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{s.grossSalary?.toLocaleString()} RWF</td>
                  <td className="px-4 py-3 text-right text-red-500">- {s.totalDeduction?.toLocaleString()} RWF</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-600">{s.netSalary?.toLocaleString()} RWF</td>
                </tr>
              ))}
            </tbody>
            {/* Totals row */}
            {filtered.length > 0 && (
              <tfoot>
                <tr className="bg-gray-800 text-white font-bold text-sm">
                  <td colSpan={6} className="px-4 py-3 text-right">TOTALS</td>
                  <td className="px-4 py-3 text-right">{totalGross.toLocaleString()} RWF</td>
                  <td className="px-4 py-3 text-right text-red-300">- {totalDeduction.toLocaleString()} RWF</td>
                  <td className="px-4 py-3 text-right text-emerald-300">{totalNet.toLocaleString()} RWF</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </Layout>
  );
}
