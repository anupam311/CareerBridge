import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
    {
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: true
        },
        candidate: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        resumeSnapshot: {
            type: String,
            required: true
        },
        coverLetter: {
            type: String,
            trim: true,
            default: ""
        },
        status: {
            type: String,
            enum: [
                "pending",
                "reviewing",
                "shortlisted",
                "rejected",
                "accepted",
                "withdrawn"
            ],
            default: "pending"
        },
        appliedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

applicationSchema.index(
    { job: 1, candidate: 1 },
    { unique: true }
);

const Application = mongoose.model("Application", applicationSchema);

export default Application;