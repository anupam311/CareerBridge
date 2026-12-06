import { useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import { ArrowRight, Bell, BriefcaseBusiness, Building2, CircleHelp, ClipboardList, LayoutDashboard, LogOut, Menu, UserRound, Users } from "lucide-react";
import { useAuth } from "../AuthContext.jsx";
import { roleHome } from "../utils.js";

function PublicLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  return <><header className="topbar"><div className="container nav-wrap"><Link to="/" className="brand"><span className="brand-mark"><BriefcaseBusiness size={19}/></span>Career<span>Bridge</span></Link><nav className="public-nav"><NavLink to="/jobs">Find jobs</NavLink><a href="/#how-it-works">How it works</a></nav><div className="nav-actions">{user ? <><Link className="btn btn-light btn-sm" to={roleHome[user.role] || "/"}>Dashboard</Link><button className="icon-button" title="Sign out" onClick={logout}><LogOut size={18}/></button></> : <><Link className="nav-login" to="/login">Log in</Link><Link className="btn btn-primary btn-sm" to="/register">Get started <ArrowRight size={15}/></Link></>}</div></div></header><main><Outlet/></main>{location.pathname !== "/login" && location.pathname !== "/register" && <Footer/>}</>;
}

function Footer() { return <footer className="footer"><div className="container footer-inner"><Link to="/" className="brand"><span className="brand-mark"><BriefcaseBusiness size={18}/></span>Career<span>Bridge</span></Link><span>Connecting ambition with opportunity.</span><span>© {new Date().getFullYear()} CareerBridge</span></div></footer>; }

function ProtectedLayout() { return <DashboardFrame />; }

function DashboardFrame() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const role = user?.role;
  const links = role === "candidate" ? [
    ["Overview", "/candidate", LayoutDashboard], ["My profile", "/candidate/profile", UserRound], ["Applications", "/candidate/applications", ClipboardList], ["Notifications", "/candidate/notifications", Bell]
  ] : role === "employer" ? [
    ["Overview", "/employer", LayoutDashboard], ["Company profile", "/employer/company", Building2], ["Manage jobs", "/employer/jobs", BriefcaseBusiness]
  ] : [
    ["Overview", "/admin", LayoutDashboard], ["Users", "/admin/users", Users], ["Companies", "/admin/companies", Building2], ["Jobs", "/admin/jobs", BriefcaseBusiness]
  ];
  return <div className="dashboard-layout"><aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}><Link to="/" className="brand sidebar-brand"><span className="brand-mark"><BriefcaseBusiness size={19}/></span>Career<span>Bridge</span></Link><div className="workspace-label">WORKSPACE</div><nav className="side-nav">{links.map(([label,path,Icon]) => <NavLink key={path} end={path === roleHome[role]} to={path} onClick={()=>setMobileOpen(false)}><Icon size={18}/>{label}</NavLink>)}</nav><div className="sidebar-bottom"><div className="sidebar-help"><CircleHelp size={18}/><div><b>Need a hand?</b><span>Explore your workspace</span></div></div><button className="profile-mini" onClick={logout}><span className="avatar">{user?.name?.[0]?.toUpperCase() || "U"}</span><span className="profile-mini-text"><b>{user?.name || "User"}</b><small>{roleLabel(role)}</small></span><LogOut size={17}/></button></div></aside><div className="dashboard-main"><header className="dash-topbar"><button className="mobile-menu icon-button" onClick={()=>setMobileOpen(!mobileOpen)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> {roleLabel(role)}</div><div className="topbar-user"><span className="topbar-greeting">Welcome, {user?.name?.split(" ")[0] || "there"}</span><span className="avatar avatar-small">{user?.name?.[0]?.toUpperCase() || "U"}</span></div></header><div className="dashboard-content"><Outlet/></div></div></div>;
}

function RoleGuard({ role, children }) { const { user } = useAuth(); return user?.role === role ? children : <Navigate to={user ? (roleHome[user.role] || "/") : "/login"} replace/>; }

function roleLabel(role) { return role === "candidate" ? "Candidate" : role === "employer" ? "Employer" : role === "admin" ? "Administrator" : "Guest"; }

export { PublicLayout, Footer, ProtectedLayout, DashboardFrame, RoleGuard, roleLabel };
