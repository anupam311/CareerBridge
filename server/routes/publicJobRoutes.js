import express from "express";
import mongoose from "mongoose";

import {
    getPublicJobs,
    getPublicJobById
} from "../controllers/publicJobController.js";

const router = express.Router();

router.get("/", getPublicJobs);

router.get("/:id", (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return next();
    }

    return getPublicJobById(req, res, next);
});

export default router;