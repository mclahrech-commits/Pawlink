const User = require("./user.model");
const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema({});

adminSchema.methods.manageUsers = function () {};
adminSchema.methods.approveListings = function () {};
adminSchema.methods.approveVeterinarians = function () {};
adminSchema.methods.banUser = function () {};

const Admin = User.discriminator("admin", adminSchema);

module.exports = Admin;
