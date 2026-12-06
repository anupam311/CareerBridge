import Company from "../models/Company.js";

export const getCompany = async (req, res) => {
    try {
        const company = await Company.findOne({
            owner: req.user.id
        }).populate("owner", "name email");

        if (!company) {
            return res.status(404).json({
                success: false,
                message: "Company profile not found. Please create one."
            });
        }

        return res.status(200).json({
            success: true,
            company
        });

    } catch (error) {
        console.error("Get Company Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve company profile"
        });
    }
};


export const updateCompany = async (req, res) => {
    try {
        const {
            name,
            description,
            website,
            industry,
            location,
            logoUrl
        } = req.body;

        const updates = {
            name,
            description,
            website,
            industry,
            location,
            logoUrl
        };

        Object.keys(updates).forEach((key) => {
            if (updates[key] === undefined) {
                delete updates[key];
            }
        });

        for (const [field, value] of Object.entries(updates)) {
            if (typeof value !== "string") {
                return res.status(400).json({
                    success: false,
                    message: `${field} must be a string`
                });
            }

            updates[field] = value.trim();
        }

        if (!updates.name) {
            const existingCompany = await Company.findOne({
                owner: req.user.id
            });

            if (!existingCompany || updates.name === "") {
                return res.status(400).json({
                    success: false,
                    message: "Company name is required"
                });
            }
        }

        const company = await Company.findOneAndUpdate(
            { owner: req.user.id },
            {
                $set: updates,
                $setOnInsert: {
                    owner: req.user.id,
                    verificationStatus: "pending"
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        ).populate("owner", "name email");

        return res.status(200).json({
            success: true,
            message: "Company profile saved successfully",
            company
        });

    } catch (error) {
        console.error("Update Company Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save company profile"
        });
    }
};