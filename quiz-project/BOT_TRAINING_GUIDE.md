# Online Quiz System - Project Training Guide

## Project Overview

This is a **React-based Online Quiz Management System** that allows students to take quizzes and admins to manage quiz content, track student progress, and view analytics. The application features role-based access control with separate interfaces for students and administrators.

---

## Core Purpose

- Students can register, login, take quizzes with timed sessions, and receive instant feedback
- Admins can create quizzes, manage questions, view student attempts, and generate analytics
- The system tracks student performance and maintains a leaderboard system

---

## Technology Stack

| Layer | Technologies |
|-------|---|
| **Frontend Framework** | React 19.2.0 |
| **Build Tool** | Vite with Rolldown |
| **Routing** | React Router DOM 7.9.6 |
| **HTTP Client** | Axios 1.13.2 |
| **Styling** | Tailwind CSS 4.1.17 |
| **Charting** | Recharts 3.5.1 |
| **Icons** | React Icons 5.5.0 + Lucide React 0.555.0 |
| **Backend API** | Node.js/Express (running on http://localhost:5000) |

---

## Project Structure

```
quiz-project/
├── api.js                          # Axios API configuration
├── index.html                      # Main HTML entry point
├── package.json                    # Dependencies and scripts
├── vite.config.js                  # Vite build configuration
├── eslint.config.js                # ESLint configuration
├── README.md                       # Generic Vite template README
│
├── src/
│   ├── main.jsx                    # React entry point
│   ├── App.jsx                     # Main router and layout
│   ├── App.css                     # App-level styles
│   ├── index.css                   # Global styles
│   │
│   ├── components/
│   │   └── Navbar.jsx              # Navigation bar (persistent)
│   │
│   ├── pages/
│   │   ├── Home.jsx                # Landing page (public)
│   │   ├── Login.jsx               # Login page (public)
│   │   ├── Register.jsx            # Registration page (public)
│   │   ├── StudentQuiz.jsx         # Quiz interface for students (private)
│   │   └── AdminDashboard.jsx      # Admin management panel (private)
│   │
│   ├── utils/
│   │   └── PrivateRoute.jsx        # Route protection component
│   │
│   └── assets/                     # Static images and resources
│
└── public/                         # Public static files
```

---

## Application Routes & Pages

### Public Routes (No Authentication Required)

| Route | Component | Description |
|-------|-----------|---|
| `/` | Home | Welcome page with feature overview and action buttons |
| `/login` | Login | User login page - accepts email & password |
| `/register` | Register | New user registration page - accepts email, password, name, role selection |

### Protected Student Routes

| Route | Component | Requirements | Description |
|-------|-----------|---|---|
| `/student/quiz` | StudentQuiz | `role="student"` | Student quiz interface with quiz selection, questions, timer, and answer submission |

### Protected Admin Routes

| Route | Component | Requirements | Description |
|-------|-----------|---|---|
| `/admin` | AdminDashboard | `role="admin"` | Admin management panel with multiple tabs for users, quizzes, questions, and analytics |

---

## Role-Based Access Control (RBAC)

### Roles
- **student**: Can view available quizzes, take quizzes with time limits, view results
- **admin**: Can create/edit/delete quizzes, manage questions, view student attempts, edit user records

### Authentication Flow
1. Users register with email, password, name, and role selection
2. Users login with credentials
3. JWT token stored in `localStorage` with key `"token"`
4. Token sent in Authorization header: `Bearer {token}`
5. PrivateRoute component validates role before rendering protected pages

---

## Key Features

### Student Features (StudentQuiz.jsx)

1. **Quiz Selection**
   - Displays all available quizzes in a grid layout
   - Shows quiz title and description
   - Click "Start Quiz" button to load quiz questions

2. **Quiz Taking Interface**
   - Displays one question at a time
   - Shows current question index and total question count
   - Presents 4 answer options (A, B, C, D)
   - Countdown timer (5 minutes = 300 seconds, formatted as MM:SS)
   - Quiz auto-submits when time expires

3. **Navigation**
   - Previous/Next buttons to move between questions
   - Keyboard shortcuts supported (arrow keys)
   - Answer tracking for each question

4. **Results Display**
   - Shows final score with breakdown
   - Displays correct/incorrect answers
   - Provides performance metrics

5. **Session Management**
   - Logout button to clear token and return to home
   - Session persistence via localStorage

### Admin Features (AdminDashboard.jsx)

1. **Dashboard Tabs**
   - **Users**: View/edit all registered students (name, email, role)
   - **Attempts**: Track student quiz attempts with scores
   - **Quizzes**: View, edit, create, and delete quizzes
   - **Questions**: Add, edit, delete questions for specific quizzes
   - **Chart**: Visualize performance metrics with bar charts

2. **Quiz Management**
   - Create new quiz with title and description
   - Get auto-assigned quiz ID
   - Edit existing quiz metadata

3. **Question Management**
   - Add questions with 4 options (A, B, C, D)
   - Set correct answer
   - Edit existing questions
   - Delete questions

4. **User Management**
   - Edit student details
   - View all registered users

5. **Analytics**
   - Bar charts showing student performance
   - Statistics cards: Total Students, Total Quizzes, Total Attempts

---

## API Integration

### API Base URL
```javascript
// api.js
const baseURL = 'http://localhost:5000'
```

### API Endpoints Used

#### Quiz Endpoints
- `GET /quiz` - Fetch all available quizzes
- `GET /quiz/:id/questions` - Fetch questions for a specific quiz
- `POST /quiz/:id/submit` - Submit quiz answers (returns results)

#### Admin Endpoints
- `GET /admin/users` - Fetch all users
- `GET /admin/quizzes` - Fetch all quizzes
- `GET /admin/attempts` - Fetch all quiz attempts
- `POST /admin/quiz` - Create new quiz
- `PUT /admin/quiz/:id` - Update quiz
- `DELETE /admin/quiz/:id` - Delete quiz
- `POST /admin/question` - Add question to quiz
- `PUT /admin/question/:id` - Update question
- `DELETE /admin/question/:id` - Delete question
- `PUT /admin/user/:id` - Update user details
- `GET /admin/chart` - Fetch analytics data

#### Auth Endpoints
- `POST /auth/register` - User registration
- `POST /auth/login` - User login (returns JWT token)

### Authentication Header Format
```javascript
headers: { 
  Authorization: `Bearer ${token}` 
}
```

---

## UI/UX Design

### Color Scheme
- **Primary Colors**: Pink/Magenta, Black, White
- **Gradients**: Gradient backgrounds from black → pink, pink → white
- **Accent**: Pink-300, Pink-500, Pink-600, Pink-700

### Components & Library
- **Tailwind CSS**: All styling with utility classes
- **Lucide React**: Icons for UI elements (ArrowLeft, ArrowRight, Clock, CheckCircle, etc.)
- **React Icons**: Additional icon library (FaBookOpen, FaCrown, FaPlay, etc.)
- **Recharts**: Interactive bar charts for analytics

### Responsive Design
- Mobile-first approach with Tailwind breakpoints (md:, lg:)
- Gradients and backdrop blur effects for modern appearance
- Grid layouts that adapt to screen size (grid-cols-1 md:grid-cols-2/3)

---

## Component Breakdown

### App.jsx (Main Router)
- Sets up BrowserRouter for client-side routing
- Renders Navbar component (persistent across pages)
- Defines all routes with PrivateRoute protection for sensitive pages

### Navbar.jsx
- Navigation component displayed on every page
- Likely contains links to Home, Login, Register, Dashboard
- Shows current user information or logout option

### PrivateRoute.jsx
- Higher-order component for route protection
- Validates user token and role before granting access
- Redirects unauthorized users to login page
- Accepts props: `role` and `children`

### Pages
- **Home.jsx**: Landing page with feature cards and call-to-action buttons
- **Login.jsx**: Form for user authentication
- **Register.jsx**: Form for new user creation
- **StudentQuiz.jsx**: Main student interface for taking quizzes
- **AdminDashboard.jsx**: Comprehensive admin control panel with tabs

---

## Data Flow

### Student Taking a Quiz
```
StudentQuiz component loads
  ↓
User selects a quiz from the list
  ↓
Quiz questions fetched from api/quiz/{id}/questions
  ↓
Questions displayed one by one with timer
  ↓
User selects answers (stored in state)
  ↓
Timer reaches 0 OR user clicks Submit
  ↓
POST answers to api/quiz/{id}/submit
  ↓
Results displayed (score, breakdown)
```

### Admin Creating a Quiz
```
Admin navigates to AdminDashboard
  ↓
Clicks "Quizzes" tab
  ↓
Fills in quiz form (title, description)
  ↓
Creates quiz via POST /admin/quiz
  ↓
Quiz assigned ID
  ↓
Admin switches to "Questions" tab
  ↓
Selects quiz ID and adds questions (one at a time)
  ↓
Each question submitted via POST /admin/question
  ↓
Quiz is now live and available to students
```

---

## Key Dependencies & Their Roles

| Package | Version | Purpose |
|---------|---------|---------|
| `react` | 19.2.0 | UI framework |
| `react-dom` | 19.2.0 | React DOM rendering |
| `react-router-dom` | 7.9.6 | Client-side routing |
| `axios` | 1.13.2 | HTTP requests to backend |
| `tailwindcss` | 4.1.17 | CSS utility framework |
| `recharts` | 3.5.1 | Data visualization (charts) |
| `lucide-react` | 0.555.0 | Modern icon library |
| `react-icons` | 5.5.0 | Icon library with multiple icon sets |
| `vite` | 7.2.5 (rolldown-vite) | Fast build tool and dev server |

---

## Important Files & Their Functions

| File | Purpose |
|------|---------|
| `api.js` | Centralized Axios configuration for API requests |
| `index.html` | HTML template with root div for React mounting |
| `package.json` | Project metadata, dependencies, dev scripts |
| `vite.config.js` | Vite build and dev server configuration |
| `eslint.config.js` | Code linting rules for consistency |

---

## Development Scripts

```bash
npm run dev      # Start development server with hot reload
npm run build    # Build for production
npm run lint     # Run ESLint checks
npm run preview  # Preview production build locally
```

---

## Storage & State Management

### Local Storage
- Key: `"token"` - Stores JWT token retrieved from login
- Accessed in all API requests for authentication
- Cleared on logout

### Component State (React Hooks)
- **StudentQuiz**: Quiz list, current quiz, answers, timer, result
- **AdminDashboard**: Users, quizzes, questions, attempts, chart data, form states
- **Private components**: User authentication state

---

## Future Enhancement Opportunities

1. Add TypeScript for type safety
2. Implement context API or Redux for global state management
3. Add real-time notifications using WebSockets
4. Implement question categories/subcategories
5. Add media support (images, videos) in questions
6. Implement difficulty levels for quizzes
7. Add user dashboard with personal statistics
8. Implement quiz scheduling and time-based availability
9. Add question bank management with imports/exports
10. Add plagiarism detection for admin created quizzes

---

## Configuration Notes

- **Backend URL**: http://localhost:5000 (defined in api.js)
- **Timer Duration**: 300 seconds (5 minutes) per quiz
- **Development Port**: Default Vite port (usually 5173)
- **JWT Storage**: localStorage (ensure HTTPS in production)

---

## Common Patterns Used

- **React Component Lifecycle**: useEffect hooks for data fetching
- **Conditional Rendering**: Show different UI based on quiz state
- **Protected Routes**: Role-based access with PrivateRoute wrapper
- **Form State Management**: useState for form inputs and submissions
- **API Error Handling**: Basic try-catch or .then/.catch patterns
- **Responsive Design**: Tailwind breakpoints and grid system

---

**Last Updated**: March 27, 2026

This document provides a complete overview of the Online Quiz System project for AI training and understanding.
