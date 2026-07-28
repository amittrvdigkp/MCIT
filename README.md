# MCIT - Computer Institute Management System

A comprehensive MERN stack application for managing computer institute operations including enquiries, courses, admissions, fees, inventory, certificates, ID cards, admin panel, reports, and student tasks.

## Features

### 1. Enquiry Module
- Lead capture form with duplicate detection
- Auto-assign follow-up tasks to counselors
- Enquiry status pipeline (New → Contacted → Demo Scheduled → Converted → Lost)

### 2. Course Module
- Course master with syllabus and fees
- Batch scheduling with room/lab assignment
- Course combo/package deals

### 3. Admission Module
- Online + offline admission forms with document upload
- Auto-generate unique enrollment numbers
- Admission fee receipt generation (PDF)
- Discount and scholarship management
- Referral tracking

### 4. Fee Module
- Flexible fee plans (lump sum, EMI, milestone-based)
- Auto-generate payment schedules
- Late fee and penalty rules
- Fee receipt with QR code
- Fee concession/waiver requests

### 5. Stock/Inventory Module
- Item master with supplier tracking
- Stock in/out register
- Low-stock alerts
- Issue items to students with return tracking
- Vendor management

### 6. Certificate & Marksheet Module
- Customizable certificate templates
- Marksheet template builder
- Unique certificate number with verification
- Bulk generation for batch completion

### 7. ID Card Module
- Template designer with QR codes
- Single and bulk ID card printing
- Validity tracking with renewal reminders
- Lost ID card re-issue workflow

### 8. Admin Panel
- Role-based access control (RBAC)
- Audit logs
- System settings
- Backup and restore
- Announcements/notices
- Dashboard widgets

### 9. Report Module
- Pre-built reports (enquiry funnel, admission register, fee collection, attendance, etc.)
- Custom report builder
- Export to Excel, PDF
- Graphical dashboards

### 10. Student Daily Task Module
- Task assignment by faculty
- Task submission with file uploads
- Progress tracker
- Faculty review and feedback
- Daily task calendar view

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB
- JWT Authentication
- Multer (file uploads)
- PDFKit (receipt generation)
- QRCode (QR generation)

### Frontend
- React 18
- TypeScript
- TailwindCSS
- shadcn/ui
- React Router
- Axios
- Recharts (charts)
- React Hook Form
- Zod (validation)

## Installation

1. Clone the repository
2. Install all dependencies:
   ```bash
   npm run install:all
   ```

3. Set up environment variables:
   - Create `backend/.env` with MongoDB URI, JWT secret, etc.
   - Create `frontend/.env` with API URL

4. Run the application:
   ```bash
   npm run dev
   ```

## Project Structure

```
MCIT/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── types/
│   └── public/
└── README.md
```

## Default Credentials

- **Super Admin**: admin@mcit.com / admin123
- **Receptionist**: reception@mcit.com / reception123
- **Faculty**: faculty@mcit.com / faculty123
- **Accountant**: accountant@mcit.com / accountant123

## License

MIT
