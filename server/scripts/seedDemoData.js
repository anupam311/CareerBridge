import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import User from "../models/User.js";
import CandidateProfile from "../models/CandidateProfile.js";
import Company from "../models/Company.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import Notification from "../models/Notification.js";

dotenv.config();
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const here = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(here, "../data/demo-data.json"), "utf8"));
const demoRegex = /@demo\.careerbridge\.test$/i;

async function seed() {
  let connected = false;
  try {
    if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing from server/.env");
    await mongoose.connect(process.env.MONGO_URI);
    connected = true;
    console.log("Connected to MongoDB.");

    const existing = await User.find({ email: { $regex: demoRegex } }).select("_id");
    if (existing.length && !process.argv.includes("--reset-demo")) {
      throw new Error("Demo accounts already exist. To rebuild only demo data, run: npm.cmd run seed:demo -- --reset-demo");
    }

    if (existing.length) {
      const userIds = existing.map(x => x._id);
      const companyDocs = await Company.find({ owner: { $in: userIds } }).select("_id");
      const companyIds = companyDocs.map(x => x._id);
      const jobDocs = await Job.find({ company: { $in: companyIds } }).select("_id");
      const jobIds = jobDocs.map(x => x._id);
      const appDocs = await Application.find({ $or: [{ candidate: { $in: userIds } }, { job: { $in: jobIds } }] }).select("_id");
      const appIds = appDocs.map(x => x._id);
      await Notification.deleteMany({ $or: [{ user: { $in: userIds } }, { relatedApplication: { $in: appIds } }] });
      await Application.deleteMany({ _id: { $in: appIds } });
      await Job.deleteMany({ _id: { $in: jobIds } });
      await Company.deleteMany({ _id: { $in: companyIds } });
      await CandidateProfile.deleteMany({ user: { $in: userIds } });
      await User.deleteMany({ _id: { $in: userIds } });
      console.log("Previous demo records removed; non-demo records were preserved.");
    }

    const passwordHash = await bcrypt.hash(data.meta.demoPassword, 10);
    const userIds = new Map();
    for (const u of data.users) {
      const doc = await User.create({ name: u.name, email: u.email, passwordHash, role: u.role, isActive: u.isActive });
      userIds.set(u.key, doc._id);
    }

    await CandidateProfile.insertMany(data.candidateProfiles.map(p => ({
      user: userIds.get(p.userKey), phone: p.phone, headline: p.headline, location: p.location,
      bio: p.bio, education: p.education, skills: p.skills, resumeUrl: p.resumeUrl,
      portfolioUrl: p.portfolioUrl, linkedinUrl: p.linkedinUrl, githubUrl: p.githubUrl
    })));

    const companyIds = new Map();
    for (const c of data.companies) {
      const doc = await Company.create({ owner: userIds.get(c.ownerKey), name: c.name, description: c.description,
        website: c.website, industry: c.industry, location: c.location, logoUrl: c.logoUrl,
        verificationStatus: c.verificationStatus });
      companyIds.set(c.key, doc._id);
    }

    const jobIds = new Map();
    for (const j of data.jobs) {
      const doc = await Job.create({ company: companyIds.get(j.companyKey), title: j.title, description: j.description,
        requirements: j.requirements, responsibilities: j.responsibilities, skills: j.skills, type: j.type,
        location: j.location, salary: j.salary, deadline: new Date(j.deadline), status: j.status });
      jobIds.set(j.key, doc._id);
    }

    const appIds = new Map();
    for (const a of data.applications) {
      const doc = await Application.create({ job: jobIds.get(a.jobKey), candidate: userIds.get(a.candidateKey),
        resumeSnapshot: a.resumeSnapshot, coverLetter: a.coverLetter, status: a.status, appliedAt: new Date(a.appliedAt) });
      appIds.set(a.key, doc._id);
    }

    await Notification.insertMany(data.notifications.map(n => ({
      user: userIds.get(n.userKey), message: n.message, type: n.type,
      relatedApplication: n.applicationKey ? appIds.get(n.applicationKey) : null, isRead: n.isRead
    })));

    console.log("\nDEMO SEED COMPLETE");
    console.table({ users: data.users.length, candidateProfiles: data.candidateProfiles.length,
      companies: data.companies.length, jobs: data.jobs.length, applications: data.applications.length,
      notifications: data.notifications.length });
    console.log("Shared password:", data.meta.demoPassword);
    console.log("Candidate: candidate01@demo.careerbridge.test");
    console.log("Employer: candidate? No — employer01@demo.careerbridge.test");
    console.log("Admin: admin@demo.careerbridge.test");
  } catch (err) {
    console.error("\nDemo seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    if (connected) await mongoose.disconnect();
  }
}
seed();
