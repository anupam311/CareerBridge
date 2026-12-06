import mongoose from "mongoose";

const educationSchema = new mongoose.Schema({
    institution: {
        type: String,
        trim: true
    },
    degree: {
        type: String,
        trim: true
    },
    fieldOfStudy: {
        type: String,
        trim: true
    },
    startYear: {
        type: Number
    },
    endYear: {
        type: Number
    },
    grade: {
        type: String,
        trim: true
    }
});

const candidateProfileSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },
        phone: {
            type: String,
            trim: true,
            default: ""
        },
        headline: {
            type: String,
            trim: true,
            default: ""
        },
        location: {
            type: String,
            trim: true,
            default: ""
        },
        bio: {
            type: String,
            trim: true,
            default: ""
        },
        education: {
            type: [educationSchema],
            default: []
        },
        skills: {
            type: [String],
            default: []
        },
        resumeUrl: {
            type: String,
            trim: true,
            default: ""
        },
        portfolioUrl: {
            type: String,
            trim: true,
            default: ""
        },
        linkedinUrl: {
            type: String,
            trim: true,
            default: ""
        },
        githubUrl: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

const CandidateProfile = mongoose.model(
    "CandidateProfile",
    candidateProfileSchema
);

export default CandidateProfile;
