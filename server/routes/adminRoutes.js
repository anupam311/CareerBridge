import express from "express";

import {
    getAdminStats,
    getAllUsers,
    updateUserStatus,
    getAllCompanies,
    updateCompanyVerification,
    getAllJobs,
    adminDeleteJob
} from "../controllers/adminController.js";

import validateObjectId from "../middleware/validateObjectId.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("admin"));

router.get("/stats", getAdminStats);

router.get("/users", getAllUsers);
router.patch(
    "/users/:userId/status", 
    validateObjectId("userId"),
    updateUserStatus
);

router.get("/companies", getAllCompanies);
router.patch(
    "/companies/:companyId/verification",
    validateObjectId("companyId"),
    updateCompanyVerification
);

router.get("/jobs", getAllJobs);
router.delete(
    "/jobs/:jobId",
    validateObjectId("jobId"), 
    adminDeleteJob
);

export default router;