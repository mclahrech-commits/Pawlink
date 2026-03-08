const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const { protect, authorize } = require("../middleware/auth.middleware");

const adminOnly = [protect, authorize("admin")];

//USERS 
router.get("/users",              ...adminOnly, adminController.getAllUsers);
router.get("/users/:id",          ...adminOnly, adminController.getUserById);
router.put("/users/:id/ban",      ...adminOnly, adminController.banUser);
router.put("/users/:id/unban",    ...adminOnly, adminController.unbanUser);
router.put("/users/:id/role",     ...adminOnly, adminController.updateUserRole);
router.delete("/users/:id",       ...adminOnly, adminController.deleteUser);

//LISTINGS 
router.get("/listings",               ...adminOnly, adminController.getAllListings);
router.get("/listings/pending",       ...adminOnly, adminController.getPendingListings);
router.put("/listings/:id/approve",   ...adminOnly, adminController.approveListing);
router.put("/listings/:id/reject",    ...adminOnly, adminController.rejectListing);
router.delete("/listings/:id",        ...adminOnly, adminController.forcedDeleteListing);

// VETS
router.get("/vets",                                       ...adminOnly, adminController.getAllVets);
router.get("/vets/pending",                               ...adminOnly, adminController.getPendingVets);
router.put("/vets/:id/approve",                           ...adminOnly, adminController.approveVet);
router.put("/vets/:id/reject",                            ...adminOnly, adminController.rejectVet);
router.get("/vets/:id/certifications",                    ...adminOnly, adminController.getVetCertifications);
router.put("/vets/:id/certifications/:certId/validate",   ...adminOnly, adminController.validateCertification);

//REPORTS
router.get("/reports",               ...adminOnly, adminController.getAllReports);
router.get("/reports/:id",           ...adminOnly, adminController.getReportById);
router.put("/reports/:id/resolve",   ...adminOnly, adminController.resolveReport);
router.put("/reports/:id/dismiss",   ...adminOnly, adminController.dismissReport);

//COMMENTS
router.get("/comments",      ...adminOnly, adminController.getAllComments);
router.delete("/comments/:id",...adminOnly, adminController.removeComment);

//CATEGORIES
router.get("/categories",         ...adminOnly, adminController.getAllCategories);
router.post("/categories",        ...adminOnly, adminController.createCategory);
router.put("/categories/:id",     ...adminOnly, adminController.updateCategory);
router.delete("/categories/:id",  ...adminOnly, adminController.deleteCategory);

//ANNOUNCEMENTS
router.get("/announcements",          ...adminOnly, adminController.getAllAnnouncements);
router.post("/announcements",         ...adminOnly, adminController.createAnnouncement);
router.put("/announcements/:id",      ...adminOnly, adminController.updateAnnouncement);
router.delete("/announcements/:id",   ...adminOnly, adminController.deleteAnnouncement);

//DISPUTES
router.get("/disputes",              ...adminOnly, adminController.getAllDisputes);
router.get("/disputes/:id",          ...adminOnly, adminController.getDisputeById);
router.put("/disputes/:id/resolve",  ...adminOnly, adminController.resolveDispute);

//ANALYTICS
router.get("/analytics",            ...adminOnly, adminController.getAnalytics);
router.get("/analytics/adoptions",  ...adminOnly, adminController.getAdoptionStats);
router.get("/analytics/vets",       ...adminOnly, adminController.getVetStats);
router.get("/analytics/users",      ...adminOnly, adminController.getUserStats);

//BACKUP & RESTORE
router.post("/backup",  ...adminOnly, adminController.backupData);
router.post("/restore", ...adminOnly, adminController.restoreData);

module.exports = router;