# BuildResume - Professional Resume Builder

A full-stack web application that allows users to create, customize, and download professional resumes using multiple templates.

## Team Members

- **Devansh Verma**
- **Jatin Saini**
- **Anant Sharma**
- **Krishna Yadav**

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS v4, React Router v7
- **Backend:** Node.js, Express.js
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth (JWT)
- **Storage:** Supabase Storage
- **PDF Generation:** html2pdf.js, jsPDF

## Features

- User authentication (Sign up / Login)
- 3 professionally designed resume templates
- Drag-free section-by-section resume builder
- Live preview while editing
- PDF download with perfect formatting
- Resume thumbnail preview
- Dashboard to manage all resumes
- Responsive design for all devices

## Project Structure

```
BUILDRESUME/
├── frontend/                # React + Vite frontend
│   ├── src/
│   │   ├── assets/          # Styles and static assets
│   │   ├── components/      # Reusable UI components
│   │   │   ├── Templates/   # Resume templates (1-3)
│   │   │   ├── Forms.jsx    # All form components
│   │   │   └── ...
│   │   ├── context/         # User context provider
│   │   ├── pages/           # Landing, Dashboard
│   │   └── utils/           # API paths, axios, helpers
│   ├── index.html
│   └── vite.config.js
│
├── backend/                 # Express.js API server
│   ├── config/              # Supabase client setup
│   ├── controllers/         # Route handlers
│   ├── middelwares/         # Auth & upload middleware
│   ├── routes/              # Express routes
│   └── server.js            # Entry point
│
├── supabase/
│   └── schema.sql           # Database schema & RLS policies
│
└── README.md
```

## Installation & Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (free tier works)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/buildresume.git
cd buildresume
```

### 2. Set Up Supabase

1. Go to [https://supabase.com](https://supabase.com) and create a new project
2. In the SQL Editor, run the contents of `supabase/schema.sql`
3. Go to **Storage** → Create a new bucket called `resume-images` (make it public)
4. Go to **Authentication** → Settings → Under "Auth providers", ensure Email is enabled
5. Go to **Project Settings** → API → Copy your Project URL and anon/public key

### 3. Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your Supabase credentials:

```
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
JWT_SECRET=your-jwt-secret
PORT=4000
```

Install dependencies:

```bash
npm install
```

Start the backend:

```bash
npm start
```

### 4. Configure Frontend

```bash
cd frontend
cp .env.example .env
```

Edit `.env`:

```
VITE_API_URL=http://localhost:4000
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

## Deployment

### Frontend (Vercel)

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Set Root Directory to `frontend`
4. Add Environment Variable: `VITE_API_URL` = your deployed backend URL
5. Deploy

### Backend (Railway / Render)

1. Create a new Web Service from your GitHub repo
2. Set Root Directory to `backend`
3. Add all environment variables from `.env`
4. Start Command: `npm start`
5. Deploy

### Supabase (already cloud-hosted)

No deployment needed — Supabase runs in the cloud.

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/profile` | Get user profile | Yes |
| POST | `/api/resume` | Create resume | Yes |
| GET | `/api/resume` | Get all user resumes | Yes |
| GET | `/api/resume/:id` | Get resume by ID | Yes |
| PUT | `/api/resume/:id` | Update resume | Yes |
| DELETE | `/api/resume/:id` | Delete resume | Yes |
| PUT | `/api/resume/:id/upload-images` | Upload images | Yes |

## Environment Variables

### Backend (`backend/.env`)

```
SUPABASE_URL       - Supabase project URL
SUPABASE_ANON_KEY  - Supabase anon/public key
SUPABASE_SERVICE_ROLE_KEY - Supabase service role key
JWT_SECRET         - Secret for JWT verification
PORT               - Server port (default: 4000)
FRONTEND_URL       - Frontend URL for CORS
```

### Frontend (`frontend/.env`)

```
VITE_API_URL       - Backend API base URL
```

## Viva / Interview Questions

### 1. What is this project?
BuildResume is a full-stack web application that allows users to create professional resumes using pre-designed templates. Users can sign up, build their resume section by section, preview it, and download it as a PDF.

### 2. What tech stack did you use?
React.js for the frontend with Vite as the build tool, Tailwind CSS for styling, Node.js with Express for the backend API, and Supabase for database, authentication, and file storage.

### 3. Why Supabase instead of MongoDB?
We chose Supabase because it provides a complete backend solution including authentication, database, storage, and real-time features all in one platform. It's built on PostgreSQL which is more structured and reliable for resume data.

### 4. How does authentication work?
We use Supabase Auth with email/password. When a user signs up, Supabase creates the user and triggers a database function to create their profile. JWTs are used for session management.

### 5. How do you generate PDFs?
We use html2pdf.js, which converts the HTML resume into a canvas using html2canvas, then generates a PDF using jsPDF. We override Tailwind's oklch colors with standard RGB to ensure proper rendering.

### 6. What are the main features?
- 3 different resume templates
- Section-by-section resume builder
- Live preview
- PDF download
- Dashboard to manage multiple resumes
- Responsive design

### 7. How did you handle security?
- Row Level Security (RLS) in Supabase ensures users can only access their own data
- JWT tokens are used for API authentication
- Input validation on both frontend and backend
- CORS configuration to restrict API access

## License

MIT
