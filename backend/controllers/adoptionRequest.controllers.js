const AdoptionRequest = require("../models/adoptionRequest.model");
const Animal = require("../models/Animal.model");
const { createNotification } = require("../utils/notifications");

const getAllAdoptionRequests = async (req, res) => {
  try {
    let adoptionRequests;

    if (req.user.role === "admin") {
      adoptionRequests = await AdoptionRequest.find()
        .populate("pet", "name species owner status")
        .populate("user", "name email")
        .sort({ createdAt: -1 });
    } else {
      const theirAnimals = await Animal.find({ owner: req.user.id }).select(
        "_id",
      );
      const animalIds = theirAnimals.map((a) => a._id);

      adoptionRequests = await AdoptionRequest.find({
        pet: { $in: animalIds },
      })
        .populate("pet", "name species owner status")
        .populate("user", "name email")
        .sort({ createdAt: -1 });
    }

    res.status(200).json({ success: true, data: adoptionRequests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAdoptionRequestById = async (req, res) => {
  try {
    const adoptionRequest = await AdoptionRequest.findById(req.params.id)
      .populate("pet", "name species owner status")
      .populate("user", "name email");

    if (!adoptionRequest) {
      return res.status(404).json({
        success: false,
        message: "Adoption request not found",
      });
    }

    if (
      req.user.role !== "admin" &&
      adoptionRequest.pet?.owner?.toString() !== req.user.id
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

const getMyAdoptionRequests = async (req, res) => {
  try {
    const requests = await AdoptionRequest.find({ user: req.user.id })
      .populate("pet", "name species image status")
      .populate("user", "_id name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createAdoptionRequest = async (req, res) => {
  try {
    const { animal, animalId, pet, contactPhone, message, address, reason } =
      req.body;
    const targetAnimalId = animal || animalId || pet;

    if (!targetAnimalId) {
      return res.status(400).json({
        success: false,
        message: "Animal id is required",
      });
    }

    if (!contactPhone) {
      return res.status(400).json({
        success: false,
        message: "contactPhone is required",
      });
    }

    const animalDoc = await Animal.findById(targetAnimalId);
    if (!animalDoc) {
      return res
        .status(404)
        .json({ success: false, message: "Animal not found" });
    }

    if ((animalDoc.status || "Available") !== "Available") {
      return res.status(400).json({
        success: false,
        message: "This animal is not available for adoption",
      });
    }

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
      contactPhone,
      message: message || "",
      address: address || "",
      reason: reason || "",
    });

    await createNotification(
      req.user.id,
      "adoption request",
      "Adoption Request Created",
      `Your adoption request for ${animalDoc.name} has been created.`,
    );

    if (animalDoc.owner?.toString() !== req.user.id) {
      await createNotification(
        animalDoc.owner,
        "adoption request",
        "New Adoption Request",
        `A new adoption request was submitted for ${animalDoc.name}.`,
      );
    }

    res.status(201).json({ success: true, data: adoptionRequest });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteAdoptionRequest = async (req, res) => {
  try {
    const adoptionRequest = await AdoptionRequest.findById(
      req.params.id,
    ).populate("pet", "name owner");

    if (!adoptionRequest) {
      return res.status(404).json({
        success: false,
        message: "Adoption request not found",
      });
    }

    if (adoptionRequest.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only cancel your own request",
      });
    }

    if (adoptionRequest.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be cancelled",
      });
    }

    adoptionRequest.status = "cancelled";
    await adoptionRequest.save();

    await createNotification(
      req.user.id,
      "adoption request",
      "Adoption Request Cancelled",
      `Your adoption request for ${adoptionRequest.pet.name} has been cancelled.`,
    );

    if (adoptionRequest.pet?.owner?.toString() !== req.user.id) {
      await createNotification(
        adoptionRequest.pet.owner,
        "adoption request",
        "Adoption Request Cancelled",
        `An adoption request for ${adoptionRequest.pet.name} was cancelled by the requester.`,
      );
    }

    res.status(200).json({
      success: true,
      message: "Adoption request cancelled successfully",
      data: adoptionRequest,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const approveAdoptionRequest = async (req, res) => {
  try {
    const adoptionRequest = await AdoptionRequest.findById(
      req.params.id,
    ).populate("pet", "name owner");

    if (!adoptionRequest) {
      return res.status(404).json({
        success: false,
        message: "Adoption request not found",
      });
    }

    if (
      req.user.role !== "admin" &&
      adoptionRequest.pet?.owner?.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Forbidden - You can only approve requests for your own animals",
      });
    }

    adoptionRequest.status = "approved";
    adoptionRequest.reviewedBy = req.user.id;
    adoptionRequest.reviewedAt = new Date();
    await adoptionRequest.save();

    await Animal.findByIdAndUpdate(adoptionRequest.pet._id, {
      status: "Adopted",
    });

    await createNotification(
      adoptionRequest.user,
      "adoption request",
      "Adoption Request Approved!",
      `Great news! Your adoption request for ${adoptionRequest.pet.name} has been approved. The owner will contact you soon.`,
    );

    await AdoptionRequest.updateMany(
      {
        pet: adoptionRequest.pet._id,
        _id: { $ne: adoptionRequest._id },
        status: "pending",
      },
      {
        status: "rejected",
        reviewedBy: req.user.id,
        reviewedAt: new Date(),
      },
    );

    res.status(200).json({ success: true, data: adoptionRequest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const rejectAdoptionRequest = async (req, res) => {
  try {
    const adoptionRequest = await AdoptionRequest.findById(
      req.params.id,
    ).populate("pet", "name owner");

    if (!adoptionRequest) {
      return res.status(404).json({
        success: false,
        message: "Adoption request not found",
      });
    }

    if (
      req.user.role !== "admin" &&
      adoptionRequest.pet?.owner?.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Forbidden - You can only reject requests for your own animals",
      });
    }

    adoptionRequest.status = "rejected";
    const reason = req.body.rejectionReason || req.body.reason;
    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: "A reason is required to reject an adoption request" });
    }
    adoptionRequest.rejectionReason = reason;
    adoptionRequest.notes = req.body.notes || adoptionRequest.notes;
    adoptionRequest.reviewedBy = req.user.id;
    adoptionRequest.reviewedAt = new Date();
    await adoptionRequest.save();

    await Animal.findByIdAndUpdate(adoptionRequest.pet._id, {
      status: "Available",
    });

    await createNotification(
      adoptionRequest.user,
      "adoption request",
      "Adoption Request Update",
      `Your adoption request for ${adoptionRequest.pet.name} was not approved this time. ${adoptionRequest.rejectionReason ? `Reason: ${adoptionRequest.rejectionReason}` : ""}`,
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
