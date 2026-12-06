import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, Building2, Filter, Search, ShieldCheck, UserRound, Users, MapPin, Clock3, CheckCircle2, GraduationCap, Sparkles } from "lucide-react";
import api, { getErrorMessage, unwrap } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { getId, listFrom, money, dateText, roleHome } from "../utils.js";
import { Field, Loading, Empty, Notice, Feature, Pagination } from "../components/UI.jsx";

function HomePage() {
  const [featured, setFeatured] = useState([]);
  useEffect(() => { api.get("/jobs", { params: { limit: 3 } }).then(r=>setFeatured(listFrom(unwrap(r), "jobs").slice(0,3))).catch(()=>{}); }, []);
  return <><section className="hero"><div className="container hero-grid"><div className="hero-copy"><div className="eyebrow"><Sparkles size={15}/> YOUR NEXT CHAPTER STARTS HERE</div><h1>Find work that<br/><span>moves you forward.</span></h1><p className="hero-subtitle">Discover meaningful jobs and internships. Connect with teams that value your potential and take the next step in your career.</p><form className="hero-search" onSubmit={(e)=>{e.preventDefault();window.location.href=`/jobs?q=${encodeURIComponent(e.currentTarget.elements.q.value)}`;}}><Search size={19}/><input name="q" placeholder="Job title, skill or company"/><button className="btn btn-primary">Explore jobs <ArrowRight size={16}/></button></form><div className="hero-proof"><div className="proof-avatars"><span>A</span><span>R</span><span>S</span><span>+</span></div><span>Helping ambitious people find their place.</span></div></div><div className="hero-art"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-image-frame"><div className="hero-image-placeholder"><div className="placeholder-icon"><BriefcaseBusiness size={42}/></div><b>Make your next move count.</b><span>Opportunity is closer than you think.</span></div></div><div className="float-card float-card-top"><span className="float-icon green"><CheckCircle2 size={18}/></span><div><b>New opportunities</b><small>Updated every day</small></div></div><div className="float-card float-card-bottom"><span className="float-icon purple"><Users size={18}/></span><div><b>Built for your growth</b><small>People-first connections</small></div></div></div></div></section><section className="trust-strip"><div className="container trust-inner"><span>ONE PLATFORM FOR YOUR NEXT STEP</span><b><GraduationCap size={17}/> Students</b><b><BriefcaseBusiness size={17}/> Professionals</b><b><Building2 size={17}/> Growing teams</b></div></section><section className="section container" id="how-it-works"><div className="section-heading"><div><div className="eyebrow">A BETTER WAY TO GET THERE</div><h2>Your career journey,<br/>made simpler.</h2></div><p>Everything you need to move from searching to getting hired, in one focused place.</p></div><div className="feature-grid"><Feature icon={<Search/>} number="01" title="Discover opportunities" text="Find jobs and internships that match your interests, skills and goals."/><Feature icon={<UserRound/>} number="02" title="Show your potential" text="Build a profile that helps employers understand what you bring to the team."/><Feature icon={<ArrowRight/>} number="03" title="Move forward" text="Apply, follow your progress and stay connected throughout the process."/></div></section><section className="section featured-section"><div className="container"><div className="section-heading"><div><div className="eyebrow">FRESH OPPORTUNITIES</div><h2>Roles worth exploring.</h2></div><Link to="/jobs" className="text-link">View all jobs <ArrowRight size={16}/></Link></div><div className="job-grid">{featured.length ? featured.map(job=><JobCard key={getId(job)} job={job}/>) : <div className="empty-state wide-empty"><BriefcaseBusiness size={28}/><b>Opportunities are on their way</b><span>Explore all listings to find your next role.</span><Link className="btn btn-light" to="/jobs">Browse jobs</Link></div>}</div></div></section><section className="cta-section"><div className="container cta-inner"><div><div className="eyebrow light-eyebrow">READY WHEN YOU ARE</div><h2>Your next opportunity<br/>is out there.</h2><p>Start exploring and take the first step today.</p></div><Link to="/jobs" className="btn btn-white">Find your next role <ArrowRight size={16}/></Link></div></section></>;
}


