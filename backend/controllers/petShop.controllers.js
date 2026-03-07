const PetShop = require("../models/petShop.model");

const getAllPetShops = async (req, res) => {
    try {
        const petShops = await PetShop.find();
        res.status(200).json({success: true, data: petShops });
    } catch (error) {
        res.status(500).json({success: false, message: error.message });
    }
};

const getPetShopById = async (req,res)=>{
    try {
        const petShop = await PetShop.findById(req.params.id);
        if (!petShop) {
            return res.status(404).json({success: false, message: "Pet shop not found" });
        }
        res.status(200).json({success: true, data: petShop });
    } catch (error) {
        res.status(500).json({success: false, message: error.message });
    }
}

const createPetShop = async (req,res)=>{
    try {
        const newPetShop = new PetShop(req.body);
        const savedPetShop = await newPetShop.save();
        res.status(201).json({success: true, data: savedPetShop });
    } catch (error) {
        res.status(400).json({success: false, message: error.message });
    }
}

const updatePetShop = async (req,res)=>{
    try {
        const updatedPetShop = await PetShop.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!updatedPetShop) {
            return res.status(404).json({success: false, message: "Pet shop not found" });
        }  
        res.status(200).json({success: true, data: updatedPetShop });
    } catch (error) {
        res.status(400).json({success: false, message: error.message });
    }       
};

const deletePetShop = async(req,res)=>{
    try {
        const deletePetShop = await PetShop.findByIdAndDelete(req.params.id);
        if(!deletePetShop){
            return res.status(404).json({success: false, message: "Pet shop not found"});
        }
        res.status(200).json({success: true, message: "Pet shop deleted successfully" });
    } catch (error) {
        res.status(500).json({success: false, message: error.message });   
    }
}

module.exports = {
    getAllPetShops,
    getPetShopById, 
    createPetShop,
    updatePetShop,
    deletePetShop
}   
