const crypto = require("crypto");
const { body } = require("express-validator");
const User = require("../models/User");
const AppError = require("../utils/appError");
const asyncHandler = require("../utils/asyncHandler");
const { signToken } = require("../utils/token");
const { sendEmail } = require("../utils/email");

const registerValidation = [
  body("name").notEmpty().withMessage("Name is required."),
  body("email").isEmail().withMessage("Valid email is required."),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long."),
];

const loginValidation = [
  body("email").isEmail().withMessage("Valid email is required."),
  body("password").notEmpty().withMessage("Password is required."),
];

const forgotValidation = [
  body("email").isEmail().withMessage("Please enter a valid email."),
];

const resetValidation = [
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long."),
];

const updateProfileValidation = [
  body("name").optional().notEmpty().withMessage("Name cannot be empty."),
  body("email").optional().isEmail().withMessage("Please enter a valid email."),
];

const changePasswordValidation = [
  body("currentPassword").notEmpty().withMessage("Current password is required."),
  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters long."),
];

const setAuthCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const existingUser = await User.findOne({ email });
  if (existingUser) throw new AppError("Email is already registered.", 400);

  const user = await User.create({ name, email, password, role: "patient" });
  const token = signToken({ id: user._id });
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: "Registration successful.",
    data: { token, user: { id: user._id, name: user.name, role: user.role } },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user || !(await user.matchPassword(password))) {
    throw new AppError("Invalid email or password.", 401);
  }
  if (user.isDeleted || !user.isActive) {
    throw new AppError("Your account is not active. Contact admin.", 403);
  }

  const token = signToken({ id: user._id });
  setAuthCookie(res, token);
  res.json({
    success: true,
    message: "Login successful.",
    data: {
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    },
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie("token");
  res.json({ success: true, message: "Logged out successfully." });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError("User account not found.", 404);

  if (req.user.role === "doctor") {
    if ((name && name !== user.name) || (email && email !== user.email)) {
      throw new AppError("Doctors cannot change their name or email. Contact admin.", 403);
    }
  }

  if (email && email !== user.email) {
    const emailExists = await User.findOne({ email, _id: { $ne: user._id } });
    if (emailExists) throw new AppError("This email is already in use.", 400);
    user.email = email;
  }
  if (name) user.name = name;
  await user.save();

  res.json({
    success: true,
    message: "Profile updated successfully.",
    data: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password");

  if (!(await user.matchPassword(currentPassword))) {
    throw new AppError("Current password is incorrect.", 401);
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: "Password updated successfully." });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) throw new AppError("No account found with this email.", 404);

  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
  await user.save();

  const resetLink = `${process.env.CLIENT_URL}/reset-password/${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: "Docly Password Reset",
    html: `<p>Hello ${user.name},</p><p>Click the link below to reset your password:</p><p><a href="${resetLink}">${resetLink}</a></p><p>This link will expire in 15 minutes.</p>`,
  });

  res.json({ success: true, message: "Password reset link sent to your email." });
});

const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) throw new AppError("Reset link is invalid or expired.", 400);

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({ success: true, message: "Password reset successful." });
});

module.exports = {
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
};
