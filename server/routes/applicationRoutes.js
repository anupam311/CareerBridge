import express from "express";

import {
    applyForJob,
    getMyApplications
} from "../controllers/applicationController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("candidate"));

router.post("/:jobId", applyForJob);
router.get("/my-applications", getMyApplications);

export default router;