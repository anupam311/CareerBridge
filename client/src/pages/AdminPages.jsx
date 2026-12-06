import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, Building2, ClipboardList, Search, ShieldCheck, Users, Trash2, CheckCircle2, GraduationCap } from "lucide-react";
import api, { getErrorMessage, unwrap } from "../api.js";
import { getId, listFrom, dateText } from "../utils.js";
import {
    PageTitle,
    StatCard,
    Loading,
    Empty,
    Notice,
    StatusBadge,
    Pagination
} from "../components/UI.jsx";

import { roleLabel } from "../components/Layouts.jsx";

function AdminDashboard() { const [stats,setStats]=useState(null);const [error,setError]=useState("");useEffect(()=>{api.get("/admin/stats").then(r=>setStats(unwrap(r).stats||unwrap(r))).catch(e=>setError(getErrorMessage(e)));},[]);return <><PageTitle eyebrow="PLATFORM ADMINISTRATION" title="Platform overview" description="Monitor activity and manage the CareerBridge ecosystem."/><div className="stats-grid stats-grid-four"><StatCard label="Total users" value={stats?.totalUsers??stats?.users} icon={Users}/><StatCard label="Candidates" value={stats?.totalCandidates??stats?.candidates} icon={GraduationCap}/><StatCard label="Employers" value={stats?.totalEmployers??stats?.employers} icon={Building2}/><StatCard label="Job listings" value={stats?.totalJobs??stats?.jobs} icon={BriefcaseBusiness}/><StatCard label="Published jobs" value={stats?.publishedJobs} icon={CheckCircle2}/><StatCard label="Applications" value={stats?.totalApplications??stats?.applications} icon={ClipboardList}/><StatCard label="Companies pending" value={stats?.pendingCompanies} icon={ShieldCheck}/></div>{error&&<Notice type="error" text={error}/>}<div className="admin-shortcuts"><Link to="/admin/users"><Users/><b>Manage users</b><span>Review and control user access</span><ArrowRight/></Link><Link to="/admin/companies"><Building2/><b>Verify companies</b><span>Review employer verification requests</span><ArrowRight/></Link><Link to="/admin/jobs"><BriefcaseBusiness/><b>Manage jobs</b><span>Review published job listings</span><ArrowRight/></Link></div></>; }

