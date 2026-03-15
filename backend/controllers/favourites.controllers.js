const RegisteredUser = require("../models/RegisteredUser.model");
const Animal = require("../models/animal.model");
const Post = require("../models/post.model");
const Veterinarian = require("../models/Veterinarian.model");
const PetShop = require("../models/petShop.model");
const User = require("../models/user.model");

// ─── ANIMALS ───────────────────────────────────────────────

const getFavouriteAnimals = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate(
      "favoritesAnimals",
      "name species age adoptionStatus image",
    );
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, data: user.favoritesAnimals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const addFavouriteAnimal = async (req, res) => {
  try {
    const { animalId } = req.body;

    // Check animal exists
    const animal = await Animal.findById(animalId);
    if (!animal)
      return res
        .status(404)
        .json({ success: false, message: "Animal not found" });

    const user = await User.findById(req.user.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    // Check if already in favourites
    if (user.favoritesAnimals.includes(animalId)) {
      return res
        .status(400)
        .json({ success: false, message: "Animal already in favourites" });
    }

    user.favoritesAnimals.push(animalId);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Animal added to favourites",
      data: user.favoritesAnimals,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const removeFavouriteAnimal = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    // Check if it's actually in favourites
    if (!user.favoritesAnimals.includes(req.params.animalId)) {
      return res
        .status(400)
        .json({ success: false, message: "Animal not in favourites" });
    }

    user.favoritesAnimals = user.favoritesAnimals.filter(
      (id) => id.toString() !== req.params.animalId,
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: "Animal removed from favourites",
      data: user.favoritesAnimals,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── POSTS ─────────────────────────────────────────────────

const getFavouritePosts = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate(
      "favoritesPosts",
      "title content createdAt",
    );
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, data: user.favoritesPosts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const addFavouritePost = async (req, res) => {
  try {
    const { postId } = req.body;

    const post = await Post.findById(postId);
    if (!post)
      return res
        .status(404)
        .json({ success: false, message: "Post not found" });

    const user = await User.findById(req.user.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    if (user.favoritesPosts.includes(postId)) {
      return res
        .status(400)
        .json({ success: false, message: "Post already in favourites" });
    }

    user.favoritesPosts.push(postId);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Post added to favourites",
      data: user.favoritesPosts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const removeFavouritePost = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    if (!user.favoritesPosts.includes(req.params.postId)) {
      return res
        .status(400)
        .json({ success: false, message: "Post not in favourites" });
    }

    user.favoritesPosts = user.favoritesPosts.filter(
      (id) => id.toString() !== req.params.postId,
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: "Post removed from favourites",
      data: user.favoritesPosts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── VETS ──────────────────────────────────────────────────

const getFavouriteVets = async (req, res) => {
  try {
    const user = await RegisteredUser.findById(req.user.id).populate(
      "favoritesVets",
      "name email address licenseNumber",
    );
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, data: user.favoritesVets });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const addFavouriteVet = async (req, res) => {
  try {
    const { vetId } = req.body;

    const vet = await Veterinarian.findById(vetId);
    if (!vet)
      return res.status(404).json({ success: false, message: "Vet not found" });

    const user = await RegisteredUser.findById(req.user.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    if (user.favoritesVets.includes(vetId)) {
      return res
        .status(400)
        .json({ success: false, message: "Vet already in favourites" });
    }

    user.favoritesVets.push(vetId);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Vet added to favourites",
      data: user.favoritesVets,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const removeFavouriteVet = async (req, res) => {
  try {
    const user = await RegisteredUser.findById(req.user.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    if (!user.favoritesVets.includes(req.params.vetId)) {
      return res
        .status(400)
        .json({ success: false, message: "Vet not in favourites" });
    }

    user.favoritesVets = user.favoritesVets.filter(
      (id) => id.toString() !== req.params.vetId,
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: "Vet removed from favourites",
      data: user.favoritesVets,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── PETSHOPS ──────────────────────────────────────────────

const getFavouritePetShops = async (req, res) => {
  try {
    const user = await RegisteredUser.findById(req.user.id).populate(
      "favoritesPetShops",
      "name shopName address",
    );
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, data: user.favoritesPetShops });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const addFavouritePetShop = async (req, res) => {
  try {
    const { petShopId } = req.body;

    const petShop = await PetShop.findById(petShopId);
    if (!petShop)
      return res
        .status(404)
        .json({ success: false, message: "Pet shop not found" });

    const user = await RegisteredUser.findById(req.user.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    if (user.favoritesPetShops.includes(petShopId)) {
      return res
        .status(400)
        .json({ success: false, message: "Pet shop already in favourites" });
    }

    user.favoritesPetShops.push(petShopId);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Pet shop added to favourites",
      data: user.favoritesPetShops,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const removeFavouritePetShop = async (req, res) => {
  try {
    const user = await RegisteredUser.findById(req.user.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    if (!user.favoritesPetShops.includes(req.params.petShopId)) {
      return res
        .status(400)
        .json({ success: false, message: "Pet shop not in favourites" });
    }

    user.favoritesPetShops = user.favoritesPetShops.filter(
      (id) => id.toString() !== req.params.petShopId,
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: "Pet shop removed from favourites",
      data: user.favoritesPetShops,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getFavouriteAnimals,
  addFavouriteAnimal,
  removeFavouriteAnimal,
  getFavouritePosts,
  addFavouritePost,
  removeFavouritePost,
  getFavouriteVets,
  addFavouriteVet,
  removeFavouriteVet,
  getFavouritePetShops,
  addFavouritePetShop,
  removeFavouritePetShop,
};
