const express = require("express");
const router = express.Router();
const { getPayrollReport } = require("../controllers/reportController");

router.get("/", getPayrollReport);

module.exports = router;
