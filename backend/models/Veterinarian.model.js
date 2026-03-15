const User = require("./user.model");
const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  animal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Animal",
  },
  date: {
    type: Date,
    required: true,
  },
  details: {
    type: String,
    default: "",
  },
  accepted: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    enum: ["regular", "vaccine", "operation", "checkup"],
    required: true,
  },
  bookedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

const veterinarianSchema = new mongoose.Schema({
  licenseNumber: {
    type: String,
    required: true,
  },
  verified: {
    type: Boolean,
    default: false,
  },
  verificationStatus: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  address: {
    type: String,
    default: null,
  },
  appointments: {
    type: [appointmentSchema],
    default: [],
  },
  rejectionReason: {
    type: String,
    default: null,
  },
  healthApprovedAnimals: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "Animal",
    default: [],
  },
});

veterinarianSchema.methods.approveAnimalHealth = function () {};
veterinarianSchema.methods.acceptAppointment = function () {};
veterinarianSchema.methods.declineAppointment = function () {};

const Veterinarian = User.discriminator("veterinarian", veterinarianSchema);

module.exports = Veterinarian;
