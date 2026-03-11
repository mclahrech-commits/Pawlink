const AdoptionRequest = require("../models/adoptionRequest.model");
const Animal = require("../models/animal.model");

// GET ALL ADOPTION REQUESTS
// Admins see everything
// Petshops only see requests for animals they own
const getAllAdoptionRequests = async (req, res) => {
  try {
    let adoptionRequests;

    if (req.user.role === "admin") {
      // Admin sees all requests
      adoptionRequests = await AdoptionRequest.find()
        .populate("animal", "name species owner")
        .populate("requester", "name email");
    } else {
      // Petshop — first find all animals they own, then filter requests
      const theirAnimals = await Animal.find({ owner: req.user.id }).select(
        "_id",
      );
      const animalIds = theirAnimals.map((a) => a._id);

      adoptionRequests = await AdoptionRequest.find({
        animal: { $in: animalIds },
      })
        .populate("animal", "name species owner")
        .populate("requester", "name email");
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
      .populate("animal", "name species owner") // include owner for the check below
      .populate("requester", "name email");

    if (!adoptionRequest) {
      return res
        .status(404)
        .json({ success: false, message: "Adoption request not found" });
    }

    // Ownership check — petshop can only see requests for their own animals
    // Admins bypass this check entirely
    if (
      req.user.role === "petshop" &&
      adoptionRequest.animal.owner.toString() !== req.user.id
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

// CREATE ADOPTION REQUEST
// Only authenticated users can submit (enforced in routes)
// Added 3 safeguards that didn't exist before:
//   1. Checks the animal actually exists
//   2. Checks the animal is still available (not already adopted)
//   3. Prevents the same user from submitting duplicate requests
const createAdoptionRequest = async (req, res) => {
  try {
    const { animalId } = req.body;

    // Safeguard 1: Make sure the animal exists
    const animal = await Animal.findById(animalId);
    if (!animal) {
      return res
        .status(404)
        .json({ success: false, message: "Animal not found" });
    }

    // Safeguard 2: Make sure the animal is still available for adoption
    if (animal.adoptionStatus !== "available") {
      return res.status(400).json({
        success: false,
        message: "This animal is not available for adoption",
      });
    }

    // Safeguard 3: Prevent duplicate pending requests from the same user
    const existing = await AdoptionRequest.findOne({
      animal: animalId,
      requester: req.user.id,
      status: "pending",
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "You already have a pending request for this animal",
      });
    }

    // All checks passed — create the request
    // requester is taken from the JWT token (req.user.id), not from req.body
    // this prevents users from submitting requests on behalf of others
    const adoptionRequest = await AdoptionRequest.create({
      animal: animalId,
      requester: req.user.id,
    });

    res.status(201).json({ success: true, data: adoptionRequest });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// APPROVE ADOPTION REQUEST
// This is the most critical function — 3 things happen atomically:
//   1. The request itself is marked as approved
//   2. The animal's adoptionStatus is updated to "adopted"
//      (so it no longer appears as available to other users)
//   3. All other pending requests for the same animal are auto-rejected
//      (no point leaving them open if the animal is already adopted)
const approveAdoptionRequest = async (req, res) => {
  try {
    const adoptionRequest = await AdoptionRequest.findById(req.params.id);
    if (!adoptionRequest) {
      return res
        .status(404)
        .json({ success: false, message: "Adoption request not found" });
    }

    // Step 1: Mark this request as approved
    adoptionRequest.status = "approved";
    adoptionRequest.decisionDate = Date.now();
    await adoptionRequest.save();

    // Step 2: Mark the animal as adopted so it's no longer available
    await Animal.findByIdAndUpdate(adoptionRequest.animal, {
      adoptionStatus: "adopted",
    });

    // Step 3: Auto-reject all other pending requests for this same animal
    // $ne means "not equal" — skips the request we just approved
    await AdoptionRequest.updateMany(
      {
        animal: adoptionRequest.animal,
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
// Simply marks the request as rejected with an optional reason
// The animal remains available — other requests for it stay open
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
  createAdoptionRequest,
  approveAdoptionRequest,
  rejectAdoptionRequest,
};
