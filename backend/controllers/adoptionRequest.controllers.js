const AdoptionRequest = require("../models/adoptionRequest.model");
const Animal = require("../models/Animal.model");
const { createNotification } = require("../utils/notifications");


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

//  function — lets a user see all their own requests and statuses
const getMyAdoptionRequests = async (req, res) => {
  try {
    const requests = await AdoptionRequest.find({ requester: req.user.id })
      .populate("animal", "name species image adoptionStatus")
      .populate("requester", "_id name email") // ADD THIS LINE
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
      animal: targetAnimalId,
      requester: req.user.id,
      status: "pending",
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "You already have a pending request for this animal",
      });
    }

    const adoptionRequest = await AdoptionRequest.create({
      animal: targetAnimalId,
      requester: req.user.id,
    });
    await createNotification(
      user._id,
      "adoption request",
      "adoption request created",
      `Your adoption request for ${adoptionRequest.animal.name} has been created.`,
    );
    res.status(201).json({ success: true, data: adoptionRequest });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// APPROVE ADOPTION REQUEST
// DELETE ADOPTION REQUEST (User cancels their own request)
const deleteAdoptionRequest = async (req, res) => {
  try {
    // Convert string user ID to ObjectId for proper comparison
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    
    const adoptionRequest = await AdoptionRequest.findOneAndDelete({
      _id: req.params.id,
      requester: userObjectId  // Now both are ObjectIds
    });
    
    if (!adoptionRequest) {
      return res.status(404).json({
        success: false,
        message: "Adoption request not found or you don't have permission"
      });
    }

    res.status(200).json({
      success: true,
      message: "Adoption request deleted successfully"
    });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};  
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
    await Animal.findByIdAndUpdate(adoptionRequest.animal, {
      adoptionStatus: "adopted",
    });
    await createNotification(
          user._id,
          "adoption request",
          "adoption request submitted",
          `Your adoption request for ${adoptionRequest.animal.name} has been submitted.`,
      );

    //  Auto-reject all other pending requests for this same animal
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
    await createNotification(
      user._id,
      "adoption request",
      "adoption request rejected",
      `Your adoption request for ${adoptionRequest.animal.name} has been rejected.`,
    );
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
  deleteAdoptionRequest,
};
