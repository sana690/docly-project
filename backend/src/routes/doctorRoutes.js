const express = require("express");
const validate = require("../middlewares/validate");
const { protect, allowRoles } = require("../middlewares/authMiddleware");
const {
  availabilityValidation,
  decisionValidation,
  dashboardStats,
  myAppointments,
  updateDecision,
  setAvailability,
  getProfile,
} = require("../controllers/doctorController");

const router = express.Router();

router.use(protect, allowRoles("doctor"));
router.get("/stats", dashboardStats);
router.get("/profile", getProfile);
router.get("/appointments", myAppointments);
router.patch("/appointments/:id/status", decisionValidation, validate, updateDecision);
router.put("/availability", availabilityValidation, validate, setAvailability);

module.exports = router;
