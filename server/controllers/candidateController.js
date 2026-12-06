import CandidateProfile from "../models/CandidateProfile.js";

export const getCandidateProfile = async (req, res) => {
    try {
        let profile = await CandidateProfile.findOne({
            user: req.user.id
        }).populate("user", "name email");

        // Create an empty profile if one does not exist
        if (!profile) {
            profile = await CandidateProfile.create({
                user: req.user.id
            });

            profile = await CandidateProfile.findById(profile._id)
                .populate("user", "name email");
        }

        return res.status(200).json({
            success: true,
            profile
        });

    } catch (error) {
        console.error("Get Candidate Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve candidate profile"
        });
    }
};


export const updateCandidateProfile = async (req, res) => {
    try {
        const {
            phone,
            headline,
            location,
            bio,
            education,
            skills,
            resumeUrl,
            portfolioUrl,
            linkedinUrl,
            githubUrl
        } = req.body;

        const allowedFields = {
            phone,
            headline,
            location,
            bio,
            education,
            skills,
            resumeUrl,
            portfolioUrl,
            linkedinUrl,
            githubUrl
        };

        const updates = {};

        Object.keys(allowedFields).forEach((key) => {
            if (allowedFields[key] !== undefined) {
                updates[key] = allowedFields[key];
            }
        });

        if (education !== undefined && !Array.isArray(education)) {
            return res.status(400).json({
                success: false,
                message: "Education must be an array"
            });
        }

        if (skills !== undefined) {
            if (!Array.isArray(skills)) {
                return res.status(400).json({
                    success: false,
                    message: "Skills must be an array"
                });
            }

            updates.skills = skills
                .filter((skill) => typeof skill === "string")
                .map((skill) => skill.trim())
                .filter((skill) => skill.length > 0);
        }

        const textFields = [
            "phone",
            "headline",
            "location",
            "bio",
            "resumeUrl",
            "portfolioUrl",
            "linkedinUrl",
            "githubUrl"
        ];

        for (const field of textFields) {
            if (
                updates[field] !== undefined &&
                typeof updates[field] !== "string"
            ) {
                return res.status(400).json({
                    success: false,
                    message: `${field} must be a string`
                });
            }
        }

        if (education !== undefined) {
            for (const entry of education) {
                if (
                    !entry ||
                    typeof entry !== "object" ||
                    Array.isArray(entry)
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid education entry"
                    });
                }

                if (
                    entry.startYear !== undefined &&
                    !Number.isInteger(Number(entry.startYear))
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid education start year"
                    });
                }

                if (
                    entry.endYear !== undefined &&
                    entry.endYear !== null &&
                    entry.endYear !== "" &&
                    !Number.isInteger(Number(entry.endYear))
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid education end year"
                    });
                }
            }
        }

        const profile = await CandidateProfile.findOneAndUpdate(
            { user: req.user.id },
            {
                $set: updates,
                $setOnInsert: { user: req.user.id }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        ).populate("user", "name email");

        return res.status(200).json({
            success: true,
            message: "Candidate profile updated successfully",
            profile
        });

    } catch (error) {
        console.error("Update Candidate Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update candidate profile"
        });
    }
};