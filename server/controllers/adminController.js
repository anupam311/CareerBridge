import User from "../models/User.js";
import Company from "../models/Company.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import {
    getPagination,
    getPaginationMetadata
} from "../utils/pagination.js";

export const getAdminStats = async (req, res) => {
    try {
        const [
            totalUsers,
            totalCandidates,
            totalEmployers,
            totalCompanies,
            pendingCompanies,
            totalJobs,
            publishedJobs,
            totalApplications
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "candidate" }),
            User.countDocuments({ role: "employer" }),
            Company.countDocuments(),
            Company.countDocuments({ verificationStatus: "pending" }),
            Job.countDocuments(),
            Job.countDocuments({ status: "published" }),
            Application.countDocuments()
        ]);

        return res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalCandidates,
                totalEmployers,
                totalCompanies,
                pendingCompanies,
                totalJobs,
                publishedJobs,
                totalApplications
            }
        });

    } catch (error) {
        console.error("Admin Stats Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve dashboard statistics"
        });
    }
};


export const getAllUsers = async (req, res) => {
    try {
        const { page, limit, skip } = getPagination(req.query);

        const filter = {};

        if (["candidate", "employer", "admin"].includes(req.query.role)) {
            filter.role = req.query.role;
        }

        if (req.query.search?.trim()) {
            const search = req.query.search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } }
            ];
        }

        const [users, totalUsers] = await Promise.all([
            User.find(filter)
                .select("name email role isActive createdAt")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            User.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            totalUsers,
            users,
            pagination: getPaginationMetadata(
                page,
                limit,
                totalUsers
            )
        });

    } catch (error) {
        console.error("Get All Users Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve users"
        });
    }
};


export const updateUserStatus = async (req, res) => {
    try {
        const { isActive } = req.body;

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be true or false"
            });
        }

        if (req.params.userId === req.user.id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own account status"
            });
        }

        const user = await User.findById(req.params.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.role === "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin accounts cannot be managed through this endpoint"
            });
        }

        user.isActive = isActive;
        await user.save();

        return res.status(200).json({
            success: true,
            message: `User ${isActive ? "activated" : "deactivated"} successfully`,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive
            }
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        console.error("Update User Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update user status"
        });
    }
};


export const getAllCompanies = async (req, res) => {
    try {
        const { page, limit, skip } = getPagination(req.query);

        const filter = {};

        if (
            ["pending", "approved", "rejected"].includes(
                req.query.status
            )
        ) {
            filter.verificationStatus = req.query.status;
        }

        const [companies, totalCompanies] = await Promise.all([
            Company.find(filter)
                .populate("owner", "name email")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Company.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: totalCompanies,
            totalCompanies,
            companies,
            pagination: getPaginationMetadata(
                page,
                limit,
                totalCompanies
            )
        });

    } catch (error) {
        console.error("Get All Companies Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve companies"
        });
    }
};


export const updateCompanyVerification = async (req, res) => {
    try {
        const { verificationStatus } = req.body;

        if (!["approved", "rejected", "pending"].includes(verificationStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid verification status"
            });
        }

        const company = await Company.findByIdAndUpdate(
            req.params.companyId,
            { verificationStatus },
            {
                new: true,
                runValidators: true
            }
        ).populate("owner", "name email");

        if (!company) {
            return res.status(404).json({
                success: false,
                message: "Company not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: `Company verification status changed to ${verificationStatus}`,
            company
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid company ID"
            });
        }

        console.error("Update Company Verification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update company verification"
        });
    }
};


export const getAllJobs = async (req, res) => {
    try {
        const { page, limit, skip } = getPagination(req.query);

        const filter = {};

        const [jobs, totalJobs] = await Promise.all([
            Job.find(filter)
                .populate("company", "name location verificationStatus")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Job.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: totalJobs,
            totalJobs,
            jobs,
            pagination: getPaginationMetadata(
                page,
                limit,
                totalJobs
            )
        });

    } catch (error) {
        console.error("Admin Get Jobs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve jobs"
        });
    }
};


export const adminDeleteJob = async (req, res) => {
    try {
        const job = await Job.findByIdAndDelete(req.params.jobId);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        await Application.deleteMany({ job: job._id });

        return res.status(200).json({
            success: true,
            message: "Job and its applications deleted successfully"
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        console.error("Admin Delete Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete job"
        });
    }
};