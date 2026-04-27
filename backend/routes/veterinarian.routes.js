const express = require("express");
const router = express.Router();
const veterinarianController = require("../controllers/veterinarian.controllers");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const reviewRoutes = require("./review.routes");
const createUploader = require("../middlewares/upload.middleware");
const uploadVet = createUploader("users");

//veterinarian routes:
router.get("/", veterinarianController.getAllVeterinarians);
router.get(
  "/appointments/mine",
  auth,
  veterinarianController.getMyAppointments,
);

router.get("/:id", veterinarianController.getVeterinarianById);
router.put(
  "/:id",
  auth,
  role("veterinarian", "admin"),
  uploadVet.fields([
    { name: "image", maxCount: 1 },
    { name: "licenseCertificate", maxCount: 1 },
    { name: "identificationDocument", maxCount: 1 }
  ]),
  veterinarianController.updateVeterinarian,
);

router.delete(
  "/:id",
  auth,
  role("admin"),
  veterinarianController.deleteVeterinarian,
);

//appointments routes:
router.post("/:id/appointments", auth, veterinarianController.bookAppointment);
router.get(
  "/:id/appointments",
  auth,
  role("veterinarian", "admin"),
  veterinarianController.getAppointments,
);
router.put(
  "/:id/appointments/:appointmentId/accept",
  auth,
  role("veterinarian"),
  veterinarianController.acceptAppointment,
);
router.put(
  "/:id/appointments/:appointmentId/decline",
  auth,
  role("veterinarian"),
  veterinarianController.declineAppointment,
);
router.put(
  "/:id/appointments/:appointmentId/cancel",
  auth,
  veterinarianController.cancelAppointment,
);
// Update appointment duration
router.put(
  "/:id/appointments/:appointmentId/duration",
  auth,
  role("veterinarian"),
  veterinarianController.updateAppointmentDuration,
);
// Update appointment time/date 
router.put(
  "/:id/appointments/:appointmentId/time",
  auth,
  role("veterinarian"),
  veterinarianController.updateAppointmentTime,
);

// ── Reviews ──
router.use("/:id/reviews", reviewRoutes);

module.exports = router;
