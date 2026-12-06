import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, Building2, Check, Plus, ExternalLink, Pencil, Trash2, CheckCircle2 } from "lucide-react";
import api, { getErrorMessage, unwrap } from "../api.js";
import { getId, listFrom, dateText } from "../utils.js";
import { Field, PageTitle, StatCard, Loading, Empty, Notice, StatusBadge, EmployerJobRow, Pagination } from "../components/UI.jsx";

function EmployerDashboard() {
    const [company, setCompany] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            api.get("/employer/company").catch(() => null),
            api.get("/jobs/my-jobs", {
                params: { page: 1, limit: 4 }
            }).catch(() => null)
        ])
            .then(([companyResponse, jobsResponse]) => {
                if (companyResponse) {
                    const data = unwrap(companyResponse);
                    setCompany(data.company || data);
                }

                if (jobsResponse) {
                    const data = unwrap(jobsResponse);
                    setJobs(listFrom(data, "jobs"));
                    setStats(data.stats || null);
                }
            })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <Loading />;

    return (
        <>
            <PageTitle
                eyebrow="EMPLOYER WORKSPACE"
                title="Build your team"
                description="Manage your company presence and find the people who will move your business forward."
                action={
                    <Link to="/employer/jobs/new" className="btn btn-primary">
                        <Plus size={17} /> Post a job
                    </Link>
                }
            />

            <div className="stats-grid">
                <StatCard
                    label="Total job posts"
                    value={stats?.totalJobs ?? "—"}
                    icon={BriefcaseBusiness}
                />

                <StatCard
                    label="Published roles"
                    value={stats?.publishedJobs ?? "—"}
                    icon={CheckCircle2}
                />

                <StatCard
                    label="Company status"
                    value={company?.verificationStatus || "Not submitted"}
                    icon={Building2}
                />
            </div>

            <div className="content-grid">
                <section className="panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Your latest jobs</h2>
                            <p>Keep your openings up to date.</p>
                        </div>

                        <Link className="text-link" to="/employer/jobs">
                            Manage all <ArrowRight size={15} />
                        </Link>
                    </div>

                    {jobs.length ? (
                        jobs.map(job => (
                            <EmployerJobRow key={getId(job)} job={job} />
                        ))
                    ) : (
                        <Empty
                            title="No jobs posted yet"
                            text="Create your first listing to start reaching candidates."
                            action={
                                <Link
                                    className="btn btn-primary"
                                    to="/employer/jobs/new"
                                >
                                    Post a job
                                </Link>
                            }
                        />
                    )}
                </section>

                <section className="panel profile-progress">
                    <div className="panel-heading">
                        <div>
                            <h2>Company profile</h2>
                            <p>Your public employer identity.</p>
                        </div>
                        <Building2 size={20} />
                    </div>

                    <div className="company-status">
                        <StatusBadge
                            status={company?.verificationStatus || "not submitted"}
                        />
                    </div>

                    <p>{company?.name || "Add your company details to get started."}</p>

                    <Link
                        to="/employer/company"
                        className="btn btn-light btn-block"
                    >
                        Manage company <ArrowRight size={15} />
                    </Link>
                </section>
            </div>
        </>
    );
}

