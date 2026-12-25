# CarePulse Clinic — Mini Clinic Management System (Frontend)

A modern, responsive healthcare SaaS Mini Clinic Management System frontend built with **React 19**, **Vite**, **JavaScript (ES6+)**, **React Router DOM**, **Bootstrap 5**, **Bootstrap Icons**, **Axios**, **React Context API**, and custom **CSS3**.

## Key Features

### Role-Based Access Control & Portals
- **Authentication**: Login (with show/hide password, remember me, forgot password flow), Patient Registration with full demographic fields & validation, and role-based route protection (`ProtectedRoute`).
  > **Security Note**: Frontend role checks and demo sessions are UI conveniences only. Production deployments must enforce authentication, JWT verification, and role authorization on the backend API.
- **Admin Dashboard**:
  - Live KPI metrics (Total Doctors, Patients, Appointments, Pending, Completed), appointment status distribution, recent appointments, recent patient registrations, and doctor availability.
  - **Manage Doctors**: Add, edit, view profile, activate/deactivate doctors, search & filter by department and specialization.
  - **Manage Patients**: Search & view patient profiles, edit demographics, inspect full appointment history.
  - **Manage Appointments**: Filter by date, doctor, and status; approve, reject, complete, or cancel appointments with confirmation dialogs.
  - **Reports & Settings**: Department performance metrics, consultation revenue estimates, CSV export, and clinic configuration.
- **Doctor Dashboard**:
  - Overview of total, today's, pending, and completed appointments.
  - **My Appointments**: Filter by date/status, inspect patient details, approve or reject pending requests.
  - **Patient Details**: Roster of assigned patients and historical visits.
  - **Consultations**: Structured diagnosis, consultation notes, and demo-only prescription builder that saves directly to the appointment record.
- **Patient Dashboard**:
  - Overview of total, upcoming, completed, and cancelled appointments.
  - **Find Doctors**: Searchable directory by department/specialization with availability and fees.
  - **Book Appointment**: Multi-step booking wizard (Department & Doctor → Date & Available Slot with booked-slot protection → Reason → Review & Confirm).
  - **My Appointments & History**: Track status, view doctor consultation summaries/prescriptions, and cancel eligible appointments.

## Project Structure

```text
src/
├── assets/                 # Brand logo & SVG visual helpers
├── components/
│   ├── common/             # StatCard, DataTable, SearchBar, StatusBadge, Modal, ConfirmationDialog, LoadingSpinner, EmptyState, ProtectedRoute, DoctorCard, AppointmentCard, ToastContainer
│   ├── forms/              # FormInput, DoctorFormModal, PatientFormModal
│   └── layout/             # Navbar, Sidebar, DashboardLayout
├── context/
│   ├── AuthContext.jsx     # Authentication & role session state
│   └── ClinicContext.jsx   # Shared clinic data, toast notifications & API integration layer
├── data/
│   └── mockData.js         # Realistic initial clinic dataset separated from API layer
├── hooks/
│   ├── useDebounce.js
│   └── useToast.js
├── pages/
│   ├── auth/               # LoginPage, RegisterPage, ForgotPasswordPage
│   ├── admin/              # AdminDashboard, ManageDoctors, ManagePatients, ManageAppointments, AdminReports, AdminSettings
│   ├── doctor/             # DoctorDashboard, DoctorAppointments, DoctorPatients, DoctorConsultations, DoctorProfile
│   └── patient/            # PatientDashboard, FindDoctors, BookAppointment, MyAppointments, AppointmentHistory, PatientProfile
├── routes/
│   └── AppRoutes.jsx
├── services/
│   └── api.js              # Centralized Axios client & REST endpoint functions
├── styles/
│   └── global.css          # Custom CSS3 design system
├── utils/
│   ├── formatters.js
│   └── validators.js
├── App.jsx
└── main.jsx
```

## Installation & Running Locally

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional)**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   - `VITE_API_BASE_URL`: Backend REST API base URL (default: `http://localhost:5000`)
   - `VITE_USE_MOCK`: Set to `false` when connecting to a live backend server (defaults to interactive mock mode if backend is not connected).

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## Backend API Endpoints Supported (`src/services/api.js`)

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/doctors`, `POST /api/doctors`, `PUT /api/doctors/:id`, `DELETE /api/doctors/:id`
- `GET /api/patients`, `GET /api/patients/:id`, `PUT /api/patients/:id`
- `POST /api/appointments`, `GET /api/appointments`, `GET /api/appointments/my`
- `PUT /api/appointments/:id/status`, `PUT /api/appointments/:id/cancel`
- `POST /api/consultations`, `GET /api/consultations/:appointmentId`
- `GET /api/admin/dashboard`
