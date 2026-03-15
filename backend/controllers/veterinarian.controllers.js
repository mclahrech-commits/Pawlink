const Veterinarian = require("../models/Veterinarian.model");

// CRUD operations for Veterinarian
const getAllVeterinarians = async (req, res) => {
  try {
    const veterinarians = await Veterinarian.find().select("-password");
    res.status(200).json({ success: true, data: veterinarians });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getVeterinarianById = async (req, res) => {
  try {
    const veterinarian = await Veterinarian.findById(req.params.id).select(
      "-password",
    );
    if (!veterinarian) {
      return res
        .status(404)
        .json({ success: false, message: "Veterinarian not found" });
    }
    res.status(200).json({ success: true, data: veterinarian });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateVeterinarian = async (req, res) => {
  try {
    // Ownership check — vet can only update their own profile
    if (req.params.id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only update your own profile",
      });
    }

    // Whitelist allowed fields only
    const { address, licenseNumber } = req.body;
    const updates = {};
    if (address) updates.address = address;
    if (licenseNumber) updates.licenseNumber = licenseNumber;

    const veterinarian = await Veterinarian.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true },
    ).select("-password");

    if (!veterinarian) {
      return res
        .status(404)
        .json({ success: false, message: "Veterinarian not found" });
    }
    res.status(200).json({ success: true, data: veterinarian });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteVeterinarian = async (req, res) => {
  try {
    const veterinarian = await Veterinarian.findByIdAndDelete(req.params.id);
    if (!veterinarian) {
      return res
        .status(404)
        .json({ success: false, message: "Veterinarian not found" });
    }
    res
      .status(200)
      .json({ success: true, message: "Veterinarian deleted successfully" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// CRUD operations for appointments:

const bookAppointment = async (req, res) => {
  try {
    const vet = await Veterinarian.findById(req.params.id);
    if (!vet) {
      return res
        .status(404)
        .json({ success: false, message: "Veterinarian not found" });
    }

    // Whitelist appointment fields only
    const { animal, date, details, type } = req.body;
    if (!date || !type) {
      return res
        .status(400)
        .json({ success: false, message: "Date and type are required" });
    }

    vet.appointments.push({
      animal,
      date,
      details,
      type,
      bookedBy: req.user.id,
    });

    await vet.save();
    res.status(200).json({ success: true, data: vet });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getAppointments = async (req, res) => {
  try {
    const vet = await Veterinarian.findById(req.params.id);
    if (!vet) {
      return res
        .status(404)
        .json({ success: false, message: "Veterinarian not found" });
    }
    const now = new Date();
    const upcomingAppointments = vet.appointments.filter((a) => a.date > now);
    res.status(200).json({ success: true, data: upcomingAppointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const acceptAppointment = async (req, res) => {
  try {
    const vet = await Veterinarian.findById(req.params.id);
    if (!vet) {
      return res
        .status(404)
        .json({ success: false, message: "Veterinarian not found" });
    }
    const appointment = vet.appointments.id(req.params.appointmentId);
    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found" });
    }
    appointment.accepted = true;
    await vet.save();
    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const declineAppointment = async (req, res) => {
  try {
    const vet = await Veterinarian.findById(req.params.id);
    if (!vet) {
      return res
        .status(404)
        .json({ success: false, message: "Veterinarian not found" });
    }
    const appointment = vet.appointments.id(req.params.appointmentId);
    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found" });
    }
    appointment.deleteOne();
    await vet.save();
    res
      .status(200)
      .json({ success: true, message: "Appointment declined successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllVeterinarians,
  getVeterinarianById,
  updateVeterinarian,
  deleteVeterinarian,
  bookAppointment,
  getAppointments,
  acceptAppointment,
  declineAppointment,
};