function CompanyPage() { const [form,setForm]=useState({name:"",description:"",website:"",industry:"",location:"",logoUrl:""});const [status,setStatus]=useState("");const [loading,setLoading]=useState(true);const [message,setMessage]=useState("");useEffect(()=>{api.get("/employer/company").then(r=>{const c=unwrap(r).company||unwrap(r);setForm(f=>({...f,...c}));setStatus(c.verificationStatus||"pending");}).catch(e=>{if(e.response?.status!==404)setMessage(getErrorMessage(e));}).finally(()=>setLoading(false));},[]);const save=async(e)=>{e.preventDefault();try{const r=await api.put("/employer/company",form);const c=unwrap(r).company||unwrap(r);setStatus(c.verificationStatus||status);setMessage("Company profile saved.");}catch(e){setMessage(getErrorMessage(e));}};if(loading)return <Loading/>;return <><PageTitle eyebrow="COMPANY PROFILE" title="Your company presence" description="Give candidates a clear picture of your team and what you do."/><form className="panel form-panel" onSubmit={save}><div className="company-verification-line"><div><h2>Company information</h2><p>Verification status: <StatusBadge status={status||"pending"}/></p></div><Building2 size={22}/></div><div className="form-grid"><Field label="Company name"><input required value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})}/></Field><Field label="Industry"><input value={form.industry||""} onChange={e=>setForm({...form,industry:e.target.value})} placeholder="Technology, Finance…"/></Field><Field label="Website"><input type="url" value={form.website||""} onChange={e=>setForm({...form,website:e.target.value})} placeholder="https://company.com"/></Field><Field label="Location"><input value={form.location||""} onChange={e=>setForm({...form,location:e.target.value})} placeholder="City, Country"/></Field><div className="full-span"><Field label="Logo URL"><input type="url" value={form.logoUrl||""} onChange={e=>setForm({...form,logoUrl:e.target.value})} placeholder="https://…"/></Field><Field label="Company description"><textarea rows="6" value={form.description||""} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Tell candidates about your company…"/></Field></div></div>{message&&<Notice type={message.includes("saved")?"success":"error"} text={message}/>}<div className="form-actions"><button className="btn btn-primary">Save company profile <Check size={16}/></button></div></form></>; }

