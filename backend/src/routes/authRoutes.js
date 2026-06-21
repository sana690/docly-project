const express = require("express");
const validate = require("../middlewares/validate");
const { protect } = require("../middlewares/authMiddleware");
const {
  registerValidation,
  loginValidation,
  forgotValidation,
  resetValidation,
  updateProfileValidation,
  changePasswordValidation,
  register,
  login,
  me,
  logout,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");
const { getSpecializations } = require("../controllers/specializationController");

const router = express.Router();

router.get("/specializations", getSpecializations);
router.post("/register", registerValidation, validate, register);
router.post("/login", loginValidation, validate, login);
router.get("/me", protect, me);
router.post("/logout", logout);
router.patch("/profile", protect, updateProfileValidation, validate, updateProfile);
router.patch("/change-password", protect, changePasswordValidation, validate, changePassword);
router.post("/forgot-password", forgotValidation, validate, forgotPassword);
router.post("/reset-password/:token", resetValidation, validate, resetPassword);

module.exports = router;
