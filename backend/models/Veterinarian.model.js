const User = require("./User");
const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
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
  },
  { _id: false }
);

const veterinarianSchema = new mongoose.Schema({
  licenseNumber: {
    type: String,
    required: true,
  },
  verified: {
    type: Boolean,
    default: false,
  },
  address: {
    type: String,
    default: null,
  },
  appointments: {
    type: [appointmentSchema],
    default: [],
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
