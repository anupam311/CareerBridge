import Application from "../models/Application.js";
import Company from "../models/Company.js";
import Job from "../models/Job.js";
import CandidateProfile from "../models/CandidateProfile.js";
import Notification from "../models/Notification.js";
import {
    getPagination,
    getPaginationMetadata
} from "../utils/pagination.js";

export const getJobApplicants = async (req, res) => {
    try {
        const company = await Company.findOne({
            owner: req.user.id
        });

        if (!company) {
            return res.status(404).json({
                success: false,
                message: "Company profile not found"
            });
        }

        const job = await Job.findOne({
            _id: req.params.jobId,
            company: company._id
        });

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or access denied"
            });
        }

        const { page, limit, skip } = getPagination(req.query);

        const filter = {
            job: job._id
        };

        const [applications, totalApplicants] = await Promise.all([
            Application.find(filter)
                .populate("candidate", "name email")
                .sort({ appliedAt: -1 })
                .skip(skip)
                .limit(limit),

            Application.countDocuments(filter)
        ]);

        // Retrieve profiles only for candidates on the current page.
        const candidateIds = applications
            .filter(application => application.candidate)
            .map(application => application.candidate._id);

        const profiles = await CandidateProfile.find({
            user: { $in: candidateIds }
        });

        const profileMap = new Map(
            profiles.map(profile => [
                profile.user.toString(),
                profile
            ])
        );

        const applicants = applications.map(application => {
            const applicationObject = application.toObject();

            const candidateId = application.candidate?._id?.toString();

            return {
                ...applicationObject,
                candidateProfile: candidateId
                    ? profileMap.get(candidateId) || null
                    : null
            };
        });

        return res.status(200).json({
            success: true,
            job: {
                id: job._id,
                title: job.title
            },
            count: totalApplicants,
            totalApplicants,
            applicants,
            pagination: getPaginationMetadata(
                page,
                limit,
                totalApplicants
            )
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        console.error("Get Job Applicants Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve applicants"
        });
    }
};


export const updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "pending",
            "reviewing",
            "shortlisted",
            "rejected",
            "accepted"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status"
            });
        }

        const company = await Company.findOne({
            owner: req.user.id
        });

        if (!company) {
            return res.status(404).json({
                success: false,
                message: "Company profile not found"
            });
        }

        const application = await Application.findById(
            req.params.applicationId
        ).populate("job", "title company");

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        if (
            application.job.company.toString() !==
            company._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot manage this application"
            });
        }

        if (application.status === "withdrawn") {
            return res.status(400).json({
                success: false,
                message: "Withdrawn applications cannot be changed"
            });
        }

        const previousStatus = application.status;

        if (previousStatus === status) {
            return res.status(200).json({
                success: true,
                message: "Application already has this status",
                application
            });
        }

        application.status = status;
        await application.save();

        await Notification.create({
            user: application.candidate,
            message: `Your application for "${application.job.title}" has been marked as ${status}.`,
            type: "application_status",
            relatedApplication: application._id
        });

        return res.status(200).json({
            success: true,
            message: "Application status updated successfully",
            application
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        console.error("Update Application Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update application status"
        });
    }
};