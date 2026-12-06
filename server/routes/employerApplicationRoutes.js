import express from "express";

import {
    getJobApplicants,
    updateApplicationStatus
} from "../controllers/employerApplicationController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("employer"));

router.get("/jobs/:jobId/applications", getJobApplicants);
router.patch(
    "/applications/:applicationId/status",
    updateApplicationStatus
);

export default router;