function AdminUsersPage() {
    const [users, setUsers] = useState([]);
    const [role, setRole] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = async (requestedPage = page) => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/admin/users", {
                params: {
                    page: requestedPage,
                    limit: 10,
                    ...(role ? { role } : {}),
                    ...(search.trim() ? { search: search.trim() } : {})
                }
            });

            const data = unwrap(response);

            setUsers(listFrom(data, "users"));
            setPagination(data.pagination);
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load(page);
    }, [page, role]);

    const searchUsers = () => {
        setPage(1);
        load(1);
    };

    const toggle = async (user) => {
        try {
            await api.patch(`/admin/users/${getId(user)}/status`, {
                isActive: !user.isActive
            });

            setUsers(old =>
                old.map(item =>
                    getId(item) === getId(user)
                        ? { ...item, isActive: !item.isActive }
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
                eyebrow="USER ADMINISTRATION"
                title="Manage users"
                description="Search accounts and control access to the platform."
            />

            <div className="toolbar">
                <label className="search-field">
                    <Search size={17} />
                    <input
                        placeholder="Search name or email"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && searchUsers()}
                    />
                </label>

                <select
                    value={role}
                    onChange={e => {
                        setPage(1);
                        setRole(e.target.value);
                    }}
                >
                    <option value="">All roles</option>
                    <option value="candidate">Candidates</option>
                    <option value="employer">Employers</option>
                    <option value="admin">Admins</option>
                </select>

                <button className="btn btn-light" onClick={searchUsers}>
                    Search
                </button>
            </div>

            {error && <Notice type="error" text={error} />}

            {loading ? (
                <Loading />
            ) : users.length ? (
                <>
                    <div className="panel table-panel">
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>User</th>
                                        <th>Role</th>
                                        <th>Joined</th>
                                        <th>Account</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {users.map(user => (
                                        <tr key={getId(user)}>
                                            <td>
                                                <b>{user.name}</b>
                                                <small className="table-sub">
                                                    {user.email}
                                                </small>
                                            </td>

                                            <td>{roleLabel(user.role)}</td>
                                            <td>{dateText(user.createdAt)}</td>

                                            <td>
                                                <StatusBadge
                                                    status={user.isActive ? "active" : "inactive"}
                                                />
                                            </td>

                                            <td>
                                                {user.role !== "admin" && (
                                                    <button
                                                        className={`btn btn-xs ${user.isActive ? "btn-danger" : "btn-light"}`}
                                                        onClick={() => toggle(user)}
                                                    >
                                                        {user.isActive ? "Deactivate" : "Activate"}
                                                    </button>
                                                )}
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
                    title="No users found"
                    text="Try another search or role filter."
                />
            )}
        </>
    );
}

function AdminCompaniesPage() {
    const [companies, setCompanies] = useState([]);
    const [status, setStatus] = useState("pending");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = async (requestedPage = page) => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/admin/companies", {
                params: {
                    page: requestedPage,
                    limit: 10,
                    ...(status ? { status } : {})
                }
            });

            const data = unwrap(response);

            setCompanies(listFrom(data, "companies"));
            setPagination(data.pagination);
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load(page);
    }, [page, status]);

    const verify = async (company, verificationStatus) => {
        try {
            await api.patch(
                `/admin/companies/${getId(company)}/verification`,
                { verificationStatus }
            );

            // Refresh the current page because the company may no longer
            // match the selected status filter.
            load(page);
        } catch (error) {
            setError(getErrorMessage(error));
        }
    };

    return (
        <>
            <PageTitle
                eyebrow="EMPLOYER VERIFICATION"
                title="Company review"
                description="Review company information and approve eligible employers."
            />

            <div className="toolbar">
                <select
                    value={status}
                    onChange={e => {
                        setPage(1);
                        setStatus(e.target.value);
                    }}
                >
                    <option value="pending">Pending review</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="">All companies</option>
                </select>

                <button className="btn btn-light" onClick={() => load(page)}>
                    Refresh
                </button>
            </div>

            {error && <Notice type="error" text={error} />}

            {loading ? (
                <Loading />
            ) : companies.length ? (
                <>
                    <div className="panel table-panel">
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Company</th>
                                        <th>Owner</th>
                                        <th>Industry</th>
                                        <th>Location</th>
                                        <th>Status</th>
                                        <th>Review</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {companies.map(company => (
                                        <tr key={getId(company)}>
                                            <td>
                                                <b>{company.name}</b>
                                                {company.website && (
                                                    <small className="table-sub">
                                                        {company.website}
                                                    </small>
                                                )}
                                            </td>

                                            <td>
                                                {company.owner?.name ||
                                                    company.owner?.email ||
                                                    "—"}
                                            </td>

                                            <td>{company.industry || "—"}</td>
                                            <td>{company.location || "—"}</td>

                                            <td>
                                                <StatusBadge
                                                    status={company.verificationStatus}
                                                />
                                            </td>

                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        className="btn btn-xs btn-success"
                                                        onClick={() => verify(company, "approved")}
                                                    >
                                                        Approve
                                                    </button>

                                                    <button
                                                        className="btn btn-xs btn-danger"
                                                        onClick={() => verify(company, "rejected")}
                                                    >
                                                        Reject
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
                    title="No companies in this view"
                    text="There are no companies matching this verification status."
                />
            )}
        </>
    );
}

function AdminJobsPage() {
    const [jobs, setJobs] = useState([]);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = async (requestedPage = page) => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/admin/jobs", {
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

    const remove = async job => {
        if (!window.confirm(`Delete job "${job.title}" and its applications?`)) {
            return;
        }

        try {
            await api.delete(`/admin/jobs/${getId(job)}`);

            // Reload the current page to keep pagination accurate.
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
                eyebrow="CONTENT MODERATION"
                title="Manage job listings"
                description="Review listings across the platform and remove inappropriate or outdated posts."
            />

            <button
                className="btn btn-light refresh-button"
                onClick={() => load(page)}
            >
                Refresh listings
            </button>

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
                                        <th>Position</th>
                                        <th>Company</th>
                                        <th>Type</th>
                                        <th>Deadline</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {jobs.map(job => (
                                        <tr key={getId(job)}>
                                            <td><b>{job.title}</b></td>
                                            <td>{job.company?.name || "—"}</td>
                                            <td>{job.type}</td>
                                            <td>{dateText(job.deadline)}</td>
                                            <td><StatusBadge status={job.status} /></td>

                                            <td>
                                                <button
                                                    className="icon-button danger-icon"
                                                    title="Delete job"
                                                    onClick={() => remove(job)}
                                                >
                                                    <Trash2 size={17} />
                                                </button>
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
                    title="No job listings"
                    text="Job listings will appear here once employers publish them."
                />
            )}
        </>
    );
}

export { AdminDashboard, AdminUsersPage, AdminCompaniesPage, AdminJobsPage };
