const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controllers");
const reportController = require("../controllers/report.controllers");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const productController = require("../controllers/product.controllers");

const adminOnly = [auth, role("admin")];
router.post("/login", adminController.adminLogin);

// USERS
router.get("/users", ...adminOnly, adminController.getAllUsers);
router.get("/users/:id", ...adminOnly, adminController.getUserById);
router.put("/users/:id/ban", ...adminOnly, adminController.banUser);
router.put("/users/:id/unban", ...adminOnly, adminController.unbanUser);
router.put("/users/:id/role", ...adminOnly, adminController.updateUserRole);
router.delete("/users/:id", ...adminOnly, adminController.deleteUser);
router.post("/users/:id/warn", ...adminOnly, adminController.warnUser);

// LISTINGS
router.get("/listings", ...adminOnly, adminController.getAllListings);
router.get(
  "/listings/pending",
  ...adminOnly,
  adminController.getPendingListings,
);

router.get("/products", ...adminOnly, productController.getAdminProducts);

router.put(
  "/listings/:id/approve",
  ...adminOnly,
  adminController.approveListing,
);
router.put("/listings/:id/reject", ...adminOnly, adminController.rejectListing);
router.delete(
  "/listings/:id",
  ...adminOnly,
  adminController.forcedDeleteListing,
);

// VETS
router.get("/vets", ...adminOnly, adminController.getAllVets);
router.get("/vets/pending", ...adminOnly, adminController.getPendingVets);
router.put("/vets/:id/approve", ...adminOnly, adminController.approveVet);
router.put("/vets/:id/reject", ...adminOnly, adminController.rejectVet);

// PETSHOPS
router.get("/petshops", ...adminOnly, adminController.getAllPetShops);
router.get(
  "/petshops/pending",
  ...adminOnly,
  adminController.getPendingPetShops,
);
router.put(
  "/petshops/:id/approve",
  ...adminOnly,
  adminController.approvePetShop,
);
router.put("/petshops/:id/reject", ...adminOnly, adminController.rejectPetShop);

// ANALYTICS
router.get("/analytics", ...adminOnly, adminController.getAnalytics);
router.get(
  "/analytics/adoptions",
  ...adminOnly,
  adminController.getAdoptionStats,
);
router.get("/analytics/vets", ...adminOnly, adminController.getVetStats);
router.get("/analytics/users", ...adminOnly, adminController.getUserStats);
router.get(
  "/analytics/petshops",
  ...adminOnly,
  adminController.getPetShopStats,
);

// REPORTS
router.get("/reports", ...adminOnly, reportController.getAdminReports);
router.patch(
  "/reports/:id/status",
  ...adminOnly,
  reportController.updateReportStatus,
);
module.exports = router;
