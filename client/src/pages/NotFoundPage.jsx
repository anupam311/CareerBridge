import { Link } from "react-router-dom";
import { Empty } from "../components/UI.jsx";

function NotFoundPage() { return <div className="container page-section"><Empty title="Page not found" text="The page you're looking for doesn't exist." action={<Link className="btn btn-primary" to="/">Go home</Link>}/></div>; }

export { NotFoundPage };
