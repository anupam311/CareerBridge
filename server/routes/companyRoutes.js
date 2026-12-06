import express from "express";

import {
    getCompany,
    updateCompany
} from "../controllers/companyController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("employer"));

router.get("/company", getCompany);
router.put("/company", updateCompany);

export default router;