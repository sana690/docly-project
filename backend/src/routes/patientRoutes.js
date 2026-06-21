const express = require("express");
const validate = require("../middlewares/validate");
const { protect, allowRoles } = require("../middlewares/authMiddleware");
const {
  bookValidation,
  browseDoctors,
  bookAppointment,
  myAppointments,
  cancelAppointment,
  getAvailableSlots,
} = require("../controllers/patientController");

const router = express.Router();

router.use(protect, allowRoles("patient"));
router.get("/doctors", browseDoctors);
router.get("/doctors/:doctorId/available-slots", getAvailableSlots);
router.post("/appointments", bookValidation, validate, bookAppointment);
router.get("/appointments", myAppointments);
router.patch("/appointments/:id/cancel", cancelAppointment);

module.exports = router;
