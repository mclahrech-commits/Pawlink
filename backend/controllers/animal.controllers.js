const Animal = require("../models/Animal.model");
const AdoptionRequest = require("../models/adoptionRequest.model");
const { createNotification } = require("../utils/notifications");

// Format age helper
const formatAge = (weeks) => {
  if (weeks < 4) return `${Math.round(weeks * 7)} days`;
  if (weeks < 52) return `${Math.round(weeks / 4.33)} months`;
  const years = weeks / 52;
  return years % 1 === 0
    ? `${years} year${years > 1 ? "s" : ""}`
    : `${years.toFixed(1)} years`;
};

//===== PUBLIC ROUTES ====================

const getAllAnimals = async (req, res) => {
  try {
    const {
      species,
      status,
      gender,
      location,
      traits,
      minAgeWeeks,
      maxAgeWeeks,
      search,
      owner,
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { isPublished: true };
    if (owner && owner !== "undefined") {
      filter.owner = owner;
    }

    // Species filter
    if (species && species !== "All" && species !== "undefined") {
      filter.species = species;
    }

    // Status filter (adoptionStatus)
    if (status && status !== "All" && status !== "undefined") {
      filter.status = status;
    }

    // Gender filter
    if (gender && gender !== "All" && gender !== "undefined") {
      filter.gender = gender;
    }

    // Location filter
    if (location && location !== "undefined") {
      filter.location = { $regex: location, $options: "i" };
    }

    // Age range filter
    if (minAgeWeeks || maxAgeWeeks) {
      filter.ageWeeks = {};
      if (minAgeWeeks && !isNaN(minAgeWeeks)) {
        filter.ageWeeks.$gte = parseFloat(minAgeWeeks);
      }
      if (maxAgeWeeks && !isNaN(maxAgeWeeks)) {
        filter.ageWeeks.$lte = parseFloat(maxAgeWeeks);
      }
    }

    // Traits filter (tags)
    if (traits && traits !== "undefined") {
      let traitArray;
      if (Array.isArray(traits)) {
        traitArray = traits;
      } else {
        traitArray = traits.split(",");
      }
      filter.traits = { $in: traitArray };
    }
    
    // Search filter (name or breed)
    if (search && search !== "undefined") {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { breed: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const limitNum = parseInt(limit);

    // Get animals
    const animals = await Animal.find(filter)
      .populate("owner", "name email")
      .skip(skip)
      .limit(limitNum)
      .sort({ createdAt: -1 });

    const total = await Animal.countDocuments(filter);

    // Get all unique traits for filter options
    const allTraits = await Animal.aggregate([
      { $match: { isPublished: true } },
      { $unwind: "$traits" },
      { $group: { _id: "$traits" } },
      { $sort: { _id: 1 } },
    ]);

    // Get unique species list
    const speciesList = await Animal.distinct("species", { isPublished: true });

    res.status(200).json({
      success: true,
      count: animals.length,
      total,
      pages: Math.ceil(total / limitNum),
      currentPage: parseInt(page),
      data: animals,
      meta: {
        allTraits: allTraits.map((t) => t._id),
        speciesList,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==================== ADOPTION REQUESTS ====================

const createAdoptionRequest = async (req, res) => {
  try {
    const { petId } = req.params;
    const {
      contactPhone,
      address,
      message,
      reason,
      experience,
      homeType,
      hasOtherPets,
    } = req.body;

    // Check if pet exists
    const pet = await Animal.findById(petId);
    if (!pet) {
      return res.status(404).json({
        success: false,
        message: "Pet not found",
      });
    }

    // Check if pet is available
    const petStatus = pet.status || "Available";
    if (petStatus !== "Available") {
      return res.status(400).json({
        success: false,
        message: `This pet is already ${petStatus.toLowerCase()}`,
      });
    }

    // Check for existing pending request
    const existingRequest = await AdoptionRequest.findOne({
      pet: petId,
      user: req.user.id,
      status: "pending",
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "You already have a pending request for this pet",
      });
    }

    // Create adoption request
    const request = await AdoptionRequest.create({
      pet: petId,
      user: req.user.id,
      contactPhone,
      address,
      message,
      reason: reason || "",
      experience: experience || "beginner",
      homeType: homeType || "apartment",
      hasOtherPets: hasOtherPets || false,
      status: "pending",
    });

    await createNotification(
      req.user.id,
      "adoption request",
      "Adoption Request Created",
      `Your adoption request for ${pet.name} has been created successfully.`,
    );

    if (pet.owner?.toString() !== req.user.id) {
      await createNotification(
        pet.owner,
        "adoption request",
        "New Adoption Request",
        `A new adoption request was submitted for ${pet.name}.`,
      );
    }

    res.status(201).json({
      success: true,
      message: "Adoption request submitted successfully",
      data: request,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to submit request",
    });
  }
};

const getMyRequests = async (req, res) => {
  try {
    const AdoptionRequest = require("../models/adoptionRequest.model");

    const requests = await AdoptionRequest.find({ user: req.user.id })
      .populate("pet", "name image breed species status")  // FIXED: 'status' not 'adoptionStatus'
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPetRequests = async (req, res) => {
  try {
    const AdoptionRequest = require("../models/adoptionRequest.model");
    const Animal = require("../models/Animal.model");

    // Get all pets owned by this user
    const pets = await Animal.find({ owner: req.user.id }).select("_id");
    const petIds = pets.map((p) => p._id);

    const requests = await AdoptionRequest.find({ pet: { $in: petIds } })
      .populate("pet", "name image breed species")
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateRequestStatus = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status, notes } = req.body;

    const AdoptionRequest = require("../models/adoptionRequest.model");
    const Animal = require("../models/Animal.model");

    const request = await AdoptionRequest.findById(requestId).populate("pet");

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    const normalizedStatus = String(status || "").toLowerCase();
    const statusAlias = normalizedStatus === "active" ? "pending" : normalizedStatus;
    const allowedStatuses = ["pending", "approved", "rejected", "cancelled"];

    if (!allowedStatuses.includes(statusAlias)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    // Get the pet to check ownership
    const pet = await Animal.findById(request.pet._id);

    // Check permissions based on action
    const isPetOwner = pet.owner.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";
    const isRequester = request.user.toString() === req.user.id;

    // Pet owners/admins can approve/reject
    // Requester can only cancel their own pending request
    if (statusAlias === "cancelled") {
      // Only requester can cancel, and only if it's still pending
      if (!isRequester) {
        return res.status(403).json({
          success: false,
          message: "You can only cancel your own requests",
        });
      }
      if (request.status !== "pending") {
        return res.status(400).json({
          success: false,
          message: "Can only cancel pending requests",
        });
      }
    } else {
      // approve/reject - only pet owner or admin
      if (!isPetOwner && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: "Not authorized to update this request",
        });
      }
    }

    request.status = statusAlias;
    if (notes) request.notes = notes;
    if (statusAlias === "approved" || statusAlias === "rejected") {
      request.reviewedBy = req.user.id;
      request.reviewedAt = new Date();
    }
    await request.save();

    // Update pet status if request is approved
    if (statusAlias === "approved") {
      await Animal.findByIdAndUpdate(request.pet._id, {
        status: "Adopted",
      });
    } else if (statusAlias === "rejected" || statusAlias === "cancelled") {
      await Animal.findByIdAndUpdate(request.pet._id, {
        status: "Available",
      });
    }

    await createNotification(
      request.user,
      "adoption request",
      "Adoption Request Updated",
      `Your adoption request for ${request.pet.name} is now ${statusAlias}.`,
    );

    if (statusAlias === "cancelled" && pet.owner?.toString() !== request.user.toString()) {
      await createNotification(
        pet.owner,
        "adoption request",
        "Adoption Request Cancelled",
        `The adoption request for ${request.pet.name} was cancelled by the requester.`,
      );
    }

    res.status(200).json({
      success: true,
      message: `Request ${statusAlias}`,
      data: request,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getAnimalById = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id).populate(
      "owner",
      "name email phone",
    );

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: "Animal not found",
      });
    }

    res.status(200).json({
      success: true,
      data: animal,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAnimalStats = async (req, res) => {
  try {
    const total = await Animal.countDocuments({ isPublished: true });
    const available = await Animal.countDocuments({
      isPublished: true,
      status: "Available",
    });
    const pending = await Animal.countDocuments({
      isPublished: true,
      status: "Pending",
    });
    const adopted = await Animal.countDocuments({
      isPublished: true,
      status: "Adopted",
    });

    const bySpecies = await Animal.aggregate([
      { $match: { isPublished: true } },
      { $group: { _id: "$species", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        total,
        available,
        pending,
        adopted,
        bySpecies,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPendingApproval = async (req, res) => {
  try {
    if (req.user.role !== "veterinarian" && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only veterinarians and admins can view pending approvals",
      });
    }

    const animals = await Animal.find({
      isPublished: true,
      healthStatus: false,
      approvedByVet: null,
    })
      .populate("owner", "name email phone")
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: animals.length,
      data: animals,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// === PROTECTED ROUTES ====================

const createAnimal = async (req, res) => {
  try {
    if (
      req.user.role !== "veterinarian" &&
      req.user.role !== "petshop" &&
      req.user.role !== "user" &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Only shelters and veterinarians can add animals",
      });
    }

    const {
      name,
      ageWeeks,
      breed,
      species,
      gender,
      location,
      traits,
      description,
      healthInfo,
      vaccinated,
      neutered,
    } = req.body;

    if (!name || !ageWeeks || !breed || !species || !gender || !location) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const image = req.file?.path || null;

    // FIXED: using 'status' not 'adoptionStatus'
    const animal = await Animal.create({
      name,
      ageWeeks: parseFloat(ageWeeks),
      breed,
      species,
      gender,
      location,
      image,
      traits: traits
        ? Array.isArray(traits)
          ? traits
          : traits.split(",")
        : [],
      description: description || "",
      healthInfo: healthInfo || "",
      vaccinated: vaccinated === "true",
      neutered: neutered === "true",
      owner: req.user.id,
      status: "Available",
    });
    await createNotification(
      req.user.id,
      "animal",
      "Animal Added",
      `Your animal "${animal.name}" has been added successfully.`,
    );

    res.status(201).json({
      success: true,
      message: "Animal added successfully",
      data: animal,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: "Animal not found",
      });
    }

    if (animal.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this animal",
      });
    }

    const updatedAnimal = await Animal.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    );
    await createNotification(
      req.user.id,
      "animal",
      "Animal Updated",
      `Your animal "${updatedAnimal.name}" has been updated successfully.`,
    );

    res.status(200).json({
      success: true,
      message: "Animal updated successfully",
      data: updatedAnimal,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: "Animal not found",
      });
    }

    if (animal.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this animal",
      });
    }

    await animal.deleteOne();
      await createNotification(
        req.user.id,
        "animal",
        "Animal Deleted",
        `Your animal "${animal.name}" has been deleted successfully.`,
      );

    res.status(200).json({
      success: true,
      message: "Animal deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==================== EXPORTS ====================
module.exports = {
  getAllAnimals,
  getAnimalById,
  createAnimal,
  updateAnimal,
  deleteAnimal,
  getAnimalStats,
  getPendingApproval,
  createAdoptionRequest,
  getMyRequests,
  getPetRequests,
  updateRequestStatus,
};