function JobsPage() {
    const location = useLocation();
    const params = new URLSearchParams(location.search);

    const [filters, setFilters] = useState({
        q: params.get("q") || "",
        type: "",
        location: "",
        skill: ""
    });

    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Pagination state
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);

    // Fetch jobs using the current filters and page
    const load = useCallback(async (requestedPage = 1) => {
        setLoading(true);
        setError("");

        try {
            const searchParams = Object.fromEntries(
                Object.entries(filters).filter(
                    ([key, value]) => key !== "q" && value
                )
            );

            if (filters.q.trim()) {
                searchParams.keyword = filters.q.trim();
            }

            searchParams.page = requestedPage;
            searchParams.limit = 10;

            const response = await api.get("/jobs", {
                params: searchParams
            });

            const data = unwrap(response);

            setJobs(listFrom(data, "jobs"));
            setPagination(data.pagination || null);

        } catch (err) {
            setError(getErrorMessage(err));
            setJobs([]);
            setPagination(null);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    // Reload whenever filters or page changes
    useEffect(() => {
        load(page);
    }, [load, page]);

    // Update filters and reset pagination
    const updateFilter = (key, value) => {
        setFilters(previous => ({
            ...previous,
            [key]: value
        }));

        setPage(1);
    };

    return (
        <div className="container page-section">

            <div className="page-heading">
                <div className="eyebrow">
                    EXPLORE OPPORTUNITIES
                </div>

                <h1>Find your next role.</h1>

                <p>
                    Search opportunities and discover where your skills
                    can take you.
                </p>
            </div>

            {/* Search and filters */}
            <div className="search-panel">

                <label className="search-field">
                    <Search size={18} />

                    <input
                        placeholder="Search title, company or keyword"
                        value={filters.q}
                        onChange={e => updateFilter("q", e.target.value)}
                    />
                </label>

                <label className="search-field">
                    <MapPin size={18} />

                    <input
                        placeholder="Location"
                        value={filters.location}
                        onChange={e => updateFilter("location", e.target.value)}
                    />
                </label>

                <label className="select-field">
                    <Filter size={17} />

                    <select
                        value={filters.type}
                        onChange={e => updateFilter("type", e.target.value)}
                    >
                        <option value="">All job types</option>

                        {[
                            "Full-time",
                            "Part-time",
                            "Internship",
                            "Contract"
                        ].map(type => (
                            <option key={type} value={type}>
                                {type}
                            </option>
                        ))}
                    </select>
                </label>

                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                        if (page === 1) {
                            load(1);
                        } else {
                            setPage(1);
                        }
                    }}
                >
                    Search jobs
                </button>

            </div>

            {/* Results count */}
            <div className="results-heading">
                <b>
                    {loading
                        ? "Searching…"
                        : `${pagination?.totalRecords ?? jobs.length} opportunities found`
                    }
                </b>

                <span>Latest opportunities</span>
            </div>

            {error && (
                <Notice
                    type="error"
                    text={error}
                />
            )}

            {/* Job listings */}
            {loading ? (
                <Loading />
            ) : jobs.length > 0 ? (
                <>
                    <div className="job-list">
                        {jobs.map(job => (
                            <JobCard
                                key={getId(job)}
                                job={job}
                                horizontal
                            />
                        ))}
                    </div>

                    {/* Pagination controls */}
                    <Pagination
                        currentPage={pagination?.currentPage || page}
                        totalPages={pagination?.totalPages || 1}
                        onPageChange={setPage}
                    />
                </>
            ) : (
                <Empty
                    title="No matching opportunities"
                    text="Try changing your search terms or filters."
                />
            )}

        </div>
    );
}

function JobCard({job,horizontal=false}) { const company=job.company?.name || job.companyName || "Company"; return <article className={`job-card ${horizontal?"job-card-horizontal":""}`}><div className="job-card-top"><div className="company-logo">{company[0]?.toUpperCase()}</div><span className="job-type">{job.type || "Opportunity"}</span></div><h3><Link to={`/jobs/${getId(job)}`}>{job.title}</Link></h3><div className="company-name">{company}</div><p className="job-description">{job.description || "Explore this opportunity and learn more about the role."}</p><div className="job-meta"><span><MapPin size={14}/>{job.location || "Location not specified"}</span><span><Clock3 size={14}/>{dateText(job.deadline)}</span></div><div className="job-card-bottom"><b>{money(job.salary)}</b><Link to={`/jobs/${getId(job)}`} className="text-link">View role <ArrowRight size={15}/></Link></div></article>; }

