const router = require("express").Router();
const passport = require("passport");
const jwt = require("jsonwebtoken");

const ctrl = require("../controllers/auth.controllers");
const createUploader = require("../middlewares/upload.middleware");
const authMiddleware = require("../middlewares/auth.middleware");

const uploadUser = createUploader("users");

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const FRONTEND_CALLBACK =
  process.env.FRONTEND_CALLBACK || "http://localhost:5173/oauth-success";

const redirectOAuthError = (res, provider, code) => {
  const safeCode = encodeURIComponent(code || `${provider}_auth_failed`);
  return res.redirect(`${FRONTEND_URL}/login?error=${safeCode}`);
};

// Public routes
router.post("/register", uploadUser.array("photo", 5), ctrl.register);
router.post("/login", ctrl.login);
router.get("/verify/:token", ctrl.verifyEmail);
router.post("/forgot-password", ctrl.forgotPassword);
router.post("/reset-password/:token", ctrl.resetPassword);

// Google OAuth
router.get(
  "/google",
  (req, res, next) => {
    if (!process.env.GOOGLE_ID || !process.env.GOOGLE_SECRET) {
      return redirectOAuthError(res, "google", "google_not_configured");
    }

    return passport.authenticate("google", {
      scope: ["profile", "email"],
      session: false,
    })(req, res, next);
  },
);

router.get("/google/callback", (req, res, next) => {
  return passport.authenticate(
    "google",
    { session: false },
    (err, user) => {
      if (err || !user) {
        const msg = String(err?.message || "").toLowerCase();
        const code = msg.includes("banned")
          ? "account_banned"
          : "google_auth_failed";
        return redirectOAuthError(res, "google", code);
      }

      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE },
      );

      return res.redirect(`${FRONTEND_CALLBACK}?token=${token}`);
    },
  )(req, res, next);
});

router.get("/google/failure", (req, res) => {
  res.redirect(`${FRONTEND_URL}/login?error=google_auth_failed`);
});

// Facebook OAuth
router.get(
  "/facebook",
  (req, res, next) => {
    if (!process.env.FB_ID || !process.env.FB_SECRET) {
      return redirectOAuthError(res, "facebook", "facebook_not_configured");
    }

    return passport.authenticate("facebook", {
      scope: ["email"],
      session: false,
    })(req, res, next);
  },
);

router.get("/facebook/callback", (req, res, next) => {
  return passport.authenticate(
    "facebook",
    { session: false },
    (err, user) => {
      if (err || !user) {
        const msg = String(err?.message || "").toLowerCase();
        const code = msg.includes("banned")
          ? "account_banned"
          : "facebook_auth_failed";
        return redirectOAuthError(res, "facebook", code);
      }

      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE },
      );

      return res.redirect(`${FRONTEND_CALLBACK}?token=${token}`);
    },
  )(req, res, next);
});

router.get("/facebook/failure", (req, res) => {
  res.redirect(`${FRONTEND_URL}/login?error=facebook_auth_failed`);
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
