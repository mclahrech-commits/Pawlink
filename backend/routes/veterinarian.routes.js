const exprees = require("express");
const router = exprees.Router();
const veterinarianController = require("../controllers/veterinarian.controllers");

//veterinarian routes:
router.get("/", veterinarianController.getAllVeterinarians);
router.get("/:id", veterinarianController.getVeterinarianById);
router.post("/", veterinarianController.createVeterinarian);
router.put("/:id", veterinarianController.updateVeterinarian);
router.delete("/:id", veterinarianController.deleteVeterinarian);

//appointments routes:
router.post("/:id/appointments", veterinarianController.bookAppointment);
router.get("/:id/appointments", veterinarianController.getAppointments);
router.put("/:id/appointments/:appointmentId/accept",veterinarianController.acceptAppointment,);
router.put("/:id/appointments/:appointmentId/decline",veterinarianController.declineAppointment,);

module.exports = router;
