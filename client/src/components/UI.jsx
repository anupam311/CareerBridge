import { Link } from "react-router-dom";
import { BriefcaseBusiness, Users, CheckCircle2, AlertCircle } from "lucide-react";
import { getId, dateText } from "../utils.js";

function Field({label,children}) { return <label className="form-label">{label}{children}</label>; }

function PageTitle({eyebrow,title,description,action}) { return <div className="dash-page-title"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description&&<p>{description}</p>}</div>{action}</div>; }

function StatCard({label,value,icon:Icon,detail}) { return <div className="stat-card"><div className="stat-card-top"><span>{label}</span><span className="stat-icon"><Icon size={19}/></span></div><strong>{value??"—"}</strong>{detail&&<small>{detail}</small>}</div>; }

function Loading() { return <div className="loading-block"><div className="spinner"/>Loading…</div>; }

function Empty({title,text,action}) { return <div className="empty-state"><div className="empty-icon"><BriefcaseBusiness size={24}/></div><b>{title}</b><span>{text}</span>{action}</div>; }

function Notice({text,type="info"}) { return <div className={`notice notice-${type}`}>{type==="error"?<AlertCircle size={17}/>:<CheckCircle2 size={17}/>}<span>{text}</span></div>; }

function StatusBadge({status}) { return <span className={`status-badge status-${(status||"pending").toLowerCase()}`}>{status||"pending"}</span>; }

function Feature({icon,number,title,text}) { return <article className="feature-card"><div className="feature-top"><span className="feature-icon">{icon}</span><span>{number}</span></div><h3>{title}</h3><p>{text}</p></article>; }

function ApplicationRow({application}) { const job=application.job||{}; return <div className="application-row"><div className="company-logo">{(job.company?.name||job.title||"J")[0]}</div><div className="application-info"><b>{job.title||"Job application"}</b><span>{job.company?.name||"Company"} · Applied {dateText(application.appliedAt)}</span></div><StatusBadge status={application.status}/></div>; }

function EmployerJobRow({job}) { return <div className="employer-job-row"><div className="employer-job-info"><b>{job.title}</b><span>{job.type} · {job.location||"Remote / unspecified"}</span></div><StatusBadge status={job.status}/><Link className="icon-button" title="View applicants" to={`/employer/jobs/${getId(job)}/applicants`}><Users size={17}/></Link></div>; }

function Pagination({
    currentPage = 1,
    totalPages = 1,
    onPageChange
}) {
    if (totalPages <= 1) return null;

    const pages = [];
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, currentPage + 2);

    for (let i = start; i <= end; i++) {
        pages.push(i);
    }

    return (
        <div className="pagination">
            <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => onPageChange(currentPage - 1)}
            >
                Previous
            </button>

            {start > 1 && (
                <>
                    <button
                        type="button"
                        onClick={() => onPageChange(1)}
                    >
                        1
                    </button>
                    {start > 2 && <span>...</span>}
                </>
            )}

            {pages.map((pageNumber) => (
                <button
                    type="button"
                    key={pageNumber}
                    className={
                        currentPage === pageNumber ? "active" : ""
                    }
                    onClick={() => onPageChange(pageNumber)}
                >
                    {pageNumber}
                </button>
            ))}

            {end < totalPages && (
                <>
                    {end < totalPages - 1 && <span>...</span>}
                    <button
                        type="button"
                        onClick={() => onPageChange(totalPages)}
                    >
                        {totalPages}
                    </button>
                </>
            )}

            <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => onPageChange(currentPage + 1)}
            >
                Next
            </button>
        </div>
    );
}

export { Field, PageTitle, StatCard, Loading, Empty, Notice, StatusBadge, Feature, ApplicationRow, EmployerJobRow, Pagination};
