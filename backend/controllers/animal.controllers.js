const Animal = require("../models/Animal.model");

const getAllAnimals = async (req, res) => {
  try {
    const { species, status, gender, owner } = req.query;

    // Build filter dynamically — only add fields that were sent
    const filter = {};
    if (species) filter.species = species;
    if (status) filter.adoptionStatus = status;
    if (gender) filter.gender = gender;
    if (owner) filter.owner = owner;

    const animals = await Animal.find(filter)
      .populate("owner", "name shopName")
      .populate("approvedByVet", "name");

    res.status(200).json({ success: true, data: animals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAnimalById = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal) {
      return res
        .status(404)
        .json({ success: false, message: "Animal not found" });
    }
    res.status(200).json({ success: true, data: animal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createAnimal = async (req, res) => {
  try {
    // Whitelist fields — owner taken from JWT, not req.body
    const {
      name,
      species,
      gender,
      breed,
      age,
      healthStatus,
      adoptionStatus,
      description,
      image,
    } = req.body;

    const animal = await Animal.create({
      name,
      species,
      gender,
      breed,
      age,
      healthStatus,
      adoptionStatus,
      description,
      image,
      owner: req.user.id, // always set from token, never from req.body
    });
    res.status(201).json({ success: true, data: animal });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateAnimal = async (req, res) => {
  try {
    // Ownership check — only owner or admin can update
    const animal = await Animal.findById(req.params.id);
    if (!animal) {
      return res
        .status(404)
        .json({ success: false, message: "Animal not found" });
    }
    if (animal.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only update your own listings",
      });
    }

    // Whitelist fields only
    const {
      name,
      species,
      gender,
      breed,
      age,
      healthStatus,
      adoptionStatus,
      description,
      image,
    } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (species) updates.species = species;
    if (gender) updates.gender = gender;
    if (breed) updates.breed = breed;
    if (age) updates.age = age;
    if (healthStatus !== undefined) updates.healthStatus = healthStatus;
    if (description) updates.description = description;
    if (image) updates.image = image;
    if (adoptionStatus !== undefined) updates.adoptionStatus = adoptionStatus;

    // adoptionStatus and listingStatus are NOT updatable directly by owner
    // adoptionStatus changes via adoption flow, listingStatus via admin

    const updated = await Animal.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal) {
      return res
        .status(404)
        .json({ success: false, message: "Animal not found" });
    }
    // Only owner or admin can delete
    if (animal.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only delete your own listings",
      });
    }
    await animal.deleteOne();
    res
      .status(200)
      .json({ success: true, message: "Animal deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllAnimals,
  getAnimalById,
  createAnimal,
  updateAnimal,
  deleteAnimal,
};
