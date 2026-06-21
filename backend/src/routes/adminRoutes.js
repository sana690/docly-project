const express = require("express");
const validate = require("../middlewares/validate");
const { protect, allowRoles } = require("../middlewares/authMiddleware");
const {
  addDoctorValidation,
  uploadDoctorImage,
  addDoctor,
  updateDoctor,
  listDoctors,
  updateDoctorStatus,
  softDeleteDoctor,
  dashboardStats,
  allAppointments,
} = require("../controllers/adminController");
const {
  getSpecializations,
  addSpecialization,
  updateSpecialization,
  deleteSpecialization,
} = require("../controllers/specializationController");

const router = express.Router();

router.use(protect, allowRoles("admin"));
router.get("/dashboard-stats", dashboardStats);
router.get("/appointments", allAppointments);
router.get("/doctors", listDoctors);
router.post("/doctors", uploadDoctorImage, addDoctorValidation, validate, addDoctor);
router.patch("/doctors/:id", uploadDoctorImage, updateDoctor);
router.patch("/doctors/:id/status", updateDoctorStatus);
router.delete("/doctors/:id", softDeleteDoctor);

router.get("/specializations", getSpecializations);
router.post("/specializations", addSpecialization);
router.patch("/specializations/:id", updateSpecialization);
router.delete("/specializations/:id", deleteSpecialization);

module.exports = router;
