const mongoose = require("mongoose");

const doctorProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    specialization: { type: String, required: true, trim: true },
    gender: { type: String, enum: ["male", "female", "other"], required: true },
    qualification: { type: String, trim: true },
    experienceYears: { type: Number, default: 0 },
    profileImage: { type: String, default: "" },
    availability: [{ date: String, startTime: String, endTime: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("DoctorProfile", doctorProfileSchema);
