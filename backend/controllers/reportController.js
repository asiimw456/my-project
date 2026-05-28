const Salary = require("../models/Salary");

exports.getPayrollReport = async (req, res) => {
  try {
    const { month } = req.query;
    const filter = month ? { month } : {};
    const salaries = await Salary.find(filter).populate({
      path: "employee",
      populate: { path: "department" }
    });
    res.json(salaries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
