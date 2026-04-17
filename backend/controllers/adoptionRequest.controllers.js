const AdoptionRequest = require("../models/adoptionRequest.model");
const Animal = require("../models/Animal.model");

// GET ALL ADOPTION REQUESTS
// Admins see everything
// Petshops only see requests for animals they own
const getAllAdoptionRequests = async (req, res) => {
  try {
    let adoptionRequests;

    if (req.user.role === "admin") {
      // Admin sees all requests
      adoptionRequests = await AdoptionRequest.find()
        .populate("pet", "name species owner")
        .populate("user", "name email");
    } else {
      // Petshop — first find all animals they own, then filter requests
      const theirAnimals = await Animal.find({ owner: req.user.id }).select(
        "_id",
      );
      const animalIds = theirAnimals.map((a) => a._id);

      adoptionRequests = await AdoptionRequest.find({
        pet: { $in: animalIds },
      })
        .populate("pet", "name species owner")
        .populate("user", "name email");
    }

    res.status(200).json({ success: true, data: adoptionRequests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET SINGLE ADOPTION REQUEST BY ID
// Petshops can only view requests for animals they own
// Admins can view any request
const getAdoptionRequestById = async (req, res) => {
  try {
    const adoptionRequest = await AdoptionRequest.findById(req.params.id)
      .populate("pet", "name species owner") // include owner for the check below
      .populate("user", "name email");

    if (!adoptionRequest) {
      return res
        .status(404)
        .json({ success: false, message: "Adoption request not found" });
    }

    // Ownership check — petshop can only see requests for their own animals
    // Admins bypass this check entirely
    if (
      req.user.role === "petshop" &&
      adoptionRequest.pet.owner.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only view requests for your own animals",
      });
    }

    res.status(200).json({ success: true, data: adoptionRequest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//  function — lets a user see all their own requests and statuses
const getMyAdoptionRequests = async (req, res) => {
  try {
    const requests = await AdoptionRequest.find({ user: req.user.id })
      .populate("pet", "name species image adoptionStatus")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// CREATE ADOPTION REQUEST
// Only authenticated users can submit (enforced in routes)

const createAdoptionRequest = async (req, res) => {
  try {
    const { animal, animalId } = req.body;
    const targetAnimalId = animal || animalId;

    //  Make sure the animal exists
    const animalDoc = await Animal.findById(targetAnimalId);
    if (!animalDoc) {
      return res
        .status(404)
        .json({ success: false, message: "Animal not found" });
    }

    //  Make sure the animal is still available for adoption
    if (animalDoc.adoptionStatus !== "available") {
      return res.status(400).json({
        success: false,
        message: "This animal is not available for adoption",
      });
    }

    // Prevent duplicate pending requests from the same user
    const existing = await AdoptionRequest.findOne({
      pet: targetAnimalId,
      user: req.user.id,
      status: "pending",
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "You already have a pending request for this animal",
      });
    }

    const adoptionRequest = await AdoptionRequest.create({
      pet: targetAnimalId,
      user: req.user.id,
      message: "",
      contactPhone: "",
    });

    res.status(201).json({ success: true, data: adoptionRequest });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// APPROVE ADOPTION REQUEST

const approveAdoptionRequest = async (req, res) => {
  try {
    const adoptionRequest = await AdoptionRequest.findById(req.params.id);
    if (!adoptionRequest) {
      return res
        .status(404)
        .json({ success: false, message: "Adoption request not found" });
    }

    //  Mark this request as approved
    adoptionRequest.status = "approved";
    adoptionRequest.decisionDate = Date.now();
    await adoptionRequest.save();

    // Mark the animal as adopted so it's no longer available
    await Animal.findByIdAndUpdate(adoptionRequest.pet, {
      adoptionStatus: "adopted",
    });

    //  Auto-reject all other pending requests for this same animal
    // $ne means "not equal" — skips the request we just approved
    await AdoptionRequest.updateMany(
      {
        pet: adoptionRequest.pet,
        _id: { $ne: adoptionRequest._id },
        status: "pending",
      },
      { status: "rejected", decisionDate: Date.now() },
    );

    res.status(200).json({ success: true, data: adoptionRequest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// REJECT ADOPTION REQUEST

const rejectAdoptionRequest = async (req, res) => {
  try {
    const adoptionRequest = await AdoptionRequest.findByIdAndUpdate(
      req.params.id,
      {
        status: "rejected",
        decisionDate: Date.now(),
        rejectionReason: req.body.rejectionReason, // optional reason from petshop
      },
      { new: true, runValidators: true },
    );
    if (!adoptionRequest) {
      return res
        .status(404)
        .json({ success: false, message: "Adoption request not found" });
    }
    res.status(200).json({ success: true, data: adoptionRequest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllAdoptionRequests,
  getAdoptionRequestById,
  getMyAdoptionRequests,
  createAdoptionRequest,
  approveAdoptionRequest,
  rejectAdoptionRequest,
};
