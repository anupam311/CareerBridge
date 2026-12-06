import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bell, Check, ClipboardList, UserRound, CheckCircle2, Sparkles } from "lucide-react";
import api, { getErrorMessage, unwrap } from "../api.js";
import { getId, listFrom, dateText } from "../utils.js";
import {
    Field,
    PageTitle,
    StatCard,
    Loading,
    Empty,
    Notice,
    StatusBadge,
    ApplicationRow,
    Pagination
} from "../components/UI.jsx";

import { JobCard } from "./PublicPages.jsx";

function CandidateDashboard() {
    const [profile, setProfile] = useState(null);
    const [apps, setApps] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            api.get("/candidate/profile").catch(() => null),
            api.get("/applications/my-applications", {
                params: { page: 1, limit: 4 }
            }).catch(() => null),
            api.get("/jobs", {
                params: { limit: 3 }
            }).catch(() => null)
        ])
            .then(([profileResponse, applicationsResponse, jobsResponse]) => {
                if (profileResponse) {
                    const data = unwrap(profileResponse);
                    setProfile(data.profile || data);
                }

                if (applicationsResponse) {
                    const data = unwrap(applicationsResponse);
                    setApps(listFrom(data, "applications"));
                    setStats(data.stats || null);
                }

                if (jobsResponse) {
                    setJobs(listFrom(unwrap(jobsResponse), "jobs").slice(0, 3));
                }
            })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <Loading />;

    return (
        <>
            <PageTitle
                eyebrow="CANDIDATE WORKSPACE"
                title="Your career overview"
                description="Keep your profile fresh and stay on top of your applications."
                action={
                    <Link to="/jobs" className="btn btn-primary">
                        Explore jobs <ArrowRight size={16} />
                    </Link>
                }
            />

            <div className="stats-grid">
                <StatCard
                    label="Applications sent"
                    value={stats?.totalApplications ?? "—"}
                    icon={ClipboardList}
                />

                <StatCard
                    label="Profile skills"
                    value={profile?.skills?.length || 0}
                    icon={Sparkles}
                />

                <StatCard
                    label="Shortlisted"
                    value={stats?.shortlistedApplications ?? "—"}
                    icon={CheckCircle2}
                />
            </div>

            <div className="content-grid">
                <section className="panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Recent applications</h2>
                            <p>Track the progress of your applications.</p>
                        </div>

                        <Link className="text-link" to="/candidate/applications">
                            View all <ArrowRight size={15} />
                        </Link>
                    </div>

                    {apps.length ? (
                        <div className="compact-list">
                            {apps.map(application => (
                                <ApplicationRow
                                    key={getId(application)}
                                    application={application}
                                />
                            ))}
                        </div>
                    ) : (
                        <Empty
                            title="No applications yet"
                            text="When you apply for a role, it will appear here."
                            action={
                                <Link to="/jobs" className="text-link">
                                    Browse opportunities <ArrowRight size={15} />
                                </Link>
                            }
                        />
                    )}
                </section>

                <section className="panel profile-progress">
                    <div className="panel-heading">
                        <div>
                            <h2>Your profile</h2>
                            <p>Make a strong first impression.</p>
                        </div>
                        <UserRound size={20} />
                    </div>

                    <div className="profile-progress-number">
                        {profile?.skills?.length ? "Profile started" : "Get started"}
                    </div>

                    <p>
                        Add your headline, skills and resume so employers can learn
                        more about you.
                    </p>

                    <Link
                        to="/candidate/profile"
                        className="btn btn-light btn-block"
                    >
                        Complete profile <ArrowRight size={15} />
                    </Link>
                </section>
            </div>

            <section className="panel recommendations">
                <div className="panel-heading">
                    <div>
                        <h2>Opportunities to explore</h2>
                        <p>Recently published roles.</p>
                    </div>

                    <Link to="/jobs" className="text-link">
                        Browse all
                    </Link>
                </div>

                <div className="job-grid">
                    {jobs.map(job => (
                        <JobCard key={getId(job)} job={job} />
                    ))}
                </div>
            </section>
        </>
    );
}

