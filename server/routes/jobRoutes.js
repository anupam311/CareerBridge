import express from "express";

import {
    createJob,
    getMyJobs,
    getJobById,
    updateJob,
    updateJobStatus,
    deleteJob
} from "../controllers/jobController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("employer"));

router.post("/", createJob);
router.get("/my-jobs", getMyJobs);
router.get("/:id", getJobById);
router.put("/:id", updateJob);
router.patch("/:id/status", updateJobStatus);
router.delete("/:id", deleteJob);

export default router;
