# CareerBridge — Job & Internship Portal

CareerBridge is a MERN-stack web application that connects job seekers with employers. Candidates can create profiles, explore job and internship opportunities, and submit applications. Employers can manage company profiles, publish job listings, and review applications. Administrators can monitor and manage the platform.

## Live Demo
*Note: Refer to the below given credentials for better demo experience*

https://career-bridge-svo7.vercel.app

## Demo Login Credentials

**Common Password for All Demo Accounts:** `CareerBridgeDemo@2026`

Use the following accounts to test the application:

| Account Type | Email | Password |
|---|---|---|
| Candidate | `candidate01@demo.careerbridge.test` | `CareerBridgeDemo@2026` |
| Employer | `employer01@demo.careerbridge.test` | `CareerBridgeDemo@2026` |
| Admin | `admin@demo.careerbridge.test` | `CareerBridgeDemo@2026` |

**Important:** These are demo accounts. They are available after the demo database has been seeded. Use the candidate account to test job searching and applications, and the employer account to test job posting and applicant management.

## Features

### Candidate
- Register and log in securely.
- Create and update a professional profile.
- Add education, skills, resume and portfolio links.
- Browse and search job and internship listings.
- View individual job details.
- Apply for available opportunities.
- Track application statuses.
- Receive notifications about application updates.

### Employer
- Register and log in.
- Create and manage a company profile.
- Create, edit, publish and close job listings.
- View applications received for published jobs.
- Review candidate information.
- Update application statuses.
- Manage applicant notifications.

### Administrator
- Access the administrative dashboard.
- View platform statistics.
- Manage users.
- Review company verification requests.
- Manage job listings.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT |
| Password Hashing | bcryptjs |
| API Communication | Axios |
| Icons | Lucide React |
| Routing | React Router |

## Project Structure

```text
CareerBridge/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── AuthContext.jsx
│   │   ├── api.js
│   │   └── main.jsx
│   ├── .gitignore
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── data/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── .gitignore
│   ├── server.js
│   └── package.json
│
└── README.md
```

*The structure above represents the main project areas; individual files may vary.*

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js and npm
- MongoDB Atlas account or an accessible MongoDB database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/anupam311/CareerBridge.git
cd CareerBridge
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## Demo Database Setup

CareerBridge includes a demo dataset for testing the application's different user roles and workflows.

To populate the database, first configure the backend `.env` file with a valid MongoDB connection string.

Then run:

```bash
cd server
npm run seed:demo
```

The demo dataset includes:

- 76 users
- 50 candidate profiles
- 25 companies
- 40 job listings
- 120 applications
- 140 notifications

**Total: 451 demo documents.**

The seed script creates relationships between users, profiles, companies, jobs, applications and notifications.

To reset and recreate the demo data:

```bash
npm run seed:demo -- --reset-demo
```

This reset operation is intended to remove demo records only. Always ensure you understand which database you are connected to before running it.

## Application Workflow

1. A candidate registers or logs in.
2. The candidate completes their profile.
3. The candidate browses available jobs and internships.
4. The candidate submits an application.
5. An employer logs in and views received applications.
6. The employer reviews candidates and updates application statuses.
7. Candidates receive notifications about application updates.
8. Administrators oversee users, companies and job listings.

## Security

- Passwords are hashed before being stored.
- JWT-based authentication is used for protected routes.
- Role-based authorization restricts access to different user areas.
- Sensitive configuration values are stored in environment variables.
- Environment files and dependency folders are excluded from Git.

**Note:** Demo credentials are intended only for evaluation and local testing. Do not use the demo password for real accounts.

## Responsive Design

The frontend is designed to work across:

- Desktop computers
- Laptops
- Tablets
- Mobile phones

The interface uses responsive CSS layouts and mobile-specific adjustments to prevent overlapping and horizontal overflow on smaller screens.

## Future Improvements

- Resume file upload and management.
- Advanced job recommendations.
- Improved candidate-employer communication.
- Email notifications.
- Enhanced analytics and reporting.
- Additional search and filtering options.

## Author

Developed as a full-stack MERN project.

**Project:** CareerBridge — Job & Internship Portal

**Repository:** [GitHub Repository](https://github.com/anupam311/CareerBridge)