function CandidateProfilePage() {
  const [form,setForm]=useState({phone:"",headline:"",location:"",bio:"",education:[],skills:[],resumeUrl:"",portfolioUrl:"",linkedinUrl:"",githubUrl:""});const [skillsText,setSkillsText]=useState("");const [loading,setLoading]=useState(true);const [message,setMessage]=useState("");
  useEffect(()=>{api.get("/candidate/profile").then(r=>{const p=unwrap(r).profile||unwrap(r);setForm(f=>({...f,...p,education:p.education||[],skills:p.skills||[]}));setSkillsText((p.skills||[]).join(", "));}).catch(e=>setMessage(getErrorMessage(e))).finally(()=>setLoading(false));},[]);
  const save=async(e)=>{e.preventDefault();setMessage("");try{await api.put("/candidate/profile",{...form,skills:skillsText.split(",").map(s=>s.trim()).filter(Boolean)});setMessage("Profile saved successfully.");}catch(e){setMessage(getErrorMessage(e));}};
  if(loading)return <Loading/>;
  return <><PageTitle eyebrow="YOUR PROFILE" title="Tell your story" description="Help employers understand your experience, strengths and goals."/><form className="panel form-panel" onSubmit={save}><h2>Personal information</h2><div className="form-grid"><Field label="Phone"><input value={form.phone||""} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="Phone number"/></Field><Field label="Professional headline"><input value={form.headline||""} onChange={e=>setForm({...form,headline:e.target.value})} placeholder="e.g. BTech student | Frontend developer"/></Field><Field label="Location"><input value={form.location||""} onChange={e=>setForm({...form,location:e.target.value})} placeholder="City, Country"/></Field><Field label="Skills (comma separated)"><input value={skillsText} onChange={e=>setSkillsText(e.target.value)} placeholder="React, Python, SQL"/></Field><div className="full-span"><Field label="About you"><textarea rows="5" value={form.bio||""} onChange={e=>setForm({...form,bio:e.target.value})} placeholder="A short introduction about your background and goals…"/></Field></div></div><h2 className="form-section-title">Links and resume</h2><div className="form-grid"><Field label="Resume URL"><input type="url" value={form.resumeUrl||""} onChange={e=>setForm({...form,resumeUrl:e.target.value})} placeholder="https://…"/></Field><Field label="Portfolio URL"><input type="url" value={form.portfolioUrl||""} onChange={e=>setForm({...form,portfolioUrl:e.target.value})} placeholder="https://…"/></Field><Field label="LinkedIn URL"><input type="url" value={form.linkedinUrl||""} onChange={e=>setForm({...form,linkedinUrl:e.target.value})} placeholder="https://linkedin.com/in/…"/></Field><Field label="GitHub URL"><input type="url" value={form.githubUrl||""} onChange={e=>setForm({...form,githubUrl:e.target.value})} placeholder="https://github.com/…"/></Field></div>{message&&<Notice type={message.includes("successfully")?"success":"error"} text={message}/>}<div className="form-actions"><button className="btn btn-primary">Save profile <Check size={16}/></button></div></form></>;
}

function CandidateApplicationsPage() {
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
                const response = await api.get("/applications/my-applications", {
                    params: {
                        page,
                        limit: 10
                    }
                });

                const data = unwrap(response);

                setApps(listFrom(data, "applications"));
                setPagination(data.pagination);
            } catch (error) {
                setError(getErrorMessage(error));
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [page]);

    return (
        <>
            <PageTitle
                eyebrow="YOUR ACTIVITY"
                title="My applications"
                description="Follow every opportunity you've applied for."
                action={
                    <Link to="/jobs" className="btn btn-primary">
                        Find jobs <ArrowRight size={16} />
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
                                        <th>Position</th>
                                        <th>Company</th>
                                        <th>Applied</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {apps.map(application => (
                                        <tr key={getId(application)}>
                                            <td>
                                                <b>{application.job?.title || "Job"}</b>
                                            </td>

                                            <td>
                                                {application.job?.company?.name || "—"}
                                            </td>

                                            <td>{dateText(application.appliedAt)}</td>

                                            <td>
                                                <StatusBadge status={application.status} />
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
                    title="Nothing here yet"
                    text="Your submitted applications will appear here."
                    action={
                        <Link to="/jobs" className="btn btn-primary">
                            Explore jobs
                        </Link>
                    }
                />
            )}
        </>
    );
}

function NotificationsPage() {
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await api.get("/notifications", {
                    params: {
                        page,
                        limit: 10
                    }
                });

                const data = unwrap(response);

                setItems(listFrom(data, "notifications"));
                setPagination(data.pagination);
            } catch (error) {
                setError(getErrorMessage(error));
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [page]);

    const mark = async id => {
        try {
            await api.patch(`/notifications/${id}/read`);

            setItems(old =>
                old.map(notification =>
                    getId(notification) === id
                        ? { ...notification, isRead: true }
                        : notification
                )
            );
        } catch (error) {
            setError(getErrorMessage(error));
        }
    };

    const markAll = async () => {
        try {
            await api.patch("/notifications/read-all");

            setItems(old =>
                old.map(notification => ({
                    ...notification,
                    isRead: true
                }))
            );
        } catch (error) {
            setError(getErrorMessage(error));
        }
    };

    return (
        <>
            <PageTitle
                eyebrow="STAY IN THE LOOP"
                title="Notifications"
                description="Updates about your applications and activity."
                action={
                    <button className="btn btn-light" onClick={markAll}>
                        Mark all as read
                    </button>
                }
            />

            {error && <Notice type="error" text={error} />}

            {loading ? (
                <Loading />
            ) : items.length ? (
                <>
                    <div className="panel notification-list">
                        {items.map(notification => (
                            <div
                                className={`notification-row ${notification.isRead ? "read" : "unread"}`}
                                key={getId(notification)}
                            >
                                <span className="notification-icon">
                                    <Bell size={18} />
                                </span>

                                <div>
                                    <b>{notification.message}</b>
                                    <small>{dateText(notification.createdAt)}</small>
                                </div>

                                {!notification.isRead && (
                                    <button
                                        className="text-link"
                                        onClick={() => mark(getId(notification))}
                                    >
                                        Mark read
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>

                    <Pagination
                        currentPage={pagination?.currentPage || page}
                        totalPages={pagination?.totalPages || 1}
                        onPageChange={setPage}
                    />
                </>
            ) : (
                <Empty
                    title="You're all caught up"
                    text="New updates will appear here."
                />
            )}
        </>
    );
}

export { CandidateDashboard, CandidateProfilePage, CandidateApplicationsPage, NotificationsPage };
