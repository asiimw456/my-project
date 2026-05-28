const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/salaryController");

router.post("/", ctrl.createSalary);
router.get("/", ctrl.getSalaries);
router.put("/:id", ctrl.updateSalary);
router.delete("/:id", ctrl.deleteSalary);

module.exports = router;
