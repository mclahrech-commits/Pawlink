const Animal = require("../models/animal.model");

const getAllAnimals = async (req, res) => {
  try {
    const animals = await Animal.find();
    res.status(200).json({success : true , data: animals});

  } catch (error) {
    res.status(500).json({success: false, message: error.message});
  }
};

const getAnimalById = async (req,res)=>{
    try {
        const animal = await Animal.findById(req.params.id);
        if(!animal){
            return res.status(404).json({success: false, message: "Animal not found"});
        }
        res.status(200).json({success: true, data: animal});

    } catch (error) {
        res.status(500).json({success: false, message: error.message});
    }
}

const createAnimal = async (req,res)=>{
    try {
        const animal = await Animal.create(req.body)
        res.status(201).json({success: true, data: animal});
    } catch (error) {
        res.status(400).json({success: false, message: error.message});
    }
}

const updateAnimal = async (req,res)=>{
    try {
        const animal = await Animal.findByIdAndUpdate(req.params.id, req.body, {new: true , runValidators: true});
        if(!animal){
            return res.status(404).json({success: false, message: "Animal not found"});
        }
        res.status(200).json({success: true, data: animal});
    } catch (error) {
        res.status(400).json({success: false, message: error.message});
    }
}
    
const deleteAnimal = async (req,res)=>{
    try {
        const animal = await Animal.findByIdAndDelete(req.params.id);
        if(!animal){
            return res.status(404).json({success: false, message: "Animal not found"});
        }
        res.status(200).json({success: true, data: animal});
    } catch (error) {
        res.status(500).json({success: false, message: error.message});
    }
}

module.exports = {
    getAllAnimals, 
    getAnimalById,
    createAnimal,
    updateAnimal,
    deleteAnimal
};