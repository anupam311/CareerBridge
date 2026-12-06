import express from "express";

import {
    getJobApplicants,
    updateApplicationStatus
} from "../controllers/employerApplicationController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import validateObjectId from "../middleware/validateObjectId.js";

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("employer"));

router.get(
    "/jobs/:jobId/applications",
    validateObjectId("jobId"),
    getJobApplicants
);

router.patch(
    "/applications/:applicationId/status",
    validateObjectId("applicationId"),
    updateApplicationStatus
);

export default router;