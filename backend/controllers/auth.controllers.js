const User = require("../models/user.model");
const Veterinarian = require("../models/Veterinarian.model");
const PetShop = require("../models/petShop.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendEmail");
const { createNotification } = require("../utils/notifications");

exports.register = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      contact,
      role,
      licenseNumber,
      address,
      shopName,
    } = req.body;

    const normalizedLicenseNumber =
      typeof licenseNumber === "string" ? licenseNumber.trim() : "";

    const name = `${firstName || ""} ${lastName || ""}`.trim();

    const roleMap = {
      Vet: "veterinarian",
      User: "user",
      PetShop: "petshop",
      veterinarian: "veterinarian",
      user: "user",
      petshop: "petshop",
    };
    const mappedRole = roleMap[role] || "user";

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const allowedRoles = ["user", "veterinarian", "petshop"];
    if (mappedRole && !allowedRoles.includes(mappedRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email",
      });
    }

    if (mappedRole === "petshop" && !shopName) {
      return res.status(400).json({
        success: false,
        message: "Shop name is required for pet shops",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const photos = req.files?.map((f) => f.path) || [];

    const userData = {
      name,
      email,
      password: hashedPassword,
      contact: contact || "",
      role: mappedRole,
      image: photos[0] || "",
      verified: false,
    };

    let user;
    if (mappedRole === "veterinarian") {
      user = await Veterinarian.create({
        ...userData,
        address,
        ...(normalizedLicenseNumber
          ? { licenseNumber: normalizedLicenseNumber }
          : {}),
      });
    } else if (mappedRole === "petshop") {
      user = await PetShop.create({
        ...userData,
        shopName,
        address,
        ...(normalizedLicenseNumber
          ? { licenseNumber: normalizedLicenseNumber }
          : {}),
      });
    } else {
      user = await User.create(userData);
    }

    const verificationToken = jwt.sign(
      { id: user._id, purpose: "verify" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    try {
      await sendEmail(email, verificationToken);
    } catch (emailError) {
      console.error(
        "Email send failed, rolling back user creation:",
        emailError,
      );
      await User.findByIdAndDelete(user._id);
      return res.status(500).json({
        success: false,
        message:
          "Registration failed — could not send verification email. Please try again.",
      });
    }

    res.status(201).json({
      success: true,
      message:
        "Registration successful! Please check your email to verify your account.",
      needsVerification: true,
      email: user.email,
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error?.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern || {})[0];
      return res.status(400).json({
        success: false,
        message: duplicateField
          ? `${duplicateField} already exists`
          : "Duplicate value already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error during registration",
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    if (!user.verified) {
      return res.status(403).json({
        success: false,
        message:
          "Please verify your email before logging in. Check your inbox for the verification link.",
        needsVerification: true,
        email: user.email,
      });
    }

    if (user.isBanned) {
      return res.status(403).json({
        success: false,
        message: "Your account has been banned. Please contact support.",
      });
    }

    if (!user.password) {
      return res.status(400).json({
        success: false,
        message:
          "This account uses social login. Please use Google or Facebook.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role, verified: user.verified },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || "7d" },
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        verified: user.verified,
        image: user.image,
        verificationStatus: user.verificationStatus ?? null,
      },
    });

    await createNotification(
      user._id,
      "login",
      "New Login",
      `A new login to your account was detected.`,
    );
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.purpose !== "verify") {
      return res.status(400).send(`
        <html>
          <head><title>Verification Failed</title></head>
          <body style="font-family: Arial; text-align: center; padding: 50px;">
            <h1 style="color: #dc3545;">❌ Verification Failed</h1>
            <p>The verification link is invalid or has expired.</p>
            <a href="${process.env.FRONTEND_URL}/login" style="color: #007bff;">Back to Login</a>
          </body>
        </html>
      `);
    }

    const user = await User.findByIdAndUpdate(
      decoded.id,
      { verified: true },
      { new: true },
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }

    res.send(`
      <html>
        <head>
          <title>Email Verified</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              background: linear-gradient(135deg,  #28a745 0%, #666 100%);
              height: 100vh;
              display: flex;
              justify-content: center;
              align-items: center;
              margin: 0;
            }
            .card {
              background: white;
              padding: 40px;
              border-radius: 10px;
              text-align: center;
              box-shadow: 0 10px 30px rgba(0,0,0,0.2);
              max-width: 400px;
            }
            h1 { color: #28a745; }
            p { color: #666; margin: 20px 0; }
            .button {
              display: inline-block;
              padding: 12px 30px;
              background: linear-gradient(135deg, #28a745 0%, #666 100%);
              color: white;
              text-decoration: none;
              border-radius: 5px;
              font-weight: bold;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>✅ Email Verified Successfully!</h1>
            <p>Your email has been verified. You can now log in to your account.</p>
            <a href="${process.env.FRONTEND_URL}/login" class="button">Go to Login</a>
          </div>
        </body>
      </html>
    `);
  } catch (error) {
    console.error("Email verification error:", error);
    res.status(400).send(`
      <html>
        <head><title>Verification Failed</title></head>
        <body style="font-family: Arial; text-align: center; padding: 50px;">
          <h1 style="color: #dc3545;">❌ Verification Failed</h1>
          <p>The verification link is invalid or has expired.</p>
         <a href="${process.env.FRONTEND_URL}/login" style="color: #007bff;">Back to Login</a>
        </body>
      </html>
    `);
  }
};

exports.resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.verified) {
      return res.status(400).json({
        success: false,
        message: "Email already verified",
      });
    }

    const token = jwt.sign(
      { id: user._id, purpose: "verify" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    await sendEmail(email, token);

    res.json({
      success: true,
      message: "Verification email sent successfully",
    });
  } catch (error) {
    console.error("Resend verification error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send verification email",
    });
  }
};

exports.getVerificationStatus = async (req, res) => {
  try {
    const { email } = req.params;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      verified: user.verified,
      email: user.email,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user || (!user.password && user.googleId)) {
      return res.json({
        success: true,
        message:
          "If account exists with this email, a reset link has been sent",
      });
    }

    const resetToken = jwt.sign(
      { id: user._id, purpose: "reset" },
      process.env.JWT_SECRET,
      { expiresIn: "30m" },
    );

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    await sendEmail(email, resetUrl, "reset-password", user.name);
    createNotification(
      user._id,
      "password reset",
      "Password Reset Requested",
      `A new password reset request was received for your account.`,
    ).catch((err) => console.error("Password reset notification failed:", err));

    res.json({ success: true, message: "Password reset email sent" });
  } catch (error) {
    console.error("Forgot password error:", error);
    res
      .status(500)
      .json({ success: false, message: "Could not send reset email" });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.purpose !== "reset") {
      return res.status(400).json({ success: false, message: "Invalid token" });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }

    if (!user.password && user.googleId) {
      return res
        .status(400)
        .json({ success: false, message: "This account uses social login" });
    }

    user.password = await bcrypt.hash(password, 10);
    await user.save();
    createNotification(
      user._id,
      "reset password",
      "Password Reset Successfully",
      `Your password has been reset successfully.`,
    ).catch((err) => console.error("Reset password notification failed:", err));

    res.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired token" });
    }
    console.error("Reset password error:", error);
    res
      .status(500)
      .json({ success: false, message: "Could not reset password" });
  }
};

