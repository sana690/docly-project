const Specialization = require("../models/Specialization");
const DoctorProfile = require("../models/DoctorProfile");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/appError");

exports.getSpecializations = asyncHandler(async (req, res) => {
  const specs = await Specialization.find().sort({ name: 1 });
  res.json({ success: true, data: specs });
});

exports.addSpecialization = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  if (!name) throw new AppError("Specialization name is required.", 400);

  const existing = await Specialization.findOne({ name: new RegExp(`^${name}$`, "i") });
  if (existing) throw new AppError("Specialization already exists.", 400);

  const spec = await Specialization.create({ name, description });
  res.status(201).json({ success: true, data: spec });
});

exports.updateSpecialization = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const spec = await Specialization.findById(req.params.id);
  if (!spec) throw new AppError("Specialization not found.", 404);

  if (name) {
    const existing = await Specialization.findOne({ 
      name: new RegExp(`^${name}$`, "i"), 
      _id: { $ne: req.params.id } 
    });
    if (existing) throw new AppError("Specialization name already exists.", 400);
    spec.name = name;
  }
  if (description !== undefined) spec.description = description;

  await spec.save();
  res.json({ success: true, data: spec });
});

exports.deleteSpecialization = asyncHandler(async (req, res) => {
  const spec = await Specialization.findById(req.params.id);
  if (!spec) throw new AppError("Specialization not found.", 404);

  // Check if any doctors are using this specialization
  const doctorsCount = await DoctorProfile.countDocuments({ specialization: spec.name });
  if (doctorsCount > 0) {
    throw new AppError(
      `Cannot delete specialization. There are ${doctorsCount} doctor(s) assigned to this specialization. Edit their profiles first.`,
      400
    );
  }

  await spec.deleteOne();
  res.json({ success: true, message: "Specialization deleted successfully." });
});
