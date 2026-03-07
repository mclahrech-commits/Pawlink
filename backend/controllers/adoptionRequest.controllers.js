const AdoptionRequest = require("../models/adoptionRequest.model");

const getAllAdoptionRequests = async (req, res) => {
  try {
    const adoptionRequests = await AdoptionRequest.find();
    res.status(200).json({ success: true, data: adoptionRequests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAdoptionRequestById = async (req, res) => {
  try {
    const adoptionRequest = await AdoptionRequest.findById(req.params.id);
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

const createAdoptionRequest = async (req, res) => {
  try {
    const adoptionRequest = await AdoptionRequest.create(req.body);
    res.status(201).json({ success: true, data: adoptionRequest });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const approveAdoptionRequest = async (req, res) => {
  try {
    const adoptionRequest = await AdoptionRequest.findByIdAndUpdate(
      req.params.id,
      { status: "approved", decisionDate: Date.now() },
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

const rejectAdoptionRequest = async (req, res) => {
  try {
    const adoptionRequest = await AdoptionRequest.findByIdAndUpdate(
      req.params.id,
      {
        status: "rejected",
        decisionDate: Date.now(),
        rejectionReason: req.body.rejectionReason,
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
