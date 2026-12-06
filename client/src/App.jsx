import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { roleHome } from "./utils.js";
import { PublicLayout, ProtectedLayout, RoleGuard } from "./components/Layouts.jsx";
import { HomePage, JobsPage, JobDetailsPage, AuthPage } from "./pages/PublicPages.jsx";
import { CandidateDashboard, CandidateProfilePage, CandidateApplicationsPage, NotificationsPage } from "./pages/CandidatePages.jsx";
import { EmployerDashboard, CompanyPage, EmployerJobsPage, JobFormPage, ApplicantsPage } from "./pages/EmployerPages.jsx";
import { AdminDashboard, AdminUsersPage, AdminCompaniesPage, AdminJobsPage } from "./pages/AdminPages.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";

function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="screen-center"><div className="spinner" /><span>Preparing your workspace…</span></div>;
  return <div className="app-shell"><Routes>
    <Route element={<PublicLayout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/jobs" element={<JobsPage />} />
      <Route path="/jobs/:id" element={<JobDetailsPage />} />
      <Route path="/login" element={user ? <Navigate to={roleHome[user.role] || "/"} replace /> : <AuthPage mode="login" />} />
      <Route path="/register" element={user ? <Navigate to={roleHome[user.role] || "/"} replace /> : <AuthPage mode="register" />} />
    </Route>
    <Route element={<ProtectedLayout /> }>
      <Route path="/candidate" element={<RoleGuard role="candidate"><CandidateDashboard /></RoleGuard>} />
      <Route path="/candidate/profile" element={<RoleGuard role="candidate"><CandidateProfilePage /></RoleGuard>} />
      <Route path="/candidate/applications" element={<RoleGuard role="candidate"><CandidateApplicationsPage /></RoleGuard>} />
      <Route path="/candidate/notifications" element={<RoleGuard role="candidate"><NotificationsPage /></RoleGuard>} />
      <Route path="/employer" element={<RoleGuard role="employer"><EmployerDashboard /></RoleGuard>} />
      <Route path="/employer/company" element={<RoleGuard role="employer"><CompanyPage /></RoleGuard>} />
      <Route path="/employer/jobs" element={<RoleGuard role="employer"><EmployerJobsPage /></RoleGuard>} />
      <Route path="/employer/jobs/new" element={<RoleGuard role="employer"><JobFormPage /></RoleGuard>} />
      <Route path="/employer/jobs/:id/edit" element={<RoleGuard role="employer"><JobFormPage /></RoleGuard>} />
      <Route path="/employer/jobs/:id/applicants" element={<RoleGuard role="employer"><ApplicantsPage /></RoleGuard>} />
      <Route path="/admin" element={<RoleGuard role="admin"><AdminDashboard /></RoleGuard>} />
      <Route path="/admin/users" element={<RoleGuard role="admin"><AdminUsersPage /></RoleGuard>} />
      <Route path="/admin/companies" element={<RoleGuard role="admin"><AdminCompaniesPage /></RoleGuard>} />
      <Route path="/admin/jobs" element={<RoleGuard role="admin"><AdminJobsPage /></RoleGuard>} />
    </Route>
    <Route path="*" element={<NotFoundPage />} />
  </Routes></div>;
}

export default App;
