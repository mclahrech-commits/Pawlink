const Veterinarian = require("../models/Veterinarian.model");
const Review = require("../models/Review.model");
const { createNotification } = require("../utils/notifications");

// CRUD operations for Veterinarian
const getAllVeterinarians = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const veterinarians = await Veterinarian.find({
      verificationStatus: "approved",
    })
      .select("-password")
      .limit(limit)
      .skip(skip)
      .sort({ rating: -1 }); // Highest rated first

    const total = await Veterinarian.countDocuments({
      verificationStatus: "approved",
    });

    res.status(200).json({
      success: true,
      data: veterinarians,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        limit: limit,
      },
    });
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
    // Ownership check
    if (req.params.id !== req.user.id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only update your own profile",
      });
    }

    // Whitelist allowed fields
    const {
      address,
      licenseNumber,
      specialty,
      telegram,
      phone,
      availability,
      name,
      contact,
      bio,
    } = req.body;

    const updates = {};
    if (address != null) updates.address = address;
    if (licenseNumber != null) updates.licenseNumber = licenseNumber;
    if (specialty != null) updates.specialty = specialty;
    if (telegram != null) updates.telegram = telegram;
    if (phone != null) updates.phone = phone;
    if (availability != null) updates.availability = availability;
    if (name != null) updates.name = name;
    if (contact != null) updates.contact = contact;
    if (bio != null) updates.bio = bio;

    // Helper to safely save an uploaded file and return its relative path
    const saveFile = (fieldName) => {
      if (req.files?.[fieldName]) {
        const filePath = req.files[fieldName][0].path;
        const path = require("path");
        const uploadDir = path.join(__dirname, "../uploads");
        const resolvedPath = path.resolve(filePath);

        if (!resolvedPath.startsWith(uploadDir)) {
          throw new Error("Invalid file path detected");
        }

        const relativePath = path
          .relative(path.join(__dirname, ".."), filePath)
          .replace(/\\/g, "/");

        return relativePath;
      }
      return undefined;
    };

    if (req.files?.image) {
      updates.image = saveFile("image");
    }
    if (req.files?.licenseCertificate) {
      updates.licenseCertificate = saveFile("licenseCertificate");
    }
    if (req.files?.identificationDocument) {
      updates.identificationDocument = saveFile("identificationDocument");
    }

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

    // only approved vets can be booked
    if (vet.verificationStatus !== "approved") {
      return res.status(403).json({
        success: false,
        message: "This veterinarian is not yet approved",
      });
    }

    // Whitelist appointment fields only
    const { animal = null, date, notes = "", type } = req.body;
    if (!date || !type) {
      return res
        .status(400)
        .json({ success: false, message: "Date and type are required" });
    }

    // Prevent booking in the past by comparing calendar dates only.
    const appointmentDate = new Date(date);
    const now = new Date();
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    if (appointmentDate < todayStart) {
      return res.status(400).json({
        success: false,
        message: "Cannot book an appointment in the past",
      });
    }

    // Prevent booking too far in future (max 1 year)
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

    if (appointmentDate > oneYearFromNow) {
      return res.status(400).json({
        success: false,
        message: "Cannot book appointments more than 1 year in advance",
      });
    }

    const newAppointment = {
      animal: animal || null,
      date,
      notes: notes || "",
      type,
      bookedBy: req.user.id,
      status: "pending",
    };

    vet.appointments.push(newAppointment);
    await vet.save();

    const created = vet.appointments[vet.appointments.length - 1];
    await createNotification(
      vet._id,
      "appointment",
      "Appointment Booked",
      `Your appointment for ${vet.name} has been booked successfully.`,
    );
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getAppointments = async (req, res) => {
  try {
    const vet = await Veterinarian.findById(req.params.id)
      .select("appointments")
      .populate("appointments.bookedBy", "name email")
      .populate("appointments.animal", "name species");

    if (!vet) {
      return res
        .status(404)
        .json({ success: false, message: "Veterinarian not found" });
    }

    const sorted = [...vet.appointments].sort(
      (a, b) => new Date(a.date) - new Date(b.date),
    );

    res.status(200).json({ success: true, data: sorted });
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

    if (req.params.id !== req.user.id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only manage your own appointments",
      });
    }

    const appointment = vet.appointments.id(req.params.appointmentId);
    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found" });
    }

    if (appointment.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `Cannot accept an appointment with status "${appointment.status}"`,
      });
    }

    appointment.status = "accepted";

    vet.totalPatients += 1;
    await vet.save();
    await createNotification(
      appointment.bookedBy,
      "appointment",
      "Appointment Accepted",
      `Your appointment for ${vet.name} has been accepted.`,
    );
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

    if (req.params.id !== req.user.id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only manage your own appointments",
      });
    }

    const appointment = vet.appointments.id(req.params.appointmentId);
    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found" });
    }

    // Guard: can only decline a pending appointment
    if (appointment.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `Cannot decline an appointment with status "${appointment.status}"`,
      });
    }

    appointment.status = "declined";
    await vet.save();
    await createNotification(
      appointment.bookedBy,
      "appointment",
      "Appointment Declined",
      `Your appointment for ${vet.name} has been declined.`,
    );
    res.status(200).json({
      success: true,
      message: "Appointment declined successfully",
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//new functinality: cancel appointment
const cancelAppointment = async (req, res) => {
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

    // Only the user who booked it (or admin) can cancel
    if (
      appointment.bookedBy.toString() !== req.user.id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only cancel your own appointments",
      });
    }

    // Can only cancel pending or accepted appointments
    if (!["pending", "accepted"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status "${appointment.status}"`,
      });
    }

    appointment.status = "cancelled";

    await vet.save();
    await createNotification(
      appointment.bookedBy,
      "appointment",
      "Appointment Cancelled",
      `Your appointment for ${vet.name} has been cancelled.`,
    );
    res.status(200).json({
      success: true,
      message: "Appointment cancelled",
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//lets a user fetch their own appointments across all vets
const getMyAppointments = async (req, res) => {
  try {
    const vets = await Veterinarian.find({
      "appointments.bookedBy": req.user.id,
    })
      .select("name appointments")
      .populate("appointments.animal", "name species");

    // Flatten all matching appointments and attach vet info
    const myAppointments = [];
    vets.forEach((vet) => {
      vet.appointments.forEach((appt) => {
        if (appt.bookedBy.toString() === req.user.id.toString()) {
          myAppointments.push({
            ...appt.toObject(),
            vet: { _id: vet._id, name: vet.name },
          });
        }
      });
    });

    // Sort by date ascending
    myAppointments.sort((a, b) => new Date(a.date) - new Date(b.date));

    res.status(200).json({ success: true, data: myAppointments });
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
  cancelAppointment,
  getMyAppointments,
};
