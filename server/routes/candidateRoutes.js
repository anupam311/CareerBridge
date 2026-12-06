import express from "express";

import {
    getCandidateProfile,
    updateCandidateProfile
} from "../controllers/candidateController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("candidate"));

router.get("/profile", getCandidateProfile);
router.put("/profile", updateCandidateProfile);

export default router;