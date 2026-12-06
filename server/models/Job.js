import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
    {
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: true
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            required: true,
            trim: true
        },
        requirements: {
            type: [String],
            default: []
        },
        responsibilities: {
            type: [String],
            default: []
        },
        skills: {
            type: [String],
            default: []
        },
        type: {
            type: String,
            enum: ["Full-time", "Part-time", "Internship", "Contract"],
            required: true
        },
        location: {
            type: String,
            required: true,
            trim: true
        },
        salary: {
            type: String,
            trim: true,
            default: "Not disclosed"
        },
        deadline: {
            type: Date,
            required: true
        },
        status: {
            type: String,
            enum: ["draft", "published", "closed"],
            default: "draft"
        }
    },
    {
        timestamps: true
    }
);

const Job = mongoose.model("Job", jobSchema);

export default Job;