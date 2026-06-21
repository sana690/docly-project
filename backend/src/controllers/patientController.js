const { body } = require("express-validator");
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const DoctorProfile = require("../models/DoctorProfile");
const AppError = require("../utils/appError");
const asyncHandler = require("../utils/asyncHandler");
const { sendEmail } = require("../utils/email");
const { formatTime12h, formatDate } = require("../utils/formatters");

const isPastDate = (dateValue) => {
  const selected = new Date(dateValue);
  selected.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return selected < today;
};

const toMinutes = (time) => {
  const [hours, minutes] = String(time).split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return NaN;
  return hours * 60 + minutes;
};

const bookValidation = [
  body("doctorId").notEmpty().withMessage("Doctor is required."),
  body("date").notEmpty().withMessage("Appointment date is required."),
  body("time").notEmpty().withMessage("Appointment time is required."),
];

const browseDoctors = asyncHandler(async (req, res) => {
  const { gender, specialization } = req.query;
  const doctorUsers = await User.find({
    role: "doctor",
    isDeleted: false,
    isActive: true,
  }).select("name email");

  const userIds = doctorUsers.map((d) => d._id);
  const profileQuery = { user: { $in: userIds } };
  if (gender && gender !== "") profileQuery.gender = gender;
  if (specialization && specialization !== "") profileQuery.specialization = specialization;

  const profiles = await DoctorProfile.find(profileQuery).lean();
  const userMap = new Map(doctorUsers.map((u) => [String(u._id), u]));

  const doctors = profiles.map((profile) => {
    const user = userMap.get(String(profile.user));
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      specialization: profile.specialization,
      gender: profile.gender,
      qualification: profile.qualification,
      experienceYears: profile.experienceYears,
      profileImage: profile.profileImage,
    };
  });

  res.json({ success: true, data: doctors });
});

const bookAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, time, notes } = req.body;
  if (isPastDate(date)) {
    throw new AppError("You cannot book an appointment for a past date.", 400);
  }
  const doctor = await User.findOne({
    _id: doctorId,
    role: "doctor",
    isDeleted: false,
    isActive: true,
  });
  if (!doctor) throw new AppError("Doctor is unavailable for booking.", 400);

  const appointmentMinutes = toMinutes(time);
  if (Number.isNaN(appointmentMinutes)) {
    throw new AppError("Please choose a valid appointment time.", 400);
  }
  const profile = await DoctorProfile.findOne({ user: doctorId });
  const foundSlot = (profile?.availability || []).find((slot) => slot.date === date && slot.startTime === time);
  if (!foundSlot) {
    throw new AppError("Selected time is outside doctor availability for this date.", 400);
  }

  const exists = await Appointment.findOne({
    doctor: doctorId,
    date,
    time,
    status: { $in: ["pending", "confirmed"] },
  });
  if (exists) throw new AppError("This slot is already booked. Please choose another.", 400);

  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor: doctorId,
    date,
    time,
    endTime: foundSlot.endTime,
    notes: notes || "",
  });

  res.status(201).json({
    success: true,
    message: "Appointment request sent to doctor.",
    data: appointment,
  });
});

const myAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patient: req.user._id })
    .populate("doctor", "name email")
    .sort({ createdAt: -1 });
  res.json({ success: true, data: appointments });
});

const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findOne({
    _id: req.params.id,
    patient: req.user._id,
  }).populate("doctor", "email name");
  if (!appointment) throw new AppError("Appointment not found.", 404);

  if (["completed", "rejected"].includes(appointment.status)) {
    throw new AppError("This appointment can no longer be cancelled.", 400);
  }
  appointment.status = "cancelled";
  appointment.cancelledBy = "patient";
  await appointment.save();

  await sendEmail({
    to: appointment.doctor.email,
    subject: "Appointment Cancelled by Patient",
    html: `<p>Dr. ${appointment.doctor.name},</p><p>Your appointment on ${formatDate(appointment.date)} at ${formatTime12h(appointment.time)} was cancelled by the patient.</p>`,
  });

  res.json({ success: true, message: "Appointment cancelled." });
});

const getAvailableSlots = asyncHandler(async (req, res) => {
  const { doctorId } = req.params;
  const { date } = req.query;

  const profile = await DoctorProfile.findOne({ user: doctorId });
  if (!profile) throw new AppError("Doctor profile not found.", 404);

  // Get all slots for this date
  const allSlots = profile.availability.filter((s) => s.date === date);

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // Get all booked appointments for this doctor on this date
  const booked = await Appointment.find({
    doctor: doctorId,
    date,
    status: { $in: ["pending", "confirmed"] },
  }).select("time");

  const bookedTimes = new Set(booked.map((b) => b.time));

  // Map all slots with isBooked and isPast flags
  const slots = allSlots.map((s) => {
    const slotObj = s.toObject ? s.toObject() : s;
    const start = toMinutes(slotObj.startTime);
    const end = toMinutes(slotObj.endTime);
    const isBooked = bookedTimes.has(slotObj.startTime);
    const isPast = date === todayStr && end <= currentMinutes;
    const duration = end - start;

    return {
      ...slotObj,
      isBooked,
      isPast,
      duration
    };
  });

  res.json({ success: true, data: slots });
});

module.exports = {
  bookValidation,
  browseDoctors,
  bookAppointment,
  myAppointments,
  cancelAppointment,
  getAvailableSlots,
};
