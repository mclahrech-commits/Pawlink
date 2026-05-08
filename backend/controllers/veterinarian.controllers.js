const mongoose = require("mongoose");
const Veterinarian = require("../models/Veterinarian.model");
const Review = require("../models/Review.model");
const { createNotification } = require("../utils/notifications");

const parseAgeWeeks = (age) => {
  if (!age) return 0;
  const text = String(age).trim().toLowerCase();
  const yearsMatch = text.match(/(\d+(?:\.\d+)?)\s*year/);
  const monthsMatch = text.match(/(\d+(?:\.\d+)?)\s*month/);
  const weeksMatch = text.match(/(\d+(?:\.\d+)?)\s*week/);
  const daysMatch = text.match(/(\d+(?:\.\d+)?)\s*day/);

  if (yearsMatch) return parseFloat(yearsMatch[1]) * 52;
  if (monthsMatch) return parseFloat(monthsMatch[1]) * 4.33;
  if (weeksMatch) return parseFloat(weeksMatch[1]);
  if (daysMatch) return parseFloat(daysMatch[1]) / 7;

  const numeric = parseFloat(text.replace(/[^\d.]/g, ""));
  return Number.isFinite(numeric) ? numeric : 0;
};

const normalizeSpecies = (species) => {
  if (!species) return "Other";
  const formatted = `${species.trim().charAt(0).toUpperCase()}${species
    .trim()
    .slice(1)
    .toLowerCase()}`;
  const validSpecies = ["Dog", "Cat", "Bird", "Rabbit", "Hamster", "Rodent", "Other"];
  return validSpecies.includes(formatted) ? formatted : "Other";
};

const inferGender = (gender) => {
  const normalized = String(gender || "").trim().toLowerCase();
  return normalized === "female" ? "Female" : "Male";
};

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
const Animal = require("../models/Animal.model");
const bookAppointment = async (req, res) => {
  try {
    const vet = await Veterinarian.findById(req.params.id);
    if (!vet) {
      return res.status(404).json({ success: false, message: "Veterinarian not found" });
    }

    if (vet.verificationStatus !== "approved") {
      return res.status(403).json({ success: false, message: "This veterinarian is not yet approved" });
    }

    let { animal, date, notes = "", type, reason = "", phone = "" } = req.body;
    if (!date || !type) {
      return res.status(400).json({ success: false, message: "Date and type are required" });
    }

    // ── Handle animal: if object is passed, create it first ──
    let animalId = null;
    if (animal) {
      if (typeof animal === "object" && !(animal instanceof mongoose.Types.ObjectId) && !animal._id) {
        // Frontend sent a new pet object — create it in DB with required defaults.
        const newAnimal = await Animal.create({
          name: animal.name || "Unknown",
          species: normalizeSpecies(animal.species),
          ageWeeks: parseAgeWeeks(animal.age),
          breed: animal.breed || "Unknown",
          gender: inferGender(animal.gender),
          location: animal.location || "Unknown",
          image: animal.image || undefined,
          owner: req.user.id,
          description: animal.description || "",
          healthInfo: animal.healthInfo || "",
          vaccinated: animal.vaccinated === true || animal.vaccinated === "true",
          neutered: animal.neutered === true || animal.neutered === "true",
          status: "Adopted",
          isPublished: false,
        });
        animalId = newAnimal._id;
      } else {
        // Already an ObjectId string or object with _id
        animalId = animal._id || animal;
      }
    }

    // ── Date validations ──
    const appointmentDate = new Date(date);
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (appointmentDate < todayStart) {
      return res.status(400).json({ success: false, message: "Cannot book an appointment in the past" });
    }

    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
    if (appointmentDate > oneYearFromNow) {
      return res.status(400).json({ success: false, message: "Cannot book appointments more than 1 year in advance" });
    }

    const newAppointment = {
      animal: animalId,
      date,
      notes: notes || "",
      reason: reason || "",
      phone: phone || "",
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
      `Your appointment for ${vet.name} has been booked successfully.`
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
      .populate("appointments.bookedBy", "name email contact location image")
      .populate("appointments.animal", "name species ageWeeks breed gender image description healthInfo");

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
      return res.status(404).json({ success: false, message: "Veterinarian not found" });
    }

    if (req.params.id !== req.user.id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only manage your own appointments",
      });
    }

    const appointment = vet.appointments.id(req.params.appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }

    if (appointment.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `Cannot decline an appointment with status "${appointment.status}"`,
      });
    }

    appointment.status = "declined";
    if (req.body.rejectionReason) {
      appointment.rejectionReason = req.body.rejectionReason;
    }
    await vet.save();

    await createNotification(
      appointment.bookedBy,
      "appointment",
      "Appointment Declined",
      `Your appointment for ${vet.name} has been declined.${req.body.rejectionReason ? ` Reason: ${req.body.rejectionReason}` : ''}`,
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

    const wasAccepted = appointment.status === "accepted";
    appointment.status = "cancelled";
    appointment.cancelledBy = req.user.id;
    if (req.body.reason) {
      appointment.cancellationReason = req.body.reason;
    }

    if (wasAccepted && vet.totalPatients > 0) {
      vet.totalPatients -= 1;
    }

    await vet.save();

    // Notify the Vet
    await createNotification(
      vet._id,
      "appointment",
      "Appointment Cancelled by Client",
      `The appointment for ${appointment.animal?.name || "a pet"} on ${new Date(appointment.date).toLocaleDateString()} has been cancelled. Reason: ${appointment.cancellationReason || "No reason provided"}`
    );

    // Notify the User (Confirmation)
    await createNotification(
      appointment.bookedBy,
      "appointment",
      "Appointment Cancelled",
      `Your appointment with ${vet.name} has been successfully cancelled.`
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
      .select("name appointments")
      .populate("appointments.animal", "name species ageWeeks breed gender image description healthInfo");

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
//update appointment duration 
const updateAppointmentDuration = async (req, res) => {
  try {
    const vet = await Veterinarian.findById(req.params.id);
    if (!vet) {
      return res.status(404).json({ success: false, message: "Veterinarian not found" });
    }

    if (req.params.id !== req.user.id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only manage your own appointments",
      });
    }

    const appointment = vet.appointments.id(req.params.appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }

    const { duration } = req.body;
    if (!duration || duration < 5) {
      return res.status(400).json({ success: false, message: "Duration must be at least 5 minutes" });
    }

    appointment.duration = duration;
    await vet.save();

    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateAppointmentTime = async (req, res) => {
  try {
    const vet = await Veterinarian.findById(req.params.id);
    if (!vet) {
      return res.status(404).json({ success: false, message: "Veterinarian not found" });
    }

    if (req.params.id !== req.user.id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only manage your own appointments",
      });
    }

    const appointment = vet.appointments.id(req.params.appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }

    const { date } = req.body;
    if (!date) {
      return res.status(400).json({ success: false, message: "Date is required" });
    }

    appointment.date = new Date(date);
    await vet.save();

    res.status(200).json({ success: true, data: appointment });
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
  updateAppointmentDuration,
  updateAppointmentTime,
};