exports.getMe = async (req, res) => {
  try {
    let user;
    const { role, id } = req.user;

    if (role === "petshop") {
      user = await PetShop.findById(id).select("-password");
    } else if (role === "veterinarian") {
      user = await Veterinarian.findById(id).select("-password");
    } else {
      // ✅ FIX: populate wishlist so .product and .animal are actual ObjectIds,
      // not undefined subdocument fields — this was causing empty arrays on refresh
      user = await User.findById(id)
        .select("-password")
        .populate("wishlist.product", "_id")
        .populate("wishlist.animal", "_id");
    }

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const responseUser = {
      id: user._id,
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      image: user.image,
      verified: user.verified,
      verificationStatus: user.verificationStatus ?? null,
    };

    if (user.role === "user") {
      // ✅ FIX: after populate, item.product and item.animal are objects with ._id
      // so we use ?._id ?? item.product to handle both populated and raw ObjectId forms
      responseUser.productWishlist = (user.wishlist || [])
        .filter((item) => item.product)
        .map((item) => (item.product?._id ?? item.product).toString());

      responseUser.wishlist = (user.wishlist || [])
        .filter((item) => item.animal)
        .map((item) => (item.animal?._id ?? item.animal).toString());
    }

    res.json({ success: true, user: responseUser });
  } catch (error) {
    console.error("getMe error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};