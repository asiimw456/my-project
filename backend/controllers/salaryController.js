const Salary = require("../models/Salary");

exports.createSalary = async (req, res) => {
  try {
    const { employee, grossSalary, totalDeduction, month } = req.body;
    const netSalary = Number(grossSalary) - Number(totalDeduction);
    const salary = await Salary.create({ employee, grossSalary, totalDeduction, netSalary, month });
    res.json(salary);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getSalaries = async (req, res) => {
  try {
    const salaries = await Salary.find().populate({
      path: "employee",
      populate: { path: "department" }
    });
    res.json(salaries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateSalary = async (req, res) => {
  try {
    const { grossSalary, totalDeduction } = req.body;
    const netSalary = Number(grossSalary) - Number(totalDeduction);
    const updated = await Salary.findByIdAndUpdate(
      req.params.id,
      { ...req.body, netSalary },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteSalary = async (req, res) => {
  try {
    await Salary.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
