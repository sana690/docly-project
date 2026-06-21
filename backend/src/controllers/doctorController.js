const { body } = require("express-validator");
const Appointment = require("../models/Appointment");
const DoctorProfile = require("../models/DoctorProfile");
const User = require("../models/User");
const AppError = require("../utils/appError");
const asyncHandler = require("../utils/asyncHandler");
const { sendEmail } = require("../utils/email");
const { formatTime12h, formatDate } = require("../utils/formatters");

const toMinutes = (time) => {
  const [hours, minutes] = String(time).split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return NaN;
  return hours * 60 + minutes;
};

const isPastDate = (dateValue) => {
  const selected = new Date(dateValue);
  selected.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return selected < today;
};

const availabilityValidation = [
  body("availability").isArray().withMessage("Availability should be a list."),
];

const decisionValidation = [
  body("status")
    .isIn(["confirmed", "rejected", "completed", "cancelled"])
    .withMessage("Invalid appointment status update."),
];

const dashboardStats = asyncHandler(async (req, res) => {
  const doctorId = req.user._id;
  const total = await Appointment.countDocuments({ doctor: doctorId });
  const pending = await Appointment.countDocuments({ doctor: doctorId, status: "pending" });
  const confirmed = await Appointment.countDocuments({ doctor: doctorId, status: "confirmed" });
  const completed = await Appointment.countDocuments({ doctor: doctorId, status: "completed" });
  const cancelled = await Appointment.countDocuments({ doctor: doctorId, status: "cancelled" });

  res.json({
    success: true,
    data: { total, pending, confirmed, completed, cancelled },
  });
});

const myAppointments = asyncHandler(async (req, res) => {
  const { status, date, startDate, endDate, search } = req.query;
  const doctorId = req.user._id;

  const query = { doctor: doctorId };

  if (status && status !== "all") query.status = status;
  if (date) query.date = date;
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = startDate;
    if (endDate) query.date.$lte = endDate;
  }

  let appointments = await Appointment.find(query)
    .populate("patient", "name email")
    .sort({ date: -1, time: -1 });

  if (search) {
    const s = search.toLowerCase();
    appointments = appointments.filter(
      (a) =>
        a.patient?.name?.toLowerCase().includes(s) || a.patient?.email?.toLowerCase().includes(s)
    );
  }

  res.json({ success: true, data: appointments });
});

const updateDecision = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findOne({
    _id: req.params.id,
    doctor: req.user._id,
  }).populate("patient", "email name");
  if (!appointment) throw new AppError("Appointment not found.", 404);

  if (appointment.status === "rejected" && req.body.status === "confirmed") {
    throw new AppError("Cannot confirm a rejected appointment. Ask patient to book again.", 400);
  }

  appointment.status = req.body.status;
  if (req.body.status === "cancelled") appointment.cancelledBy = "doctor";
  await appointment.save();

  await sendEmail({
    to: appointment.patient.email,
    subject: "Docly Appointment Status Updated",
    html: `<p>Hello ${appointment.patient.name},</p><p>Your appointment on ${formatDate(appointment.date)} at ${formatTime12h(appointment.time)} is now <strong>${appointment.status}</strong>.</p>`,
  });

  res.json({ success: true, message: `Appointment ${appointment.status}.` });
});

const setAvailability = asyncHandler(async (req, res) => {
  const profile = await DoctorProfile.findOne({ user: req.user._id });
  if (!profile) throw new AppError("Doctor profile not found.", 404);
  
  const availability = req.body.availability || [];
  if (availability.length === 0) {
    throw new AppError("At least one time range is required to save availability.", 400);
  }

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const todayStr = `${year}-${month}-${day}`;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const seen = new Set();
  const rangesByDate = {};

  for (const slot of availability) {
    if (!slot.date || !slot.startTime || !slot.endTime) {
      throw new AppError("Each availability slot must have date, start time, and end time.", 400);
    }
    
    // Date check
    if (slot.date < todayStr) {
      throw new AppError(`Availability date (${slot.date}) cannot be in the past. Today is ${todayStr}.`, 400);
    }

    const start = toMinutes(slot.startTime);
    const end = toMinutes(slot.endTime);

    if (Number.isNaN(start) || Number.isNaN(end)) {
      throw new AppError("Invalid time format.", 400);
    }

    if (start >= end) {
      throw new AppError("Start time must be strictly before end time.", 400);
    }

    if (end - start < 15) {
      throw new AppError("Each time range must be at least 15 minutes long.", 400);
    }

    // Current time check for today
    if (slot.date === todayStr && end <= currentMinutes) {
      throw new AppError(`For today, time range must end in the future (after ${now.getHours()}:${now.getMinutes()}).`, 400);
    }

    const key = `${slot.date}-${slot.startTime}-${slot.endTime}`;
    if (seen.has(key)) {
      throw new AppError("Duplicate availability time ranges are not allowed.", 400);
    }
    seen.add(key);

    if (!rangesByDate[slot.date]) rangesByDate[slot.date] = [];
    rangesByDate[slot.date].push({ start, end });
  }

  for (const [date, ranges] of Object.entries(rangesByDate)) {
    ranges.sort((a, b) => a.start - b.start);
    for (let i = 1; i < ranges.length; i += 1) {
      const prev = ranges[i - 1];
      const curr = ranges[i];
      if (curr.start < prev.end) {
        throw new AppError(`Overlapping availability ranges are not allowed for ${date}.`, 400);
      }
    }
  }

  profile.availability = availability;
  await profile.save();
  res.json({ success: true, message: "Availability updated." });
});

const getProfile = asyncHandler(async (req, res) => {
  const profile = await DoctorProfile.findOne({ user: req.user._id });
  const user = await User.findById(req.user._id).select("-password");
  res.json({ success: true, data: { ...user.toObject(), profile } });
});

module.exports = {
  availabilityValidation,
  decisionValidation,
  dashboardStats,
  myAppointments,
  updateDecision,
  setAvailability,
  getProfile,
};
