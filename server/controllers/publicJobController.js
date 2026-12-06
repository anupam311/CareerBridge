import Job from "../models/Job.js";
import {getPaginationMetadata} from "../utils/pagination.js";

export const getPublicJobs = async (req, res) => {
    try {
        const {
            keyword,
            type,
            location,
            skill,
            page = 1,
            limit = 10
        } = req.query;

        const currentPage = Math.max(1, parseInt(page, 10) || 1);
        const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

        const filters = {
            status: "published",
            deadline: { $gt: new Date() }
        };

        if (keyword && keyword.trim()) {
            const searchRegex = new RegExp(
                keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            filters.$or = [
                { title: searchRegex },
                { description: searchRegex },
                { location: searchRegex }
            ];
        }

        if (type) {
            filters.type = type;
        }

        if (location && location.trim()) {
            filters.location = {
                $regex: location.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i"
            };
        }

        if (skill && skill.trim()) {
            filters.skills = {
                $regex: skill.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i"
            };
        }

        const totalJobs = await Job.countDocuments(filters);

        const jobs = await Job.find(filters)
            .populate("company", "name logoUrl location verificationStatus")
            .sort({ createdAt: -1 })
            .skip((currentPage - 1) * pageSize)
            .limit(pageSize);

        return res.status(200).json({
            success: true,
            totalJobs,
            currentPage,
            totalPages: Math.ceil(totalJobs / pageSize),
            jobs,

            pagination: getPaginationMetadata(
                currentPage,
                pageSize,
                totalJobs
            )
        });

    } catch (error) {
        console.error("Get Public Jobs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve job listings"
        });
    }
};


export const getPublicJobById = async (req, res) => {
    try {
        const job = await Job.findOne({
            _id: req.params.id,
            status: "published",
            deadline: { $gt: new Date() }
        }).populate(
            "company",
            "name description website industry location logoUrl verificationStatus"
        );

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or no longer available"
            });
        }

        return res.status(200).json({
            success: true,
            job
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        console.error("Get Public Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve job details"
        });
    }
};