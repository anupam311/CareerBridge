import Application from "../models/Application.js";
import Job from "../models/Job.js";
import CandidateProfile from "../models/CandidateProfile.js";
import {
    getPagination,
    getPaginationMetadata
} from "../utils/pagination.js";

export const applyForJob = async (req, res) => {
    try {
        const { coverLetter } = req.body;

        if (
            coverLetter !== undefined &&
            typeof coverLetter !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Cover letter must be a string"
            });
        }

        const job = await Job.findOne({
            _id: req.params.jobId,
            status: "published",
            deadline: { $gt: new Date() }
        });

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or applications are closed"
            });
        }

        const candidateProfile = await CandidateProfile.findOne({
            user: req.user.id
        });

        if (!candidateProfile || !candidateProfile.resumeUrl) {
            return res.status(400).json({
                success: false,
                message: "Please add your resume link to your profile before applying"
            });
        }

        const existingApplication = await Application.findOne({
            job: job._id,
            candidate: req.user.id
        });

        if (existingApplication) {
            return res.status(409).json({
                success: false,
                message: "You have already applied for this job"
            });
        }

        const application = await Application.create({
            job: job._id,
            candidate: req.user.id,
            resumeSnapshot: candidateProfile.resumeUrl,
            coverLetter: coverLetter ? coverLetter.trim() : ""
        });

        return res.status(201).json({
            success: true,
            message: "Job application submitted successfully",
            application
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already applied for this job"
            });
        }

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        console.error("Apply For Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit job application"
        });
    }
};


export const getMyApplications = async (req, res) => {
    try {
        const { page, limit, skip } = getPagination(req.query);

        const filter = {
            candidate: req.user.id
        };

        const [
            applications,
            totalApplications,
            shortlistedApplications
        ] = await Promise.all([
            Application.find(filter)
                .populate({
                    path: "job",
                    select: "title type location salary deadline status company",
                    populate: {
                        path: "company",
                        select: "name logoUrl location"
                    }
                })
                .sort({ appliedAt: -1 })
                .skip(skip)
                .limit(limit),

            Application.countDocuments(filter),

            Application.countDocuments({
                ...filter,
                status: "shortlisted"
            })
        ]);

        return res.status(200).json({
            success: true,
            count: totalApplications,
            totalApplications,
            stats: {
                totalApplications,
                shortlistedApplications
            },
            applications,
            pagination: getPaginationMetadata(
                page,
                limit,
                totalApplications
            )
        });

    } catch (error) {
        console.error("Get My Applications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve your applications"
        });
    }
};