# Job Portal - Full Stack Application

A modern, production-ready job portal built with Next.js 14, TypeScript, Tailwind CSS, and PostgreSQL with a sophisticated company-employer architecture.

## Features

### 🔐 Authentication & Authorization
- Role-based authentication (Job Seeker, Employer, Admin)
- Secure JWT-based sessions with NextAuth.js
- Protected routes and middleware
- User registration with role selection
- Easy navigation back to landing page from auth pages

### 👤 User Roles & Dashboards

#### Job Seekers
- Complete profile management with skills, experience, and resume upload
- Advanced job search with filters (location, salary, type, category)
- Job application tracking with status updates
- Bookmark favorite jobs
- Application history and analytics
- Direct messaging with employers
- Job details page with comprehensive information

#### Employers
- **Company-based architecture** with separate Company and EmployerProfile models
- Company profile management with logo, description, and company details
- Job posting creation and management with full CRUD operations
- Job status management (Active, Closed, Draft)
- Applicant tracking and management
- Application review and status updates
- Company analytics and insights
- Direct messaging with job seekers and applicants
- Individual job management with detailed views

#### Admins
- User management and oversight
- Job listing moderation
- Platform analytics and reporting
- System administration tools

### 💼 Core Functionality
- Advanced job search and filtering
- Real-time application status tracking
- **Fixed dark blue theme** with white text for modern aesthetics
- File upload for resumes and company logos
- **Full messaging system** with conversation management
- Job bookmarking and favorites
- **Company-employer relationship management**
- **Dynamic job editing and management**

### 🏢 Company Architecture
- **Separate Company model** for better organization management
- **EmployerProfile** linked to Company with position and primary contact status
- **Dynamic company information** management
- **Multi-employer support** per company
- **Company-based job filtering** and management

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui with Radix UI primitives
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL with advanced schema design
- **Authentication**: NextAuth.js with JWT
- **Styling**: Tailwind CSS with **fixed dark blue theme**
- **Icons**: Lucide React
- **Database Seeding**: TypeScript-based seeding with Prisma

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd job-portal
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your database URL and NextAuth configuration:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/jobportal"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
```

4. Set up the database:
```bash
npx prisma db push
npm run seed
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Demo Accounts

The seed script creates demo accounts for testing:

- **Job Seeker**: john@example.com / password123
- **Employer**: jane@example.com / password123  
- **Admin**: admin@example.com / password123

### Database Seeding

The application includes a comprehensive **TypeScript-based seed script** that populates the database with sample data:

- **Companies**: 3 sample companies with full details
- **Users**: 5 demo users with different roles
- **Profiles**: Job seeker and employer profiles linked to companies
- **Jobs**: 5 sample job postings across different categories
- **Applications**: Sample job applications
- **Bookmarks**: Sample job bookmarks

To seed the database, run:
```bash
npm run seed
```

The seed script uses Prisma's upsert operations and the new Company model architecture, so it's safe to run multiple times without creating duplicates.

## Project Structure

```
├── app/                    # Next.js 14 App Router
│   ├── api/               # API routes
│   │   ├── jobs/          # Job management API
│   │   ├── applications/  # Application management API
│   │   ├── messages/      # Messaging system API
│   │   └── profile/       # Profile management API
│   ├── auth/              # Authentication pages (signin/signup)
│   ├── dashboard/         # Role-based dashboard pages
│   ├── employer/          # Employer-specific pages
│   │   ├── jobs/          # Job management with CRUD operations
│   │   ├── applications/  # Applicant management
│   │   └── profile/       # Company profile management
│   ├── jobs/              # Job browsing and details
│   ├── messages/          # Messaging interface
│   ├── applications/      # Application tracking
│   └── bookmarks/         # Saved jobs
├── components/            # Reusable UI components
│   ├── dashboard/         # Dashboard-specific components
│   ├── employer/          # Employer-specific components
│   ├── jobs/              # Job-related components
│   ├── layout/            # Layout components
│   ├── messages/          # Messaging system components
│   └── ui/                # shadcn/ui components
├── lib/                   # Utility libraries
├── prisma/                # Database schema and migrations
├── scripts/               # TypeScript-based database seed scripts
└── types/                 # TypeScript type definitions
```

