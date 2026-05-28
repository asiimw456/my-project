const mongoose = require("mongoose");

const salarySchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee"
  },
  grossSalary: Number,
  totalDeduction: Number,
  netSalary: Number,
  month: String
});

module.exports = mongoose.model("Salary", salarySchema);