function JobDetailsPage() {
  const {id}=useParams(); const {user}=useAuth(); const [job,setJob]=useState(null); const [loading,setLoading]=useState(true); const [error,setError]=useState(""); const [coverLetter,setCoverLetter]=useState(""); const [notice,setNotice]=useState("");
  useEffect(()=>{api.get(`/jobs/${id}`).then(r=>setJob(unwrap(r).job||unwrap(r))).catch(e=>setError(getErrorMessage(e))).finally(()=>setLoading(false));},[id]);
  const apply=async()=>{try{await api.post(`/applications/${id}`,{coverLetter});setNotice("Your application has been submitted.");}catch(e){setNotice(getErrorMessage(e));}};
  if(loading)return <div className="container page-section"><Loading/></div>; if(error)return <div className="container page-section"><Notice type="error" text={error}/></div>; if(!job)return <div className="container page-section"><Empty title="Job not found" text="This opportunity may no longer be available."/></div>;
  const company=job.company?.name||"Company";
  return <div className="container page-section"><Link to="/jobs" className="back-link">← Back to opportunities</Link><div className="details-layout"><article className="details-main"><div className="details-company"><div className="company-logo large-logo">{company[0]}</div><div><b>{company}</b><span>{job.company?.industry||"Company profile"}</span></div></div><h1>{job.title}</h1><div className="job-meta detail-meta"><span><MapPin size={15}/>{job.location||"Location not specified"}</span><span><BriefcaseBusiness size={15}/>{job.type}</span><span><Clock3 size={15}/>Deadline: {dateText(job.deadline)}</span></div><div className="detail-divider"/><h2>About the role</h2><p className="detail-copy">{job.description}</p>{job.responsibilities&&<><h2>Responsibilities</h2><p className="detail-copy">{Array.isArray(job.responsibilities)?job.responsibilities.join("\n"):job.responsibilities}</p></>}{job.requirements&&<><h2>Requirements</h2><p className="detail-copy">{job.requirements}</p></>}{job.skills?.length>0&&<><h2>Skills</h2><div className="tag-list">{job.skills.map(x=><span className="tag" key={x}>{x}</span>)}</div></>}</article><aside className="apply-card"><div className="eyebrow">YOUR NEXT STEP</div><h3>Interested in this role?</h3><p>Submit your application and let the employer know why you're a good fit.</p><div className="apply-info"><span>Compensation</span><b>{money(job.salary)}</b></div>{user?.role==="candidate"?<><label className="form-label">Cover letter <span className="optional">Optional</span><textarea rows="5" placeholder="Introduce yourself and explain your interest…" value={coverLetter} onChange={e=>setCoverLetter(e.target.value)}/></label><button className="btn btn-primary btn-block" onClick={apply}>Apply now <ArrowRight size={16}/></button>{notice&&<Notice type={notice.includes("submitted")?"success":"error"} text={notice}/>}</>:user?<Notice text="Sign in with a candidate account to apply."/>:<Link to="/login" className="btn btn-primary btn-block">Log in to apply <ArrowRight size={16}/></Link>}<small className="apply-footnote"><ShieldCheck size={14}/> Your information is handled securely.</small></aside></div></div>;
}

function AuthPage({mode}) {
  const isRegister=mode==="register"; const [form,setForm]=useState({name:"",email:"",password:"",role:"candidate"}); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const {login,register}=useAuth(); const navigate=useNavigate();
  const submit=async(e)=>{e.preventDefault();setError("");setBusy(true);try{const u=isRegister?await register(form):await login({email:form.email,password:form.password});navigate(roleHome[u.role]||"/");}catch(err){setError(getErrorMessage(err));}finally{setBusy(false);}};
  return <div className="auth-page"><div className="auth-card"><Link to="/" className="brand auth-brand"><span className="brand-mark"><BriefcaseBusiness size={19}/></span>Career<span>Bridge</span></Link><div className="eyebrow">{isRegister?"START YOUR JOURNEY":"WELCOME BACK"}</div><h1>{isRegister?"Create your account":"Sign in to CareerBridge"}</h1><p>{isRegister?"Build connections and find your next opportunity.":"Pick up where you left off."}</p><form onSubmit={submit} className="form-stack">{isRegister&&<Field label="Full name"><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your full name"/></Field>}<Field label="Email address"><input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></Field><Field label="Password"><input required type="password" minLength="6" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Enter your password"/></Field>{isRegister&&<Field label="I am joining as"><select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="candidate">Candidate / Student</option><option value="employer">Employer / Recruiter</option></select></Field>}{error&&<Notice type="error" text={error}/>}<button disabled={busy} className="btn btn-primary btn-block">{busy?"Please wait…":isRegister?"Create account":"Sign in"} <ArrowRight size={16}/></button></form><div className="auth-switch">{isRegister?"Already have an account?":"New to CareerBridge?"} <Link to={isRegister?"/login":"/register"}>{isRegister?"Log in":"Create an account"}</Link></div><Link to="/" className="back-home">← Back to home</Link></div></div>;
}

export { HomePage, JobsPage, JobCard, JobDetailsPage, AuthPage };
