const router = require("express").Router();
const passport = require("passport");
const jwt = require("jsonwebtoken");

const ctrl = require("../controllers/auth.controllers");
const createUploader = require("../middlewares/upload.middleware");
const authMiddleware = require("../middlewares/auth.middleware");

const uploadUser = createUploader("users");

// Public routes
router.post("/register", uploadUser.array("photo", 5), ctrl.register);
router.post("/login", ctrl.login);
router.get("/verify/:token", ctrl.verifyEmail);

// Google OAuth
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  }),
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/api/auth/google/failure",
  }),
  (req, res) => {
    const token = jwt.sign(
      { id: req.user._id, role: req.user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE },
    );

    // Redirect to frontend with token
    res.redirect(
      `${process.env.FRONTEND_CALLBACK || "http://localhost:5173/oauth-success"}?token=${token}`,
    );
  },
);

router.get("/google/failure", (req, res) => {
  res.redirect(
    `${process.env.FRONTEND_URL || "http://localhost:5173"}/login?error=google_auth_failed`,
  );
});

// Facebook OAuth
router.get(
  "/facebook",
  passport.authenticate("facebook", {
    scope: ["email"],
    session: false,
  }),
);

router.get(
  "/facebook/callback",
  passport.authenticate("facebook", {
    session: false,
    failureRedirect: "/api/auth/facebook/failure",
  }),
  (req, res) => {
    const token = jwt.sign(
      { id: req.user._id, role: req.user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE },
    );

    res.redirect(
      `${process.env.FRONTEND_CALLBACK || "http://localhost:5173/oauth-success"}?token=${token}`,
    );
  },
);

router.get("/facebook/failure", (req, res) => {
  res.redirect(
    `${process.env.FRONTEND_URL || "http://localhost:5173"}/login?error=facebook_auth_failed`,
  );
});

// Debug route (remove in production)
if (process.env.NODE_ENV === "development") {
  router.get("/debug", (req, res) => {
    res.json({
      googleConfigured: !!(process.env.GOOGLE_ID && process.env.GOOGLE_SECRET),
      facebookConfigured: !!(process.env.FB_ID && process.env.FB_SECRET),
      jwtConfigured: !!process.env.JWT_SECRET,
      emailConfigured: !!(process.env.EMAIL && process.env.EMAIL_PASS),
      frontendUrl: process.env.FRONTEND_URL,
    });
  });
}

router.post("/resend-verification", ctrl.resendVerification);

router.get("/me", authMiddleware, ctrl.getMe);

module.exports = router;