function EmployerJobsPage() {
    const [jobs, setJobs] = useState([]);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = async (requestedPage = page) => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/jobs/my-jobs", {
                params: {
                    page: requestedPage,
                    limit: 10
                }
            });

            const data = unwrap(response);

            setJobs(listFrom(data, "jobs"));
            setPagination(data.pagination);
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load(page);
    }, [page]);

    const changeStatus = async (job, status) => {
        try {
            await api.patch(`/jobs/${getId(job)}/status`, { status });

            setJobs(old =>
                old.map(item =>
                    getId(item) === getId(job)
                        ? { ...item, status }
                        : item
                )
            );
        } catch (error) {
            setError(getErrorMessage(error));
        }
    };

    const remove = async job => {
        if (!window.confirm(
            `Delete "${job.title}"? This action cannot be undone.`
        )) {
            return;
        }

        try {
            await api.delete(`/jobs/${getId(job)}`);

            if (jobs.length === 1 && page > 1) {
                setPage(old => old - 1);
            } else {
                load(page);
            }
        } catch (error) {
            setError(getErrorMessage(error));
        }
    };

    return (
        <>
            <PageTitle
                eyebrow="JOB MANAGEMENT"
                title="Manage your openings"
                description="Create, update and monitor your job listings."
                action={
                    <Link to="/employer/jobs/new" className="btn btn-primary">
                        <Plus size={17} /> Create job
                    </Link>
                }
            />

            {error && <Notice type="error" text={error} />}

            {loading ? (
                <Loading />
            ) : jobs.length ? (
                <>
                    <div className="panel table-panel">
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Job title</th>
                                        <th>Type</th>
                                        <th>Applicants</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {jobs.map(job => (
                                        <tr key={getId(job)}>
                                            <td>
                                                <b>{job.title}</b>
                                                <small className="table-sub">
                                                    {job.location}
                                                </small>
                                            </td>

                                            <td>{job.type}</td>

                                            <td>
                                                <Link
                                                    className="text-link"
                                                    to={`/employer/jobs/${getId(job)}/applicants`}
                                                >
                                                    View applicants
                                                </Link>
                                            </td>

                                            <td>
                                                <StatusBadge status={job.status} />
                                            </td>

                                            <td>
                                                <div className="table-actions">
                                                    <Link
                                                        className="icon-button"
                                                        title="Edit"
                                                        to={`/employer/jobs/${getId(job)}/edit`}
                                                    >
                                                        <Pencil size={16} />
                                                    </Link>

                                                    <select
                                                        className="mini-select"
                                                        value={job.status}
                                                        onChange={e =>
                                                            changeStatus(job, e.target.value)
                                                        }
                                                    >
                                                        <option value="draft">Draft</option>
                                                        <option value="published">Published</option>
                                                        <option value="closed">Closed</option>
                                                    </select>

                                                    <button
                                                        className="icon-button danger-icon"
                                                        title="Delete"
                                                        onClick={() => remove(job)}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <Pagination
                        currentPage={pagination?.currentPage || page}
                        totalPages={pagination?.totalPages || 1}
                        onPageChange={setPage}
                    />
                </>
            ) : (
                <Empty
                    title="No job listings yet"
                    text="Create a job listing and start receiving applications."
                    action={
                        <Link
                            className="btn btn-primary"
                            to="/employer/jobs/new"
                        >
                            Create your first job
                        </Link>
                    }
                />
            )}
        </>
    );
}


function JobFormPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = Boolean(id);

    const [form, setForm] = useState({
        title: "",
        description: "",
        requirements: "",
        responsibilities: "",
        skills: "",
        type: "Internship",
        location: "",
        salary: "",
        deadline: "",
        status: "draft"
    });

    const [loading, setLoading] = useState(isEditing);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    // Load existing job when editing
    useEffect(() => {
        if (!isEditing) return;

        const loadJob = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await api.get(`/jobs/my-jobs/${id}`);
                const data = unwrap(response);
                const job = data.job;

                if (!job) {
                    throw new Error("Job details could not be found.");
                }

                setForm({
                    title: job.title || "",
                    description: job.description || "",
                    requirements: job.requirements || "",

                    responsibilities: Array.isArray(job.responsibilities)
                        ? job.responsibilities.join("\n")
                        : job.responsibilities || "",

                    skills: Array.isArray(job.skills)
                        ? job.skills.join(", ")
                        : job.skills || "",

                    type: job.type || "Internship",
                    location: job.location || "",
                    salary: job.salary || "",

                    deadline: job.deadline
                        ? new Date(job.deadline).toISOString().slice(0, 10)
                        : "",

                    status: job.status || "draft"
                });
            } catch (err) {
                setError(getErrorMessage(err));
            } finally {
                setLoading(false);
            }
        };

        loadJob();
    }, [id, isEditing]);

    // Update individual form fields
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Submit the form
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setBusy(true);

        try {
            const payload = {
                ...form,

                // Convert comma-separated skills into an array
                skills: form.skills
                    .split(",")
                    .map((skill) => skill.trim())
                    .filter(Boolean),

                // Convert each responsibility line into an array item
                responsibilities: form.responsibilities
                    .split("\n")
                    .map((item) => item.trim())
                    .filter(Boolean),

                // Send an empty deadline as null
                deadline: form.deadline || null
            };

            if (isEditing) {
                await api.put(`/jobs/${id}`, payload);
            } else {
                await api.post("/jobs", payload);
            }

            navigate("/employer/jobs");
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    if (loading) {
        return (
            <div className="container page-section">
                <Loading />
            </div>
        );
    }

    return (
        <div className="container page-section">
            <PageTitle
                title={isEditing ? "Edit Job" : "Post a New Job"}
                subtitle={
                    isEditing
                        ? "Update the details of your job listing."
                        : "Create a new opportunity for candidates."
                }
            />

            <form onSubmit={handleSubmit} className="form-stack">

                <Field label="Job Title">
                    <input
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        placeholder="e.g. Frontend Developer Intern"
                        required
                    />
                </Field>

                <Field label="Job Description">
                    <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        rows="5"
                        placeholder="Describe the role and what the candidate will do..."
                        required
                    />
                </Field>

                <Field label="Requirements">
                    <textarea
                        name="requirements"
                        value={form.requirements}
                        onChange={handleChange}
                        rows="4"
                        placeholder="Describe the qualifications and requirements..."
                    />
                </Field>

                <Field label="Responsibilities">
                    <textarea
                        name="responsibilities"
                        value={form.responsibilities}
                        onChange={handleChange}
                        rows="4"
                        placeholder={"Enter each responsibility on a new line"}
                    />
                </Field>

                <Field label="Required Skills">
                    <input
                        name="skills"
                        value={form.skills}
                        onChange={handleChange}
                        placeholder="React, JavaScript, HTML, CSS"
                    />
                    <small>Separate skills using commas.</small>
                </Field>

                <Field label="Job Type">
                    <select
                        name="type"
                        value={form.type}
                        onChange={handleChange}
                        required
                    >
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Internship">Internship</option>
                        <option value="Contract">Contract</option>
                    </select>
                </Field>

                <Field label="Location">
                    <input
                        name="location"
                        value={form.location}
                        onChange={handleChange}
                        placeholder="e.g. Gurugram, India or Remote"
                        required
                    />
                </Field>

                <Field label="Salary / Compensation">
                    <input
                        name="salary"
                        value={form.salary}
                        onChange={handleChange}
                        placeholder="e.g. ₹15,000/month or Negotiable"
                    />
                </Field>

                <Field label="Application Deadline">
                    <input
                        type="date"
                        name="deadline"
                        value={form.deadline}
                        onChange={handleChange}
                    />
                </Field>

                <Field label="Listing Status">
                    <select
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                    >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                    </select>
                </Field>

                {error && (
                    <Notice
                        type="error"
                        text={error}
                    />
                )}

                <div className="form-actions">
                    <button
                        type="button"
                        className="btn btn-light"
                        onClick={() => navigate("/employer/jobs")}
                        disabled={busy}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={busy}
                    >
                        {busy
                            ? "Saving..."
                            : isEditing
                                ? "Update Job"
                                : "Post Job"}
                    </button>
                </div>

            </form>
        </div>
    );
}

