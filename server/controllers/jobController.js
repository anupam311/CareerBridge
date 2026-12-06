import Job from "../models/Job.js";
import Company from "../models/Company.js";
import {
    getPagination,
    getPaginationMetadata
} from "../utils/pagination.js";

export const createJob = async (req, res) => {
    try {
        const {
            title,
            description,
            requirements,
            responsibilities,
            skills,
            type,
            location,
            salary,
            deadline
        } = req.body;

        if (
            !title ||
            !description ||
            !type ||
            !location ||
            !deadline
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required job fields"
            });
        }

        const validTypes = [
            "Full-time",
            "Part-time",
            "Internship",
            "Contract"
        ];

        if (!validTypes.includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job type"
            });
        }

        const deadlineDate = new Date(deadline);

        if (Number.isNaN(deadlineDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid application deadline"
            });
        }

        if (deadlineDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Deadline must be in the future"
            });
        }

        const company = await Company.findOne({
            owner: req.user.id
        });

        if (!company) {
            return res.status(400).json({
                success: false,
                message: "Create a company profile before posting jobs"
            });
        }

        if (company.verificationStatus !== "approved") {
            return res.status(403).json({
                success: false,
                message: "Your company must be approved before posting jobs"
            });
        }

        const job = await Job.create({
            company: company._id,
            title: title.trim(),
            description: description.trim(),
            requirements: Array.isArray(requirements) ? requirements : [],
            responsibilities: Array.isArray(responsibilities) ? responsibilities : [],
            skills: Array.isArray(skills) ? skills : [],
            type,
            location: location.trim(),
            salary: salary || "Not disclosed",
            deadline: deadlineDate
        });

        return res.status(201).json({
            success: true,
            message: "Job created successfully",
            job
        });

    } catch (error) {
        console.error("Create Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create job"
        });
    }
};


export const getMyJobs = async (req, res) => {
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

        const { page, limit, skip } = getPagination(req.query);

        const filter = {
            company: company._id
        };

        const [jobs, totalJobs, publishedJobs] = await Promise.all([
            Job.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Job.countDocuments(filter),

            Job.countDocuments({
                ...filter,
                status: "published"
            })
        ]);

        return res.status(200).json({
            success: true,
            count: totalJobs,
            totalJobs,
            stats: {
                totalJobs,
                publishedJobs
            },
            jobs,
            pagination: getPaginationMetadata(
                page,
                limit,
                totalJobs
            )
        });

    } catch (error) {
        console.error("Get My Jobs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve jobs"
        });
    }
};


export const updateJob = async (req, res) => {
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
            _id: req.params.id,
            company: company._id
        });

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or access denied"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "requirements",
            "responsibilities",
            "skills",
            "type",
            "location",
            "salary",
            "deadline"
        ];

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                job[field] = req.body[field];
            }
        }

        if (job.deadline <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Deadline must be in the future"
            });
        }

        await job.save();

        return res.status(200).json({
            success: true,
            message: "Job updated successfully",
            job
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID or field value"
            });
        }

        console.error("Update Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update job"
        });
    }
};


export const updateJobStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["draft", "published", "closed"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job status"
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

        const job = await Job.findOne({
            _id: req.params.id,
            company: company._id
        });

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or access denied"
            });
        }

        if (
            status === "published" &&
            company.verificationStatus !== "approved"
        ) {
            return res.status(403).json({
                success: false,
                message: "Company approval is required to publish jobs"
            });
        }

        if (status === "published" && job.deadline <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Cannot publish a job with an expired deadline"
            });
        }

        job.status = status;
        await job.save();

        return res.status(200).json({
            success: true,
            message: `Job ${status} successfully`,
            job
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        console.error("Update Job Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update job status"
        });
    }
};


export const deleteJob = async (req, res) => {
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

        const job = await Job.findOneAndDelete({
            _id: req.params.id,
            company: company._id
        });

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or access denied"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Job deleted successfully"
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        console.error("Delete Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete job"
        });
    }
};

export const getMyJobById = async (req, res) => {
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
            _id: req.params.id,
            company: company._id
        }).populate("company");

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or access denied"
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

        console.error("Get My Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve job"
        });
    }
};