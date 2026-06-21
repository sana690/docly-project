const crypto = require("crypto");
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const { body } = require("express-validator");
const cloudinary = require("../config/cloudinary");
const User = require("../models/User");
const DoctorProfile = require("../models/DoctorProfile");
const Appointment = require("../models/Appointment");
const AppError = require("../utils/appError");
const asyncHandler = require("../utils/asyncHandler");
const { sendEmail } = require("../utils/email");

const storage = new CloudinaryStorage({
  cloudinary,
  params: { folder: "docly-doctors" },
});
const upload = multer({ storage });
const uploadDoctorImage = upload.single("profileImage");

const addDoctorValidation = [
  body("name").notEmpty().withMessage("Doctor name is required."),
  body("email").isEmail().withMessage("Valid doctor email is required."),
  body("specialization").notEmpty().withMessage("Specialization is required."),
  body("gender").isIn(["male", "female", "other"]).withMessage("Select valid gender."),
];

const addDoctor = asyncHandler(async (req, res) => {
  const { name, email, specialization, gender, qualification, experienceYears } =
    req.body;
  const existing = await User.findOne({ email });
  if (existing) throw new AppError("Doctor email already exists.", 400);

  const tempPassword = crypto.randomBytes(6).toString("base64url");
  const doctor = await User.create({
    name,
    email,
    password: tempPassword,
    role: "doctor",
    profileImage: req.file?.path || "",
  });

  await DoctorProfile.create({
    user: doctor._id,
    specialization,
    gender,
    qualification,
    experienceYears: Number(experienceYears || 0),
    profileImage: req.file?.path || "",
  });

  await sendEmail({
    to: email,
    subject: "Docly Doctor Account Created",
    html: `<p>Hello Dr. ${name},</p><p>Your Docly doctor account is ready.</p><p>Email: ${email}<br/>Temporary password: ${tempPassword}</p><p>Please login and change your password using forgot password flow if needed.</p>`,
  });

  res.status(201).json({ success: true, message: "Doctor added and email sent." });
});

const updateDoctor = asyncHandler(async (req, res) => {
  const { name, email, specialization, gender, qualification, experienceYears } = req.body;
  const doctor = await User.findById(req.params.id);
  if (!doctor || doctor.role !== "doctor") {
    throw new AppError("Doctor not found.", 404);
  }

  if (email && email !== doctor.email) {
    const existing = await User.findOne({ email, _id: { $ne: doctor._id } });
    if (existing) throw new AppError("This email is already used by another account.", 400);
    doctor.email = email;
  }
  if (name) doctor.name = name;
  if (req.file?.path) doctor.profileImage = req.file.path;
  await doctor.save();

  const profile = await DoctorProfile.findOne({ user: doctor._id });
  if (profile) {
    if (specialization) profile.specialization = specialization;
    if (gender) profile.gender = gender;
    if (qualification !== undefined) profile.qualification = qualification;
    if (experienceYears !== undefined) profile.experienceYears = Number(experienceYears);
    if (req.file?.path) profile.profileImage = req.file.path;
    await profile.save();
  }

  res.json({ success: true, message: "Doctor details updated successfully." });
});

const listDoctors = asyncHandler(async (req, res) => {
  const doctors = await User.find({ role: "doctor" }).select("-password");
  const profiles = await DoctorProfile.find().lean();
  const map = new Map(profiles.map((p) => [String(p.user), p]));
  const merged = doctors.map((d) => ({ ...d.toObject(), profile: map.get(String(d._id)) }));
  res.json({ success: true, data: merged });
});

const updateDoctorStatus = asyncHandler(async (req, res) => {
  const doctor = await User.findById(req.params.id);
  if (!doctor || doctor.role !== "doctor") {
    throw new AppError("Doctor not found.", 404);
  }

  doctor.isActive = req.body.isActive;
  await doctor.save();
  res.json({ success: true, message: "Doctor status updated." });
});

const softDeleteDoctor = asyncHandler(async (req, res) => {
  const doctor = await User.findById(req.params.id);
  if (!doctor || doctor.role !== "doctor") {
    throw new AppError("Doctor not found.", 404);
  }
  doctor.isDeleted = true;
  doctor.isActive = false;
  await doctor.save();
  res.json({ success: true, message: "Doctor deleted successfully." });
});

const dashboardStats = asyncHandler(async (req, res) => {
  const [total, pending, confirmed, rejected, cancelled, completed] =
    await Promise.all([
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: "pending" }),
      Appointment.countDocuments({ status: "confirmed" }),
      Appointment.countDocuments({ status: "rejected" }),
      Appointment.countDocuments({ status: "cancelled" }),
      Appointment.countDocuments({ status: "completed" }),
    ]);

  const appointmentsByDoctor = await Appointment.aggregate([
    {
      $group: {
        _id: "$doctor",
        total: { $sum: 1 },
        confirmed: {
          $sum: { $cond: [{ $eq: ["$status", "confirmed"] }, 1, 0] },
        },
        rejected: {
          $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] },
        },
      },
    },
  ]);

  res.json({
    success: true,
    data: { total, pending, confirmed, rejected, cancelled, completed, appointmentsByDoctor },
  });
});

const allAppointments = asyncHandler(async (req, res) => {
  const { date, doctorId, status, search } = req.query;
  let query = {};

  if (date) {
    query.date = date;
  }

  if (doctorId) {
    query.doctor = doctorId;
  }

  if (status) {
    query.status = status;
  }

  let appointments = await Appointment.find(query)
    .populate("patient", "name email")
    .populate("doctor", "name email")
    .sort({ date: 1, time: 1 });

  if (search) {
    const s = search.toLowerCase();
    appointments = appointments.filter(
      (a) =>
        a.patient?.name?.toLowerCase().includes(s) ||
        a.patient?.email?.toLowerCase().includes(s) ||
        a.doctor?.name?.toLowerCase().includes(s)
    );
  }

  res.json({ success: true, data: appointments });
});

module.exports = {
  addDoctorValidation,
  uploadDoctorImage,
  addDoctor,
  updateDoctor,
  listDoctors,
  updateDoctorStatus,
  softDeleteDoctor,
  dashboardStats,
  allAppointments,
};