## Database Schema

The application uses a **sophisticated database schema** with the following main entities:

### Core Models
- **User**: Core user authentication and profile data
- **Company**: Company information and details
- **EmployerProfile**: Links users to companies with position and primary contact status
- **JobSeekerProfile**: Extended profile for job seekers

### Business Logic Models
- **Job**: Job listings with full details, linked to Company
- **Application**: Job applications with status tracking
- **Bookmark**: Saved jobs functionality
- **Message**: User-to-user messaging system

### Key Relationships
- **Company** ↔ **EmployerProfile** (one-to-many)
- **Company** ↔ **Job** (one-to-many)
- **User** ↔ **EmployerProfile** (one-to-one)
- **User** ↔ **JobSeekerProfile** (one-to-one)

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration with company creation for employers
- `POST /api/auth/signin` - User login (handled by NextAuth)

### Jobs
- `GET /api/jobs` - Fetch all active jobs with company information
- `POST /api/jobs` - Create new job (employers only, linked to company)
- `GET /api/jobs/[id]` - Get specific job details with company and applications
- `PUT /api/jobs/[id]` - Update job details (employers only)
- `PATCH /api/jobs/[id]` - Update job status (employers only)

### Applications
- `GET /api/applications` - Get user's applications (with filters)
- `POST /api/applications` - Submit job application
- `PUT /api/applications/[id]` - Update application status
- `DELETE /api/applications/[id]` - Delete/withdraw application

### Messages
- `GET /api/messages` - Get conversations or specific conversation
- `POST /api/messages` - Send a new message
- `GET /api/messages/recipients` - Get available message recipients

### Profile
- `GET /api/profile` - Get user profile information
- `PUT /api/profile` - Update user profile (including company details for employers)

## Design & Theme

### Fixed Dark Blue Theme
- **Background**: Dark blue (`hsl(220 25% 10%)`)
- **Text**: White (`hsl(0 0% 98%)`)
- **Accents**: Blue highlights and secondary colors
- **No dark/light mode toggle** - consistent professional appearance
- **Modern UI components** with proper contrast and accessibility

## Features Roadmap

### Implemented ✅
- **Complete authentication system** with role-based access
- **Role-based dashboards** (Job Seeker, Employer, Admin)
- **Company-based architecture** with separate Company and EmployerProfile models
- **Full job management system**:
  - Job posting and creation
  - Job editing and updates
  - Job status management (Active/Closed/Draft)
  - Individual job detail pages
- **Complete employer functionality**:
  - Employer dashboard with statistics
  - Job posting and management with CRUD operations
  - Applications management and review
  - Individual application details with candidate information
  - Company profile management
  - Job status updates
- **Job seeker features**:
  - Job browsing and search
  - Job details with comprehensive information
  - Application submission and tracking
  - Job bookmarking
- **Messaging system**:
  - Full conversation management
  - Job seekers can message employers directly
  - Employers can message job seekers and applicants
  - Enhanced recipient selection
- **User profile management** for all roles
- **Responsive design** with fixed dark blue theme
- **Comprehensive API endpoints** with proper authorization
- **TypeScript-based database seeding** with sample data
- **Navigation improvements** with back-to-home links on auth pages

### Coming Soon 🚧
- Email notifications
- Advanced analytics and reporting
- Resume builder and file uploads
- Company reviews and ratings
- Salary insights and market data
- Job recommendations
- Interview scheduling
- Advanced search filters

## Recent Updates

### Major Architecture Changes
- **Introduced Company model** for better organization management
- **Refactored EmployerProfile** to link with Company model
- **Updated all API routes** to work with new schema
- **Enhanced frontend components** to display company information

### UI/UX Improvements
- **Fixed dark blue theme** across all pages
- **Removed dark/light mode toggle** for consistent appearance
- **Updated color scheme** throughout the application
- **Improved navigation** with back-to-home links

### Feature Enhancements
- **Full job CRUD operations** for employers
- **Enhanced messaging system** with better recipient selection
- **Improved job management** with status updates
- **Better company profile management**

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue in the GitHub repository.