function ApplicantsPage() {
    const { id } = useParams();

    const [apps, setApps] = useState([]);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await api.get(
                    `/employer/jobs/${id}/applications`,
                    {
                        params: {
                            page,
                            limit: 10
                        }
                    }
                );

                const data = unwrap(response);

                setApps(listFrom(data, "applicants"));
                setPagination(data.pagination);
            } catch (error) {
                setError(getErrorMessage(error));
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [id, page]);

    const update = async (application, status) => {
        try {
            await api.patch(
                `/employer/applications/${getId(application)}/status`,
                { status }
            );

            setApps(old =>
                old.map(item =>
                    getId(item) === getId(application)
                        ? { ...item, status }
                        : item
                )
            );
        } catch (error) {
            setError(getErrorMessage(error));
        }
    };

    return (
        <>
            <PageTitle
                eyebrow="CANDIDATE PIPELINE"
                title="Applicants"
                description="Review candidates and keep their application status up to date."
                action={
                    <Link to="/employer/jobs" className="btn btn-light">
                        Back to jobs
                    </Link>
                }
            />

            {error && <Notice type="error" text={error} />}

            {loading ? (
                <Loading />
            ) : apps.length ? (
                <>
                    <div className="panel table-panel">
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Candidate</th>
                                        <th>Applied</th>
                                        <th>Resume</th>
                                        <th>Application status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {apps.map(application => (
                                        <tr key={getId(application)}>
                                            <td>
                                                <b>
                                                    {application.candidate?.name ||
                                                        application.candidateProfile?.name ||
                                                        "Candidate"}
                                                </b>

                                                <small className="table-sub">
                                                    {application.candidate?.email || ""}
                                                </small>
                                            </td>

                                            <td>{dateText(application.appliedAt)}</td>

                                            <td>
                                                {application.resumeSnapshot ? (
                                                    <a
                                                        className="text-link"
                                                        href={application.resumeSnapshot}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        View resume <ExternalLink size={13} />
                                                    </a>
                                                ) : (
                                                    "—"
                                                )}
                                            </td>

                                            <td>
                                                <select
                                                    className="mini-select"
                                                    value={application.status}
                                                    onChange={e =>
                                                        update(application, e.target.value)
                                                    }
                                                >
                                                    {[
                                                        "pending",
                                                        "reviewing",
                                                        "shortlisted",
                                                        "rejected",
                                                        "accepted"
                                                    ].map(status => (
                                                        <option key={status}>
                                                            {status}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <Pagination
                        currentPage={pagination?.currentPage || page}
                        totalPages={pagination?.totalPages || 1}
                        onPageChange={setPage}
                    />
                </>
            ) : (
                <Empty
                    title="No applicants yet"
                    text="Applications for this job will appear here."
                />
            )}
        </>
    );
}

export { EmployerDashboard, CompanyPage, EmployerJobsPage, JobFormPage, ApplicantsPage };
