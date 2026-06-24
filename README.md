# ResumeForge - Intelligent PDF Resume Parser

ResumeForge is a modern, heuristic-based PDF resume parser. It enables users to upload a PDF resume, parses structural elements and text content using custom heuristics, compiles the results into structured JSON, and displays it in a premium React-based dashboard.

## 🚀 Live Demo
- **Frontend (Netlify)**: [https://parseres.netlify.app/](https://parseres.netlify.app/)
- **Backend (Render)**: [https://forgeresume-9ryl.onrender.com/](https://forgeresume-9ryl.onrender.com/)

---

## ✨ Features
- **PDF Upload**: Intuitive drag-and-drop zone supporting PDFs up to 10MB.
- **Resume Strength Score**: Dynamically evaluates the completeness and density of information.
- **Section Parsing**: Extracts and formats:
  - Work Experience (Roles, companies, durations, descriptions)
  - Education (Degrees, institutions, durations)
  - Skills (Tag-based list)
  - Projects (Titles, descriptions, technologies used)
  - Contact Details (Email, phone, LinkedIn, GitHub, portfolio)
- **JSON Export**: Download the raw parsed JSON payload directly from the dashboard.
- **Responsive Premium UI**: Glassmorphic dark mode UI powered by React and Tailwind CSS v4.

---

## 🛠️ Tech Stack
- **Frontend**: React (v19), Vite, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js, Express, Multer (in-memory file handling), PDF-Parse

---

## 💻 Local Setup & Development

### 1. Prerequisites
Ensure you have **Node.js** (v18+) and **npm** installed.

### 2. Clone the Repository
```bash
git clone https://github.com/aditi-2004/ResumeParser.git
cd ResumeParser
```

### 3. Install Dependencies
Run the installation command from the root folder to set up packages for the root, backend, and frontend:
```bash
npm run install-all
```

### 4. Run Locally
Start both the React development server and Express backend server concurrently:
```bash
npm run dev
```
- Frontend will run at: `http://localhost:5173/`
- Backend will run at: `http://localhost:5000/`

---

## 🌐 Production Deployment

### Backend (Render Web Service)
- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `node server.js`
- **Environment Variables**:
  - `PORT`: `5000`

### Frontend (Netlify Static Site)
- **Base Directory**: `frontend`
- **Build Command**: `npm run build`
- **Publish Directory**: `dist`
- **Environment Variables**:
  - `VITE_API_URL`: `https://your-render-backend-url.onrender.com`
