
import fs from 'fs';

/**
 * Universal Built-in Domain Catalog (Instant offline fallback & rich templates)
 */
const DOMAIN_TEMPLATES = {
  hospital: {
    title: "ApexCare - Hospital & Clinic Management System",
    domain: "Healthcare & Clinic Management",
    overview: "ApexCare provides end-to-end clinical workflow automation, patient records, doctor scheduling, and consultation appointments with role-based access for medical staff.",
    entities: [
      {
        name: "Patient",
        fields: [
          { name: "name", type: "String", required: true },
          { name: "age", type: "Number", required: true },
          { name: "gender", type: "String", required: true },
          { name: "bloodGroup", type: "String", defaultVal: "'O+'" },
          { name: "phone", type: "String", required: true },
          { name: "emergencyContact", type: "String" },
          { name: "medicalHistory", type: "String" }
        ],
        description: "Patient profile and electronic medical records"
      },
      {
        name: "Doctor",
        fields: [
          { name: "name", type: "String", required: true },
          { name: "specialization", type: "String", required: true },
          { name: "qualification", type: "String" },
          { name: "consultationFee", type: "Number", required: true },
          { name: "availableDays", type: "String", defaultVal: "'Mon-Fri'" },
          { name: "status", type: "String", defaultVal: "'On-Duty'" }
        ],
        description: "Medical practitioner details, departments, and shifts"
      },
      {
        name: "Appointment",
        fields: [
          { name: "patientName", type: "String", required: true },
          { name: "doctorName", type: "String", required: true },
          { name: "date", type: "Date", required: true },
          { name: "timeSlot", type: "String", required: true },
          { name: "status", type: "String", defaultVal: "'Scheduled'" },
          { name: "diagnosisNotes", type: "String" },
          { name: "fee", type: "Number", defaultVal: "50" }
        ],
        description: "Consultation bookings and diagnostic notes"
      }
    ],
    features: [
      "Patient Registry & Medical History",
      "Doctor Directory & Specialty Filtering",
      "Appointment Scheduling & Status Flow (Scheduled, In-Progress, Completed)",
      "Clinical Billing & Consultation Fee Tracking"
    ]
  },

  library: {
    title: "LibreDesk - Smart Library & Book Management System",
    domain: "Library & Asset Management",
    overview: "LibreDesk simplifies catalog indexing, member subscriptions, issue/return book transactions, and overdue penalty tracking.",
    entities: [
      {
        name: "Book",
        fields: [
          { name: "title", type: "String", required: true },
          { name: "isbn", type: "String", required: true },
          { name: "author", type: "String", required: true },
          { name: "genre", type: "String", defaultVal: "'Fiction'" },
          { name: "availableCopies", type: "Number", defaultVal: "5" },
          { name: "shelfLocation", type: "String" }
        ],
        description: "Book catalog and copy inventory"
      },
      {
        name: "Member",
        fields: [
          { name: "name", type: "String", required: true },
          { name: "membershipId", type: "String", required: true },
          { name: "email", type: "String", required: true },
          { name: "phone", type: "String" },
          { name: "tier", type: "String", defaultVal: "'Standard'" },
          { name: "status", type: "String", defaultVal: "'Active'" }
        ],
        description: "Patron registry and borrowing cards"
      },
      {
        name: "BorrowRecord",
        fields: [
          { name: "bookTitle", type: "String", required: true },
          { name: "memberName", type: "String", required: true },
          { name: "borrowDate", type: "Date", required: true },
          { name: "dueDate", type: "Date", required: true },
          { name: "returnDate", type: "Date" },
          { name: "status", type: "String", defaultVal: "'Borrowed'" },
          { name: "fineAmount", type: "Number", defaultVal: "0" }
        ],
        description: "Checkout circulation records and overdue fines"
      }
    ],
    features: [
      "ISBN & Title Book Search with Real-time Availability",
      "Member Accounts & Borrowing Quotas",
      "Circulation Desk (Check-out, Check-in, Renew)",
      "Overdue Fines Calculation & Clearance"
    ]
  },

  cinema: {
    title: "CineTix - Online Movie Ticket Booking Platform",
    domain: "Movie & Cinema Ticket Booking",
    overview: "CineTix delivers real-time movie discovery, theater showtime schedules, seat selection, and instant ticket reservations.",
    entities: [
      {
        name: "Movie",
        fields: [
          { name: "title", type: "String", required: true },
          { name: "genre", type: "String", defaultVal: "'Action / Sci-Fi'" },
          { name: "durationMinutes", type: "Number", required: true },
          { name: "releaseDate", type: "Date", required: true },
          { name: "rating", type: "String", defaultVal: "'PG-13'" }
        ],
        description: "Now showing and upcoming film catalog"
      },
      {
        name: "Showtime",
        fields: [
          { name: "movieTitle", type: "String", required: true },
          { name: "screenName", type: "String", defaultVal: "'IMAX Screen 1'" },
          { name: "showSlot", type: "String", required: true },
          { name: "ticketPrice", type: "Number", defaultVal: "18" },
          { name: "availableSeats", type: "Number", defaultVal: "48" }
        ],
        description: "Theater screening slots and seat inventory"
      },
      {
        name: "Booking",
        fields: [
          { name: "customerName", type: "String", required: true },
          { name: "movieTitle", type: "String", required: true },
          { name: "seatNumbers", type: "String", required: true },
          { name: "totalAmount", type: "Number", required: true },
          { name: "status", type: "String", defaultVal: "'Confirmed'" }
        ],
        description: "Ticket reservations, selected seats, and confirmation status"
      }
    ],
    features: [
      "Now Showing Catalog & Genre Filtering",
      "Theater Showtime Scheduling & Seat Counts",
      "Instant Ticket Booking & Seat Assignment",
      "Real-time Revenue & Booking Management"
    ]
  },

  school: {
    title: "EduPulse - School & Student Management System",
    domain: "Education & Campus Management",
    overview: "EduPulse delivers academic administration, student enrollments, teacher courses, attendance tracking, and grade reports.",
    entities: [
      {
        name: "Student",
        fields: [
          { name: "rollNumber", type: "String", required: true },
          { name: "name", type: "String", required: true },
          { name: "gradeLevel", type: "String", required: true },
          { name: "parentEmail", type: "String", required: true },
          { name: "attendancePercentage", type: "Number", defaultVal: "95" }
        ],
        description: "Student enrollments and academic standing"
      },
      {
        name: "Course",
        fields: [
          { name: "courseCode", type: "String", required: true },
          { name: "title", type: "String", required: true },
          { name: "department", type: "String", required: true },
          { name: "credits", type: "Number", defaultVal: "3" },
          { name: "instructor", type: "String", required: true }
        ],
        description: "Curriculum subject catalog and syllabus credits"
      },
      {
        name: "Grade",
        fields: [
          { name: "studentRoll", type: "String", required: true },
          { name: "courseCode", type: "String", required: true },
          { name: "examType", type: "String", defaultVal: "'Final Exam'" },
          { name: "score", type: "Number", required: true },
          { name: "letterGrade", type: "String", defaultVal: "'A'" },
          { name: "remarks", type: "String" }
        ],
        description: "Exam performance records and transcript GPA"
      }
    ],
    features: [
      "Student Roster & Enrollment Management",
      "Course Catalog & Department Assignments",
      "Gradebook & GPA Calculation",
      "Attendance Auditing and Progress Reports"
    ]
  },

  hotel: {
    title: "GrandStay - Hotel & Room Booking System",
    domain: "Hospitality & Property Reservations",
    overview: "GrandStay provides hospitality management, room inventory, guest check-ins, rate plans, and reservation records.",
    entities: [
      {
        name: "Room",
        fields: [
          { name: "roomNumber", type: "String", required: true },
          { name: "type", type: "String", defaultVal: "'Deluxe Suite'" },
          { name: "pricePerNight", type: "Number", required: true },
          { name: "capacity", type: "Number", defaultVal: "2" },
          { name: "status", type: "String", defaultVal: "'Available'" }
        ],
        description: "Room inventory and cleanliness status"
      },
      {
        name: "Guest",
        fields: [
          { name: "name", type: "String", required: true },
          { name: "email", type: "String", required: true },
          { name: "phone", type: "String", required: true },
          { name: "idNumber", type: "String", required: true }
        ],
        description: "Guest identity and stay history"
      },
      {
        name: "Reservation",
        fields: [
          { name: "roomNumber", type: "String", required: true },
          { name: "guestName", type: "String", required: true },
          { name: "checkIn", type: "Date", required: true },
          { name: "checkOut", type: "Date", required: true },
          { name: "totalAmount", type: "Number", required: true },
          { name: "status", type: "String", defaultVal: "'Confirmed'" }
        ],
        description: "Stay dates and billing status"
      }
    ],
    features: [
      "Real-time Room Availability & Nightly Pricing",
      "Guest Onboarding & Check-in / Check-out",
      "Booking Confirmation & Invoice Generation",
      "Housekeeping & Room Occupancy Dashboard"
    ]
  },

  gym: {
    title: "FitPulse - Gym Membership & Fitness Tracker",
    domain: "Fitness & Club Management",
    overview: "FitPulse manages member subscriptions, certified fitness trainers, tailored workout routines, and class bookings.",
    entities: [
      {
        name: "Member",
        fields: [
          { name: "name", type: "String", required: true },
          { name: "email", type: "String", required: true },
          { name: "phone", type: "String", required: true },
          { name: "plan", type: "String", defaultVal: "'Monthly Premium'" },
          { name: "membershipExpiry", type: "Date" },
          { name: "status", type: "String", defaultVal: "'Active'" }
        ],
        description: "Club members and active pass status"
      },
      {
        name: "Trainer",
        fields: [
          { name: "name", type: "String", required: true },
          { name: "specialty", type: "String", defaultVal: "'Strength & HIIT'" },
          { name: "experienceYears", type: "Number", defaultVal: "5" },
          { name: "hourlyRate", type: "Number", defaultVal: "40" }
        ],
        description: "Fitness coaches and personal trainers"
      },
      {
        name: "WorkoutPlan",
        fields: [
          { name: "title", type: "String", required: true },
          { name: "level", type: "String", defaultVal: "'Intermediate'" },
          { name: "targetMuscleGroup", type: "String", defaultVal: "'Full Body'" },
          { name: "durationWeeks", type: "Number", defaultVal: "8" },
          { name: "exercisesCount", type: "Number", defaultVal: "12" }
        ],
        description: "Custom routines and workout schedules"
      }
    ],
    features: [
      "Member Registration & Pass Renewal",
      "Trainer Booking & Session Calendars",
      "Workout Plan Builder & Fitness Goal Tracking",
      "Subscription Billing & Access Keycards"
    ]
  },

  realestate: {
    title: "EstatePulse - Real Estate & Property Portal",
    domain: "Real Estate & Property Management",
    overview: "EstatePulse connects buyers, sellers, and certified agents with property listings, scheduled tours, and price analytics.",
    entities: [
      {
        name: "Property",
        fields: [
          { name: "title", type: "String", required: true },
          { name: "location", type: "String", required: true },
          { name: "price", type: "Number", required: true },
          { name: "propertyType", type: "String", defaultVal: "'Apartment'" },
          { name: "bedrooms", type: "Number", defaultVal: "2" },
          { name: "bathrooms", type: "Number", defaultVal: "2" },
          { name: "status", type: "String", defaultVal: "'For Sale'" }
        ],
        description: "Property specs, pricing, and availability"
      },
      {
        name: "Agent",
        fields: [
          { name: "name", type: "String", required: true },
          { name: "agency", type: "String", defaultVal: "'Premier Realty'" },
          { name: "email", type: "String", required: true },
          { name: "phone", type: "String", required: true },
          { name: "activeListings", type: "Number", defaultVal: "10" }
        ],
        description: "Licensed realtors and property brokers"
      },
      {
        name: "TourBooking",
        fields: [
          { name: "propertyTitle", type: "String", required: true },
          { name: "clientName", type: "String", required: true },
          { name: "clientPhone", type: "String", required: true },
          { name: "tourDate", type: "Date", required: true },
          { name: "status", type: "String", defaultVal: "'Requested'" }
        ],
        description: "In-person and virtual property walkthroughs"
      }
    ],
    features: [
      "Property Listings with Price & Bedroom Filtering",
      "Verified Realtor Profiles & Inquiries",
      "Private Viewing & Tour Schedule Booking",
      "Seller Dashboard with Inquiry Tracking"
    ]
  },

  carRental: {
    title: "AutoDrive - Vehicle & Car Rental System",
    domain: "Automotive & Car Rental Management",
    overview: "AutoDrive provides comprehensive fleet management, vehicle availability, rental booking contracts, and customer reservation tracking.",
    entities: [
      {
        name: "Vehicle",
        fields: [
          { name: "makeModel", type: "String", required: true },
          { name: "category", type: "String", defaultVal: "'SUV'" },
          { name: "dailyRate", type: "Number", required: true },
          { name: "licensePlate", type: "String", required: true },
          { name: "status", type: "String", defaultVal: "'Available'" }
        ],
        description: "Fleet inventory and vehicle specs"
      },
      {
        name: "Customer",
        fields: [
          { name: "name", type: "String", required: true },
          { name: "driverLicenseNumber", type: "String", required: true },
          { name: "phone", type: "String", required: true },
          { name: "email", type: "String", required: true }
        ],
        description: "Customer verification and driver records"
      },
      {
        name: "RentalBooking",
        fields: [
          { name: "vehicleName", type: "String", required: true },
          { name: "customerName", type: "String", required: true },
          { name: "startDate", type: "Date", required: true },
          { name: "endDate", type: "Date", required: true },
          { name: "totalCost", type: "Number", required: true },
          { name: "status", type: "String", defaultVal: "'Confirmed'" }
        ],
        description: "Rental agreements and return inspections"
      }
    ],
    features: [
      "Vehicle Fleet Directory & Category Filtering",
      "Driver License Verification & Customer Profiles",
      "Instant Rental Booking & Daily Rate Calculation",
      "Vehicle Return & Inspection State Machine"
    ]
  }
};

/**
 * Universal Domain Synthesizer
 * If Gemini API is available and online, calls Gemini to get custom domain schema.
 * Otherwise, smartly matches against built-in domain dictionary or constructs dynamic models.
 */
export async function generateProjectBlueprint(prompt, techStack = {}) {
  const cleanPrompt = (prompt || 'Full-Stack Modern Web Application').trim();
  const domainConfig = await resolveDomainConfiguration(cleanPrompt, techStack.aiModel);

  const tech = {
    frontend: techStack.frontend || 'React (Vite + Tailwind CSS)',
    backend: techStack.backend || 'Node.js / Express',
    database: techStack.database || 'MongoDB / Mongoose',
    auth: techStack.auth !== false ? 'JWT + bcrypt' : 'None',
    styling: 'Tailwind CSS'
  };

  const entities = (Array.isArray(domainConfig.entities) && domainConfig.entities.length > 0
    ? domainConfig.entities
    : [{ name: 'Resource', fields: [{ name: 'title', type: 'String', required: true }] }]
  ).map((ent, idx) => {
    const rawName = String(ent.name || `Entity${idx + 1}`).replace(/[^a-zA-Z0-9]/g, '');
    const safeName = (rawName ? rawName.charAt(0).toUpperCase() + rawName.slice(1) : `Entity${idx + 1}`);
    const cleanFields = (Array.isArray(ent.fields) ? ent.fields : [])
      .map((f, fIdx) => {
        const cleaned = String(f.name || `field${fIdx + 1}`).replace(/[^a-zA-Z0-9_]/g, '');
        const safeField = cleaned ? cleaned.charAt(0).toLowerCase() + cleaned.slice(1) : `field${fIdx + 1}`;
        return { ...f, name: safeField };
      })
      .filter(f => f.name && !['_id', 'createdAt', 'updatedAt', 'createdBy'].includes(f.name));
    if (cleanFields.length === 0) {
      cleanFields.push({ name: 'title', type: 'String', required: true });
    }
    return { ...ent, name: safeName, fields: cleanFields };
  });
  const primaryEntity = entities[0];

  const requirementsAnalysis = {
    overview: domainConfig.overview || `CodeMind AI has engineered a specialized architecture for "${domainConfig.title}".`,
    targetUsers: [
      { role: "Registered User / Customer", capabilities: ["Access domain dashboard", "Create and query records", "Manage personal profile and status"] },
      { role: "System Administrator", capabilities: ["Full CRUD management across all entities", "Review system audit logs", "Manage user privileges"] }
    ],
    modules: [
      { name: "Authentication & User Management", features: ["Registration and login", "Role-based route authorization", "JWT session tokens"] },
      ...entities.map(e => ({
        name: `${e.name} Management`,
        features: [
          `Create, read, update, delete (CRUD) ${e.name} records`,
          `Search, sort, and status filtering`,
          `${e.description || e.name + ' workflow execution'}`
        ]
      })),
      { name: "Analytics & Governance", features: ["Summary dashboard metrics", "Status state machines", "Export records"] }
    ],
    nonFunctionalRequirements: [
      "Security: Passwords hashed with bcrypt, JWT authorization tokens, sanitization of inputs",
      "Reliability: Structured error-handling middleware and resilient database fallbacks",
      "Developer Experience: Clean modular code with Docker containerization"
    ]
  };

  const projectPlan = {
    milestones: [
      { phase: "Sprint 1: Architecture & Foundation", duration: "Day 1-2", tasks: ["Scaffold client and server workspaces", "Setup database connection", "Configure authentication middleware"] },
      { phase: "Sprint 2: Core Domain APIs & Schema", duration: "Day 3-4", tasks: entities.map(e => `Implement ${e.name} models, routes, and controllers`) },
      { phase: "Sprint 3: Responsive Frontend & State", duration: "Day 5-6", tasks: entities.map(e => `Build ${e.name} interactive UI pages and forms`) },
      { phase: "Sprint 4: Admin Controls & Polish", duration: "Day 7", tasks: ["Implement administrative management", "Perform integration testing", "Finalize Docker and documentation"] }
    ],
    deliverables: [
      "Full-stack production codebase",
      "Database schema definitions & seed scripts",
      "Automated Docker Compose setup",
      "Complete PDF, DOCX, and Markdown documentation"
    ]
  };

  const architecture = {
    pattern: "Layered MVC & Decoupled Client-Server Architecture",
    description: `The application cleanly isolates presentation logic in ${tech.frontend}, business processing and API endpoints in ${tech.backend}, and persistence in ${tech.database}.`,
    components: [
      { name: "Client Layer", technology: tech.frontend, role: "Renders responsive views, handles local UI state, and calls REST API services." },
      { name: "API Gateway & Security", technology: tech.backend, role: "CORS, JSON parsing, JWT verification, and centralized exception handling." },
      { name: "Controllers & Business Logic", technology: tech.backend, role: "Executes business workflows, validates parameters, and interacts with models." },
      { name: "Data Persistence", technology: tech.database, role: "Manages entities, enforces data schema integrity, and handles indexes." }
    ],
    diagram: `
+-------------------------------------------------------------+
|                     CLIENT APPLICATION                      |
|      ${tech.frontend.padEnd(50, ' ')}|
+------------------------------+------------------------------+
                               | REST API (HTTP/JSON)
+------------------------------v------------------------------+
|                     BACKEND SERVICE                         |
|      ${tech.backend.padEnd(50, ' ')}|
|      [Auth Middleware] [Route Handlers] [Controllers]       |
+------------------------------+------------------------------+
                               | Data Access
+------------------------------v------------------------------+
|                     DATABASE PERSISTENCE                    |
|      ${tech.database.padEnd(50, ' ')}|
+-------------------------------------------------------------+
`
  };

  // Folder Structure
  const folderStructure = [
    { name: "server/", type: "folder", description: "Backend application" },
    { name: "server/src/", type: "folder", description: "Backend source code" },
    { name: "server/src/server.js", type: "file", description: "Express app entry point" },
    { name: "server/src/config/db.js", type: "file", description: "Database connector" },
    { name: "server/src/models/User.js", type: "file", description: "User schema & auth methods" },
    ...entities.map(e => ({ name: `server/src/models/${e.name}.js`, type: "file", description: `${e.name} domain model` })),
    { name: "server/src/controllers/authController.js", type: "file", description: "Auth logic" },
    ...entities.map(e => ({ name: `server/src/controllers/${e.name.toLowerCase()}Controller.js`, type: "file", description: `${e.name} CRUD logic` })),
    { name: "server/src/routes/authRoutes.js", type: "file", description: "Authentication routes" },
    ...entities.map(e => ({ name: `server/src/routes/${e.name.toLowerCase()}Routes.js`, type: "file", description: `${e.name} API routes` })),
    { name: "server/src/middleware/authMiddleware.js", type: "file", description: "JWT protection" },
    { name: "server/src/middleware/errorMiddleware.js", type: "file", description: "Global error handler" },
    { name: "server/package.json", type: "file", description: "Server dependencies" },
    { name: "client/", type: "folder", description: "Frontend application" },
    { name: "client/src/App.jsx", type: "file", description: "Main React application" },
    { name: "client/src/components/Navbar.jsx", type: "file", description: "Navigation bar" },
    ...entities.map(e => ({ name: `client/src/pages/${e.name}Page.jsx`, type: "file", description: `${e.name} management view` })),
    { name: "client/src/services/api.js", type: "file", description: "API client helper" },
    { name: "client/package.json", type: "file", description: "Client dependencies" },
    { name: "README.md", type: "file", description: "Project instructions" },
    { name: "docker-compose.yml", type: "file", description: "Docker Compose file" },
    { name: ".env.example", type: "file", description: "Environment configuration" }
  ];

  // Schema Design
  const schemaDesign = {
    type: "Document Database (Mongoose / MongoDB)",
    collections: [
      {
        name: "users",
        description: "Application users and authentication",
        fields: [
          { name: "_id", type: "ObjectId", constraints: "Primary Key" },
          { name: "name", type: "String", constraints: "Required" },
          { name: "email", type: "String", constraints: "Required, Unique, Indexed" },
          { name: "password", type: "String", constraints: "Required, bcrypt hash" },
          { name: "role", type: "String", constraints: "Enum: ['user', 'admin'], default 'user'" },
          { name: "createdAt", type: "Date", constraints: "Timestamp" }
        ]
      },
      ...entities.map(e => ({
        name: e.name.toLowerCase() + 's',
        description: e.description || `${e.name} records`,
        fields: [
          { name: "_id", type: "ObjectId", constraints: "Primary Key" },
          ...e.fields.map(f => ({
            name: f.name,
            type: f.type,
            constraints: f.required ? "Required" : f.defaultVal ? `Default: ${f.defaultVal}` : "Optional"
          })),
          { name: "createdAt", type: "Date", constraints: "Timestamp" }
        ]
      }))
    ]
  };

  // API Endpoints
  const apiEndpoints = [
    { method: "POST", path: "/api/auth/register", description: "Create a new user account" },
    { method: "POST", path: "/api/auth/login", description: "Authenticate user and return JWT" }
  ];

  entities.forEach(e => {
    const p = e.name.toLowerCase();
    apiEndpoints.push({ method: "GET", path: `/api/${p}s`, description: `List all ${e.name} records with search` });
    apiEndpoints.push({ method: "POST", path: `/api/${p}s`, description: `Create a new ${e.name} entry` });
    apiEndpoints.push({ method: "GET", path: `/api/${p}s/:id`, description: `Get single ${e.name} details` });
    apiEndpoints.push({ method: "PUT", path: `/api/${p}s/:id`, description: `Update an existing ${e.name}` });
    apiEndpoints.push({ method: "DELETE", path: `/api/${p}s/:id`, description: `Remove a ${e.name} record` });
  });

  // Generate Files
  const files = [];

  // 1. Server package.json
  files.push({
    path: "server/package.json",
    name: "package.json",
    category: "backend",
    language: "json",
    content: JSON.stringify({
      name: `${slugify(domainConfig.title)}-server`,
      version: "1.0.0",
      description: `Backend API for ${domainConfig.title}`,
      type: "module",
      main: "src/server.js",
      scripts: {
        start: "node src/server.js",
        dev: "nodemon src/server.js"
      },
      dependencies: {
        express: "^4.19.2",
        cors: "^2.8.5",
        dotenv: "^16.4.5",
        mongoose: "^8.3.1",
        jsonwebtoken: "^9.0.2",
        bcryptjs: "^2.4.3"
      },
      devDependencies: {
        nodemon: "^3.1.0"
      }
    }, null, 2)
  });

  // 2. Build realistic seed data + dynamic theme palette
  const domainEntities = entities.filter(e => e.name.toLowerCase() !== 'user');
  const effectiveEntities = domainEntities.length > 0 ? domainEntities : entities;
  const seedDataMap = buildSampleRecords(effectiveEntities, domainConfig, cleanPrompt);
  const palette = resolveThemePalette(domainConfig.title + ' ' + domainConfig.domain + ' ' + cleanPrompt);

  // 2. Server DB config (True Dual-Mode: Real MongoDB + Instant Pre-Seeded In-Memory Store Fallback)
  files.push({
    path: "server/src/config/db.js",
    name: "db.js",
    category: "backend",
    language: "javascript",
    content: `import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

let dbConnected = false;

export const isDBConnected = () => dbConnected && mongoose.connection.readyState === 1;

const defaultPasswordHash = bcrypt.hashSync('password123', 10);

export const memoryStore = {
  users: [
    {
      _id: 'usr-admin-001',
      name: 'Alex Johnson (Admin)',
      email: 'admin@app.com',
      password: defaultPasswordHash,
      role: 'admin',
      createdAt: new Date().toISOString()
    },
    {
      _id: 'usr-demo-002',
      name: 'Maya Patel',
      email: 'user@app.com',
      password: defaultPasswordHash,
      role: 'user',
      createdAt: new Date().toISOString()
    }
  ],
  collections: ${JSON.stringify(seedDataMap, null, 2)}
};

export const generateMemId = (prefix = 'rec') =>
  \`\${prefix}-\${Date.now().toString(36)}-\${Math.random().toString(36).slice(2, 6)}\`;

export const connectDB = async (onConnectedSeed) => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/${slugify(domainConfig.title)}_db', {
      serverSelectionTimeoutMS: 2000
    });
    dbConnected = true;
    console.log(\`[DB] Connected to MongoDB: \${conn.connection.host}\`);
    if (typeof onConnectedSeed === 'function') {
      await onConnectedSeed();
    }
  } catch (err) {
    dbConnected = false;
    console.warn('[DB] MongoDB not detected locally. Running in resilient pre-seeded in-memory mode.');
  }
};`
  });

  // 3. User model
  files.push({
    path: "server/src/models/User.js",
    name: "User.js",
    category: "backend",
    language: "javascript",
    content: `import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

export default mongoose.models.User || mongoose.model('User', userSchema);`
  });

  // 4. Entity Models (skip overwriting User.js)
  effectiveEntities.forEach(e => {
    let schemaFields = '';
    e.fields.forEach(f => {
      let t = f.type === 'Number' ? 'Number' : f.type === 'Date' ? 'Date' : f.type === 'Boolean' ? 'Boolean' : 'String';
      let req = f.required ? ', required: true' : '';
      let def = formatSchemaDefault(f.defaultVal, t);
      schemaFields += `  ${f.name}: { type: ${t}${req}${def} },\n`;
    });

    files.push({
      path: `server/src/models/${e.name}.js`,
      name: `${e.name}.js`,
      category: "backend",
      language: "javascript",
      content: `import mongoose from 'mongoose';

const ${e.name.toLowerCase()}Schema = new mongoose.Schema({
${schemaFields}  createdBy: { type: String }
}, { timestamps: true });

export default mongoose.models.${e.name} || mongoose.model('${e.name}', ${e.name.toLowerCase()}Schema);`
    });
  });

  // 5. Auth Middleware (Supports both MongoDB & In-Memory store seamlessly)
  files.push({
    path: "server/src/middleware/authMiddleware.js",
    name: "authMiddleware.js",
    category: "backend",
    language: "javascript",
    content: `import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { isDBConnected, memoryStore } from '../config/db.js';

export const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, please sign in first' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'codemind-super-secret-key-2026');
    if (isDBConnected()) {
      req.user = await User.findById(decoded.id).select('-password');
    }
    if (!req.user) {
      const memUser = memoryStore.users.find(u => u._id === decoded.id);
      if (memUser) {
        const { password, ...safeUser } = memUser;
        req.user = safeUser;
      }
    }
    if (!req.user) {
      return res.status(401).json({ message: 'Session invalid, please sign in again' });
    }
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token verification failed' });
  }
};

export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Administrative access required' });
  }
};`
  });

  // 6. Error Middleware
  files.push({
    path: "server/src/middleware/errorMiddleware.js",
    name: "errorMiddleware.js",
    category: "backend",
    language: "javascript",
    content: `export const notFound = (req, res, next) => {
  const error = new Error(\`Not Found - \${req.originalUrl}\`);
  res.status(404);
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
};`
  });

  // 7. Auth Controller (Dual-Mode MongoDB + In-Memory)
  files.push({
    path: "server/src/controllers/authController.js",
    name: "authController.js",
    category: "backend",
    language: "javascript",
    content: `import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { isDBConnected, memoryStore, generateMemId } from '../config/db.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'codemind-super-secret-key-2026', { expiresIn: '30d' });
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    const cleanEmail = email.toLowerCase().trim();

    if (isDBConnected()) {
      const userExists = await User.findOne({ email: cleanEmail });
      if (userExists) return res.status(400).json({ message: 'User already exists' });
      const user = await User.create({ name, email: cleanEmail, password, role: role || 'user' });
      return res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    }

    if (memoryStore.users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return res.status(400).json({ message: 'User already exists' });
    }
    const newUser = {
      _id: generateMemId('usr'),
      name,
      email: cleanEmail,
      password: await bcrypt.hash(password, 10),
      role: role || 'user',
      createdAt: new Date().toISOString()
    };
    memoryStore.users.push(newUser);
    return res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      token: generateToken(newUser._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Registration failed' });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = (email || '').toLowerCase().trim();

    if (isDBConnected()) {
      const user = await User.findOne({ email: cleanEmail });
      if (user && (await user.matchPassword(password))) {
        return res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          token: generateToken(user._id)
        });
      }
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const memUser = memoryStore.users.find(u => u.email.toLowerCase() === cleanEmail);
    if (memUser && (await bcrypt.compare(password, memUser.password))) {
      return res.json({
        _id: memUser._id,
        name: memUser.name,
        email: memUser.email,
        role: memUser.role,
        token: generateToken(memUser._id)
      });
    }
    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Login failed' });
  }
};`
  });

  // 8. Auth Routes
  files.push({
    path: "server/src/routes/authRoutes.js",
    name: "authRoutes.js",
    category: "backend",
    language: "javascript",
    content: `import express from 'express';
import { registerUser, loginUser } from '../controllers/authController.js';

const router = express.Router();
router.post('/register', registerUser);
router.post('/login', loginUser);
export default router;`
  });

  // 9. Resilient Dual-Mode Controllers & Routes for Each Entity
  effectiveEntities.forEach(e => {
    const p = e.name.toLowerCase();
    const colKey = `${p}s`;
    const modelVar = e.name;
    const stringFields = e.fields.filter(f => f.type === 'String' || !f.type).map(f => f.name);
    const searchFields = stringFields.length > 0 ? stringFields : [e.fields[0]?.name || 'title'];
    const numFields = e.fields.filter(f => f.type === 'Number').map(f => f.name);
    const dateFields = e.fields.filter(f => f.type === 'Date').map(f => f.name);

    files.push({
      path: `server/src/controllers/${p}Controller.js`,
      name: `${p}Controller.js`,
      category: "backend",
      language: "javascript",
      content: `import ${modelVar} from '../models/${modelVar}.js';
import { isDBConnected, memoryStore, generateMemId } from '../config/db.js';

const NUM_FIELDS = ${JSON.stringify(numFields)};
const DATE_FIELDS = ${JSON.stringify(dateFields)};
const SEARCH_FIELDS = ${JSON.stringify(searchFields)};

function sanitizePayload(body = {}) {
  const clean = { ...body };
  for (const nf of NUM_FIELDS) {
    if (clean[nf] === '' || clean[nf] === undefined || clean[nf] === null) {
      delete clean[nf];
    } else {
      clean[nf] = Number(clean[nf]);
    }
  }
  for (const df of DATE_FIELDS) {
    if (clean[df] === '' || clean[df] === undefined || clean[df] === null) {
      delete clean[df];
    }
  }
  return clean;
}

export const get${modelVar}s = async (req, res) => {
  try {
    const q = (req.query.search || '').trim();
    if (isDBConnected()) {
      const filter = q ? { $or: SEARCH_FIELDS.map(f => ({ [f]: { $regex: q, $options: 'i' } })) } : {};
      const list = await ${modelVar}.find(filter).sort({ createdAt: -1 });
      return res.json(list);
    }
    const list = memoryStore.collections['${colKey}'] || [];
    const filtered = q
      ? list.filter(item => SEARCH_FIELDS.some(f => String(item[f] || '').toLowerCase().includes(q.toLowerCase())))
      : list;
    res.json(filtered);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const get${modelVar}ById = async (req, res) => {
  try {
    if (isDBConnected()) {
      const item = await ${modelVar}.findById(req.params.id);
      if (!item) return res.status(404).json({ message: '${modelVar} not found' });
      return res.json(item);
    }
    const item = (memoryStore.collections['${colKey}'] || []).find(i => i._id === req.params.id);
    if (!item) return res.status(404).json({ message: '${modelVar} not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const create${modelVar} = async (req, res) => {
  try {
    const payload = sanitizePayload(req.body);
    if (isDBConnected()) {
      const newItem = await ${modelVar}.create({ ...payload, createdBy: req.user?._id?.toString() });
      return res.status(201).json(newItem);
    }
    const newItem = {
      _id: generateMemId('${p.slice(0, 3)}'),
      ...payload,
      createdBy: req.user?._id || 'demo',
      createdAt: new Date().toISOString()
    };
    memoryStore.collections['${colKey}'] = [newItem, ...(memoryStore.collections['${colKey}'] || [])];
    res.status(201).json(newItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const update${modelVar} = async (req, res) => {
  try {
    const payload = sanitizePayload(req.body);
    if (isDBConnected()) {
      const updated = await ${modelVar}.findByIdAndUpdate(req.params.id, payload, { new: true });
      if (!updated) return res.status(404).json({ message: '${modelVar} not found' });
      return res.json(updated);
    }
    const list = memoryStore.collections['${colKey}'] || [];
    const idx = list.findIndex(i => i._id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: '${modelVar} not found' });
    list[idx] = { ...list[idx], ...payload, updatedAt: new Date().toISOString() };
    res.json(list[idx]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const delete${modelVar} = async (req, res) => {
  try {
    if (isDBConnected()) {
      const deleted = await ${modelVar}.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ message: '${modelVar} not found' });
      return res.json({ message: '${modelVar} removed successfully' });
    }
    const list = memoryStore.collections['${colKey}'] || [];
    const nextList = list.filter(i => i._id !== req.params.id);
    if (nextList.length === list.length) return res.status(404).json({ message: '${modelVar} not found' });
    memoryStore.collections['${colKey}'] = nextList;
    res.json({ message: '${modelVar} removed successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};`
    });

    files.push({
      path: `server/src/routes/${p}Routes.js`,
      name: `${p}Routes.js`,
      category: "backend",
      language: "javascript",
      content: `import express from 'express';
import {
  get${modelVar}s,
  get${modelVar}ById,
  create${modelVar},
  update${modelVar},
  delete${modelVar}
} from '../controllers/${p}Controller.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(get${modelVar}s)
  .post(protect, create${modelVar});

router.route('/:id')
  .get(get${modelVar}ById)
  .put(protect, update${modelVar})
  .delete(protect, delete${modelVar});

export default router;`
    });
  });

  // 10. Server Entry point (server.js) with auto-seeding when MongoDB is connected
  let routeImports = `import authRoutes from './routes/authRoutes.js';\nimport User from './models/User.js';\n`;
  let routeMounts = `app.use('/api/auth', authRoutes);\n`;
  let seedCalls = `  if ((await User.countDocuments()) === 0) {\n    for (const u of memoryStore.users) {\n      await User.create({ name: u.name, email: u.email, password: 'password123', role: u.role });\n    }\n  }\n`;

  effectiveEntities.forEach(e => {
    const p = e.name.toLowerCase();
    routeImports += `import ${p}Routes from './routes/${p}Routes.js';\nimport ${e.name} from './models/${e.name}.js';\n`;
    routeMounts += `app.use('/api/${p}s', ${p}Routes);\n`;
    seedCalls += `  if ((await ${e.name}.countDocuments()) === 0 && memoryStore.collections['${p}s']?.length) {\n    await ${e.name}.insertMany(memoryStore.collections['${p}s'].map(({ _id, ...rest }) => rest));\n  }\n`;
  });

  files.push({
    path: "server/src/server.js",
    name: "server.js",
    category: "backend",
    language: "javascript",
    content: `import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, memoryStore } from './config/db.js';
${routeImports}import { notFound, errorHandler } from './middleware/errorMiddleware.js';

dotenv.config();

async function seedDatabaseIfEmpty() {
  try {
${seedCalls}  } catch (err) {
    console.warn('[Seed Warning]', err.message);
  }
}

connectDB(seedDatabaseIfEmpty);

const app = express();
app.use(cors());
app.use(express.json());

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    app: '${domainConfig.title}',
    timestamp: new Date().toISOString()
  });
});

// Domain Routes
${routeMounts}
// Error Handlers
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(\`[Server] \${process.env.APP_NAME || '${domainConfig.title}'} running on port \${PORT}\`);
});`
  });

  // 11. Client package.json
  files.push({
    path: "client/package.json",
    name: "package.json",
    category: "frontend",
    language: "json",
    content: JSON.stringify({
      name: `${slugify(domainConfig.title)}-client`,
      version: "1.0.0",
      private: true,
      type: "module",
      scripts: {
        dev: "vite",
        build: "vite build",
        preview: "vite preview"
      },
      dependencies: {
        react: "^18.3.1",
        "react-dom": "^18.3.1",
        "lucide-react": "^0.378.0"
      },
      devDependencies: {
        "@vitejs/plugin-react": "^4.2.1",
        vite: "^5.2.0",
        tailwindcss: "^3.4.3",
        postcss: "^8.4.38",
        autoprefixer: "^10.4.19"
      }
    }, null, 2)
  });

  // 12. Client API Helper (With real HTTP error checking + Update CRUD + Auth)
  let entityApiMethods = '';
  effectiveEntities.forEach(e => {
    const p = e.name.toLowerCase();
    entityApiMethods += `
  // ${e.name} API
  async get${e.name}s(search = '') {
    return request(\`\${API_BASE}/${p}s?search=\${encodeURIComponent(search)}\`);
  },
  async create${e.name}(data) {
    return request(\`\${API_BASE}/${p}s\`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  async update${e.name}(id, data) {
    return request(\`\${API_BASE}/${p}s/\${id}\`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  async delete${e.name}(id) {
    return request(\`\${API_BASE}/${p}s/\${id}\`, {
      method: 'DELETE'
    });
  },`;
  });

  files.push({
    path: "client/src/services/api.js",
    name: "api.js",
    category: "frontend",
    language: "javascript",
    content: `const API_BASE = '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: \`Bearer \${token}\` } : {})
  };
};

async function request(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options.headers || {})
    }
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }
  if (!res.ok) {
    if (res.status === 500 && !text) {
      throw new Error('Backend server is unreachable on port 5001. Please start the backend terminal.');
    }
    throw new Error(data?.message || \`Request failed (HTTP \${res.status})\`);
  }
  return data;
}

export const api = {
  // Auth
  async login(email, password) {
    return request(\`\${API_BASE}/auth/login\`, {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  },
  async register(name, email, password) {
    return request(\`\${API_BASE}/auth/register\`, {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
  },${entityApiMethods}
};`
  });

  // 12B. Client Auth Modal Component
  files.push({
    path: "client/src/components/AuthModal.jsx",
    name: "AuthModal.jsx",
    category: "frontend",
    language: "javascript",
    content: `import React, { useState } from 'react';
import { X, Lock, Mail, User, Sparkles } from 'lucide-react';
import { api } from '../services/api';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = mode === 'register'
        ? await api.register(name, email, password)
        : await api.login(email, password);
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res));
      onAuthSuccess(res);
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const quickDemo = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.login('admin@app.com', 'password123');
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res));
      onAuthSuccess(res);
      onClose();
    } catch (err) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-white">
            {mode === 'login' ? 'Sign In to Workspace' : 'Create Account'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={\`flex-1 py-2 rounded-lg text-xs font-bold transition \${mode === 'login' ? '${palette.btnPrimary}' : 'text-slate-400 hover:text-white'}\`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={\`flex-1 py-2 rounded-lg text-xs font-bold transition \${mode === 'register' ? '${palette.btnPrimary}' : 'text-slate-400 hover:text-white'}\`}
          >
            Register
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          {mode === 'register' && (
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl text-xs font-bold ${palette.btnPrimary} transition"
          >
            {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={quickDemo}
            disabled={loading}
            className="w-full py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center space-x-1.5 transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Quick Demo Admin Login (admin@app.com)</span>
          </button>
        </div>
      </div>
    </div>
  );
}`
  });

  // 12C. Rich Domain Overview / Home Dashboard Page
  const overviewFetches = effectiveEntities
    .map(e => `api.get${e.name}s().catch(() => [])`)
    .join(', ');
  const overviewKeys = effectiveEntities.map(e => `'${e.name}'`).join(', ');
  const firstEnt = effectiveEntities[0];
  const firstPrimary = firstEnt?.fields?.[0]?.name || 'title';
  const firstSecond = firstEnt?.fields?.[1]?.name || '';
  const firstThird = firstEnt?.fields?.[2]?.name || '';

  const secondEnt = effectiveEntities[1] || firstEnt;
  const overviewListClass = palette.layoutStyle === 'sidebar'
    ? 'lg:grid-cols-12'
    : palette.layoutStyle === 'showcase'
      ? 'lg:grid-cols-3'
      : 'lg:grid-cols-12';

  const quickFieldsState = firstEnt.fields.map(f => `${f.name}: ''`).join(', ');

  let overviewBodyJsx = '';
  if (palette.layoutStyle === 'sidebar') {
    overviewBodyJsx = `
      {/* Executive Header Strip */}
      <div className="rounded-2xl p-5 sm:p-6 bg-gradient-to-r ${palette.heroBg} text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="text-[11px] font-bold uppercase tracking-wider text-white/80">${palette.tagline}</div>
          <h1 className="text-xl sm:text-2xl font-black">{${JSON.stringify(domainConfig.title)}}</h1>
          <p className="text-xs text-white/85">{${JSON.stringify(domainConfig.overview)}}</p>
        </div>
        <button
          onClick={() => onNavigateTab('${firstEnt.name}')}
          className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold flex items-center space-x-2 shadow shrink-0 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Manage ${firstEnt.name}s</span>
        </button>
      </div>

      {/* 12-Col Executive Split: Ledger Table (8) + Module Directory Panel (4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 ${palette.cardBg} rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b ${palette.divider} flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold ${palette.textMain}">Recent ${firstEnt.name} Records</h2>
              <p className="text-[11px] ${palette.textMuted}">Live structured overview from your database</p>
            </div>
            <button onClick={() => onNavigateTab('${firstEnt.name}')} className="text-xs font-bold ${palette.iconText} hover:underline flex items-center space-x-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b ${palette.divider} text-[10px] uppercase tracking-wider ${palette.textMuted}">
                <tr>
                  <th className="py-3 px-4">${formatFieldLabel(firstPrimary)}</th>
                  ${firstSecond ? `<th className="py-3 px-4">${formatFieldLabel(firstSecond)}</th>` : ''}
                  ${firstThird ? `<th className="py-3 px-4">${formatFieldLabel(firstThird)}</th>` : ''}
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y ${palette.divider}">
                {featured.map((item) => (
                  <tr key={item._id} onClick={() => onNavigateTab('${firstEnt.name}')} className="cursor-pointer hover:bg-slate-500/5 transition">
                    <td className="py-3 px-4 font-bold ${palette.textMain}">{item.${firstPrimary} || 'Untitled'}</td>
                    ${firstSecond ? `<td className="py-3 px-4 ${palette.textMuted}">{String(item.${firstSecond} ?? '—')}</td>` : ''}
                    ${firstThird ? `<td className="py-3 px-4 ${palette.textMuted}">{String(item.${firstThird} ?? '—')}</td>` : ''}
                    <td className="py-3 px-4 text-right"><span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600">Active</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-3">
          <div className="${palette.cardBg} rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-extrabold ${palette.textMain}">Active Modules</h3>
            <div className="space-y-2.5">
              {ENTITY_LIST.map((ent) => (
                <button
                  key={ent.name}
                  onClick={() => onNavigateTab(ent.name)}
                  className="w-full p-3.5 rounded-xl border ${palette.divider} hover:${palette.borderAccent} flex items-center justify-between text-left transition"
                >
                  <div>
                    <div className="text-xs font-bold ${palette.textMain}">{ent.name}s</div>
                    <div className="text-[11px] ${palette.textMuted} line-clamp-1">{ent.description}</div>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <div className="text-lg font-black ${palette.iconText}">{loading ? '..' : (counts[ent.name] ?? 0)}</div>
                    <div className="text-[10px] ${palette.textMuted}">records</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>`;
  } else if (palette.layoutStyle === 'showcase') {
    overviewBodyJsx = `
      {/* Showcase Hero */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-br ${palette.heroBg} border ${palette.borderAccent} shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-black/30 text-white border border-white/15">
              <Sparkles className="w-3.5 h-3.5" />
              <span>${palette.tagline}</span>
            </span>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">{${JSON.stringify(domainConfig.title)}}</h1>
            <p className="text-xs sm:text-sm text-white/85">{${JSON.stringify(domainConfig.overview)}}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {ENTITY_LIST.slice(0, 3).map((ent) => (
              <button key={ent.name} onClick={() => onNavigateTab(ent.name)} className="px-4 py-3 rounded-2xl bg-black/35 border border-white/15 text-left hover:bg-black/50 transition">
                <div className="text-[10px] text-white/70 uppercase">{ent.name}s</div>
                <div className="text-xl font-black text-white">{loading ? '..' : (counts[ent.name] ?? 0)}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2+1 Split: Visual Showcase Cards (Left) + Sticky Interactive Quick Spotlight (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {featured.map((item, idx) => (
            <div
              key={item._id}
              onClick={() => setSelectedItem(item)}
              className={\`cursor-pointer overflow-hidden rounded-2xl ${palette.cardBg} transition flex flex-col justify-between \${selectedItem?._id === item._id ? 'ring-2 ring-offset-1 ring-rose-500' : ''}\`}
            >
              <div className="h-28 bg-gradient-to-r ${palette.heroBg} p-4 flex items-end justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-black/50 text-white border border-white/15">#{idx + 1} Spotlight</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white">Available</span>
              </div>
              <div className="p-4 space-y-2.5">
                <h3 className="text-sm font-extrabold ${palette.textMain} line-clamp-1">{item.${firstPrimary} || 'Featured'}</h3>
                <div className="text-xs ${palette.textMuted} space-y-1">
                  ${firstSecond ? `<div>${formatFieldLabel(firstSecond)}: <span className="${palette.textMain} font-semibold">{String(item.${firstSecond} ?? '—')}</span></div>` : ''}
                  ${firstThird ? `<div>${formatFieldLabel(firstThird)}: <span className="${palette.textMain} font-semibold">{String(item.${firstThird} ?? '—')}</span></div>` : ''}
                </div>
                <div className="pt-2 border-t ${palette.divider} flex items-center justify-between">
                  <button type="button" onClick={(ev) => { ev.stopPropagation(); setSelectedItem(item); }} className="text-xs font-bold ${palette.iconText}">Inspect Spotlight →</button>
                  <button type="button" onClick={(ev) => { ev.stopPropagation(); onNavigateTab('${secondEnt.name}'); }} className="px-3 py-1 rounded-lg ${palette.btnPrimary} text-[11px] font-bold">Open ${secondEnt.name}s</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Sticky Spotlight Inspector */}
        <div className="${palette.cardBg} rounded-2xl p-5 space-y-4 h-fit lg:sticky lg:top-24">
          <div className="flex items-center justify-between pb-3 border-b ${palette.divider}">
            <h3 className="text-sm font-extrabold ${palette.textMain}">Selected ${firstEnt.name}</h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-500">Live</span>
          </div>
          {selectedItem ? (
            <div className="space-y-3 text-xs">
              <div className="text-base font-black ${palette.textMain}">{selectedItem.${firstPrimary}}</div>
              ${firstEnt.fields.slice(1).map(f => `<div className="flex justify-between py-1.5 border-b ${palette.divider}"><span className="${palette.textMuted}">${formatFieldLabel(f.name)}</span><span className="font-semibold ${palette.textMain}">{String(selectedItem.${f.name} ?? '—')}</span></div>`).join('\n              ')}
              <div className="pt-2 flex flex-col gap-2">
                <button onClick={() => onNavigateTab('${secondEnt.name}')} className="w-full py-2.5 rounded-xl ${palette.btnPrimary} text-xs font-extrabold transition">
                  Proceed to ${secondEnt.name}s →
                </button>
                <button onClick={() => onNavigateTab('${firstEnt.name}')} className="w-full py-2 rounded-xl border ${palette.divider} text-xs font-bold ${palette.textMuted} hover:${palette.textMain} transition">
                  Manage All ${firstEnt.name}s
                </button>
              </div>
            </div>
          ) : (
            <div className="text-xs ${palette.textMuted}">Select any featured item on the left to inspect details.</div>
          )}
        </div>
      </div>`;
  } else if (palette.layoutStyle === 'workspace') {
    overviewBodyJsx = `
      {/* Athletic Top Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b ${palette.divider}">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest ${palette.iconText}">${palette.tagline}</span>
          <h1 className="text-2xl sm:text-3xl font-black ${palette.textMain} mt-0.5">{${JSON.stringify(domainConfig.title)}}</h1>
        </div>
        <button onClick={() => onNavigateTab('${firstEnt.name}')} className="px-5 py-2.5 rounded-xl ${palette.btnPrimary} text-xs font-extrabold flex items-center space-x-2 self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          <span>Open ${firstEnt.name}s</span>
        </button>
      </div>

      {/* Flush 4-Metric Horizontal KPI Band */}
      <div className="${palette.cardBg} rounded-2xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x ${palette.divider}">
        {ENTITY_LIST.map((ent) => (
          <div key={ent.name} onClick={() => onNavigateTab(ent.name)} className="cursor-pointer p-5 hover:bg-white/5 transition">
            <div className="text-xs font-semibold ${palette.textMuted}">{ent.name}s</div>
            <div className="text-3xl font-black ${palette.iconText} mt-1">{loading ? '..' : (counts[ent.name] ?? 0)}</div>
            <div className="text-[11px] ${palette.textMuted} mt-1 truncate">{ent.description}</div>
          </div>
        ))}
        <div className="p-5">
          <div className="text-xs font-semibold ${palette.textMuted}">System Status</div>
          <div className="text-xl font-black text-emerald-400 mt-1.5">● Operational</div>
          <div className="text-[11px] ${palette.textMuted} mt-1">Real-time sync active</div>
        </div>
      </div>

      {/* Compact Initials Roster Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="${palette.cardBg} rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b ${palette.divider} flex items-center justify-between">
            <h2 className="text-sm font-extrabold ${palette.textMain}">Active ${firstEnt.name} Roster</h2>
            <button onClick={() => onNavigateTab('${firstEnt.name}')} className="text-xs font-bold ${palette.iconText}">Manage All →</button>
          </div>
          <div className="divide-y ${palette.divider}">
            {featured.map((item) => (
              <div key={item._id} onClick={() => onNavigateTab('${firstEnt.name}')} className="cursor-pointer px-5 py-3.5 flex items-center justify-between hover:bg-white/5 transition">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr ${palette.heroBg} flex items-center justify-center text-white font-black text-xs shrink-0">
                    {String(item.${firstPrimary} || 'A').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-xs font-bold ${palette.textMain}">{item.${firstPrimary} || 'Entry'}</div>
                    <div className="text-[11px] ${palette.textMuted}">${firstSecond ? `{String(item.${firstSecond} ?? '')}` : 'Active'}</div>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400">Active</span>
              </div>
            ))}
          </div>
        </div>

        <div className="${palette.cardBg} rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-extrabold ${palette.textMain}">Quick Jump Modules</h2>
          <div className="space-y-2.5">
            {ENTITY_LIST.map((ent) => (
              <button key={ent.name} onClick={() => onNavigateTab(ent.name)} className="w-full p-4 rounded-xl border ${palette.divider} hover:${palette.borderAccent} flex items-center justify-between transition text-left">
                <div>
                  <div className="text-xs font-extrabold ${palette.textMain}">{ent.name} Console</div>
                  <div className="text-[11px] ${palette.textMuted} mt-0.5">{ent.description}</div>
                </div>
                <ArrowRight className="w-4 h-4 ${palette.iconText}" />
              </button>
            ))}
          </div>
        </div>
      </div>`;
  } else {
    overviewBodyJsx = `
      {/* Asymmetric Split Dashboard (7 + 5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl p-6 bg-gradient-to-br ${palette.heroBg} text-white shadow-xl">
            <span className="text-[10px] font-bold uppercase tracking-widest bg-black/25 px-2.5 py-1 rounded-full">${palette.tagline}</span>
            <h1 className="text-2xl sm:text-3xl font-black mt-3">{${JSON.stringify(domainConfig.title)}}</h1>
            <p className="text-xs text-white/80 mt-1.5 leading-relaxed">{${JSON.stringify(domainConfig.overview)}}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {ENTITY_LIST.map((ent) => (
              <div key={ent.name} onClick={() => onNavigateTab(ent.name)} className="cursor-pointer p-4 rounded-2xl ${palette.cardBg} hover:${palette.borderAccent} transition">
                <div className="text-[11px] font-semibold ${palette.textMuted}">{ent.name}s</div>
                <div className="text-2xl font-black ${palette.textMain} mt-1">{loading ? '..' : (counts[ent.name] ?? 0)}</div>
              </div>
            ))}
          </div>

          <div className="${palette.cardBg} rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b ${palette.divider} flex items-center justify-between">
              <h2 className="text-sm font-extrabold ${palette.textMain}">Recent ${firstEnt.name} Feed</h2>
              <button onClick={() => onNavigateTab('${firstEnt.name}')} className="text-xs font-bold ${palette.iconText}">Open Directory →</button>
            </div>
            <div className="divide-y ${palette.divider}">
              {featured.map((item) => (
                <div key={item._id} onClick={() => onNavigateTab('${firstEnt.name}')} className="cursor-pointer px-5 py-3 flex items-center justify-between hover:bg-white/5 text-xs">
                  <span className="font-bold ${palette.textMain}">{item.${firstPrimary} || 'Item'}</span>
                  <span className="${palette.textMuted}">${firstSecond ? `{String(item.${firstSecond} ?? '')}` : 'Active'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Inline Quick-Create Panel */}
        <div className="lg:col-span-5">
          <form onSubmit={handleQuickCreate} className="${palette.cardBg} rounded-3xl p-6 space-y-4">
            <div className="pb-3 border-b ${palette.divider}">
              <h2 className="text-base font-extrabold ${palette.textMain}">Quick Add ${firstEnt.name}</h2>
              <p className="text-xs ${palette.textMuted} mt-0.5">Save a new record directly to your database</p>
            </div>
            <div className="space-y-3">
              ${firstEnt.fields.map(f => `<div>
                <label className="text-[11px] font-bold ${palette.textMuted} block mb-1">${formatFieldLabel(f.name)}${f.required ? ' *' : ''}</label>
                <input
                  type="${f.type === 'Number' ? 'number' : f.type === 'Date' ? 'date' : 'text'}"
                  required={${f.required ? 'true' : 'false'}}
                  placeholder="Enter ${formatFieldLabel(f.name).toLowerCase()}..."
                  value={quickForm.${f.name}}
                  onChange={(ev) => setQuickForm({ ...quickForm, ${f.name}: ev.target.value })}
                  className="w-full ${palette.inputBg} rounded-xl px-3.5 py-2.5 text-xs ${palette.textMain} focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>`).join('\n              ')}
            </div>
            {quickMsg && <div className="text-xs font-semibold text-emerald-400">{quickMsg}</div>}
            <button type="submit" disabled={savingQuick} className="w-full py-2.5 rounded-xl ${palette.btnPrimary} text-xs font-extrabold transition">
              {savingQuick ? 'Saving...' : 'Create ${firstEnt.name}'}
            </button>
          </form>
        </div>
      </div>`;
  }

  files.push({
    path: "client/src/pages/OverviewPage.jsx",
    name: "OverviewPage.jsx",
    category: "frontend",
    language: "javascript",
    content: `import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight, Plus, Layers, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

const ENTITY_LIST = ${JSON.stringify(effectiveEntities.map(e => ({ name: e.name, description: e.description })))};

export default function OverviewPage({ onNavigateTab }) {
  const [counts, setCounts] = useState({});
  const [featured, setFeatured] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quickForm, setQuickForm] = useState({ ${quickFieldsState} });
  const [savingQuick, setSavingQuick] = useState(false);
  const [quickMsg, setQuickMsg] = useState('');

  const refreshOverview = () => {
    Promise.all([${overviewFetches}])
      .then((results) => {
        const keys = [${overviewKeys}];
        const map = {};
        keys.forEach((k, idx) => {
          map[k] = Array.isArray(results[idx]) ? results[idx].length : 0;
        });
        setCounts(map);
        const list = Array.isArray(results[0]) ? results[0].slice(0, 6) : [];
        setFeatured(list);
        if (list.length > 0 && !selectedItem) setSelectedItem(list[0]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    refreshOverview();
  }, []);

  const handleQuickCreate = async (ev) => {
    ev.preventDefault();
    setSavingQuick(true);
    setQuickMsg('');
    try {
      await api.create${firstEnt.name}(quickForm);
      setQuickForm({ ${quickFieldsState} });
      setQuickMsg('✓ Added to ${firstEnt.name}s!');
      refreshOverview();
    } catch (err) {
      setQuickMsg(err.message || 'Save failed');
    } finally {
      setSavingQuick(false);
    }
  };

  return (
    <div className="space-y-6">
      ${overviewBodyJsx}
    </div>
  );
}`
  });

  // 13. Client Pages for Each Entity (Layout-Adaptive: Table vs Banner Cards vs Action List vs Master-Detail Split)
  effectiveEntities.forEach(e => {
    const primaryField = e.fields[0]?.name || 'name';
    const emptyStateObj = e.fields.map(f => `${f.name}: ''`).join(', ');

    let entityListViewJsx = '';
    if (palette.layoutStyle === 'sidebar') {
      entityListViewJsx = `
      {/* Structured Clinical / Academic Data Table */}
      <div className="${palette.cardBg} rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b ${palette.divider} text-[10px] uppercase tracking-wider ${palette.textMuted}">
              <tr>
                ${e.fields.slice(0, 5).map(f => `<th className="py-3.5 px-4">${formatFieldLabel(f.name)}</th>`).join('\n                ')}
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y ${palette.divider}">
              {fetching && items.length === 0 ? (
                <tr><td colSpan="${Math.min(e.fields.length, 5) + 1}" className="py-10 text-center ${palette.textMuted}">Loading ${e.name.toLowerCase()} records...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan="${Math.min(e.fields.length, 5) + 1}" className="py-10 text-center ${palette.textMuted}">No ${e.name.toLowerCase()} records found. Click "Add ${e.name}" above!</td></tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-500/5 transition">
                    ${e.fields.slice(0, 5).map((f, idx) => idx === 0
        ? `<td className="py-3.5 px-4 font-bold ${palette.textMain}">{formatField(item.${f.name}, '${f.type || 'String'}')}</td>`
        : `<td className="py-3.5 px-4 ${palette.textMuted}">{formatField(item.${f.name}, '${f.type || 'String'}')}</td>`
      ).join('\n                    ')}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                      <button onClick={() => openEditModal(item)} className="px-2.5 py-1 rounded-lg border ${palette.divider} ${palette.textMuted} hover:${palette.iconText} text-[11px] font-semibold">Edit</button>
                      <button onClick={() => handleDelete(item._id)} className="px-2.5 py-1 rounded-lg border ${palette.divider} text-red-500 hover:bg-red-500/10 text-[11px] font-semibold">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>`;
    } else if (palette.layoutStyle === 'workspace') {
      entityListViewJsx = `
      {/* Sleek Horizontal Action List Rows */}
      <div className="${palette.cardBg} rounded-2xl divide-y ${palette.divider} overflow-hidden">
        {fetching && items.length === 0 ? (
          <div className="py-12 text-center ${palette.textMuted} text-xs">Loading ${e.name.toLowerCase()} records...</div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center ${palette.textMuted} text-xs">No ${e.name.toLowerCase()} records match your search. Click "Add ${e.name}" to create one!</div>
        ) : (
          items.map((item) => (
            <div key={item._id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/5 transition">
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr ${palette.heroBg} flex items-center justify-center text-white font-black text-xs shrink-0">
                  {String(item.${primaryField} || '${e.name[0]}').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold ${palette.textMain}">{item.${primaryField} || 'Untitled'}</h3>
                  <div className="flex flex-wrap gap-2 mt-1 text-[11px] ${palette.textMuted}">
                    ${e.fields.slice(1, 4).map(f => `<span className="px-2 py-0.5 rounded-md border ${palette.divider}">${formatFieldLabel(f.name)}: <strong className="${palette.textMain}">{formatField(item.${f.name}, '${f.type || 'String'}')}</strong></span>`).join('\n                    ')}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                <button onClick={() => openEditModal(item)} className="px-3 py-1.5 rounded-xl border ${palette.divider} text-xs font-bold ${palette.textMuted} hover:${palette.iconText} flex items-center space-x-1 transition">
                  <Edit3 className="w-3.5 h-3.5" /><span>Edit</span>
                </button>
                <button onClick={() => handleDelete(item._id)} className="px-3 py-1.5 rounded-xl border ${palette.divider} text-xs font-bold text-red-400 hover:bg-red-500/10 flex items-center space-x-1 transition">
                  <Trash2 className="w-3.5 h-3.5" /><span>Remove</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>`;
    } else if (palette.layoutStyle === 'split') {
      entityListViewJsx = `
      {/* Master-Detail Two-Pane Split (Left Inline Form + Right Live Feed) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSave} className="lg:col-span-4 ${palette.cardBg} rounded-2xl p-5 space-y-4 lg:sticky lg:top-24">
          <div className="flex items-center justify-between pb-3 border-b ${palette.divider}">
            <h3 className="text-sm font-extrabold ${palette.textMain}">{editingId ? 'Edit ${e.name}' : 'New ${e.name}'}</h3>
            {editingId && (
              <button type="button" onClick={openCreateModal} className="text-[11px] font-bold ${palette.iconText}">Reset</button>
            )}
          </div>
          <div className="space-y-3">
            ${e.fields.map(f => `<div>
              <label className="text-[11px] font-bold ${palette.textMuted} block mb-1">${formatFieldLabel(f.name)}${f.required ? ' *' : ''}</label>
              <input
                type="${f.type === 'Number' ? 'number' : f.type === 'Date' ? 'date' : 'text'}"
                required={${f.required ? 'true' : 'false'}}
                placeholder="Enter ${formatFieldLabel(f.name).toLowerCase()}..."
                value={formData.${f.name}}
                onChange={(ev) => setFormData({ ...formData, ${f.name}: ev.target.value })}
                className="w-full ${palette.inputBg} rounded-xl px-3 py-2 text-xs ${palette.textMain} focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>`).join('\n            ')}
          </div>
          <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl text-xs font-bold ${palette.btnPrimary} transition">
            {loading ? 'Saving...' : editingId ? 'Update ${e.name}' : 'Add ${e.name}'}
          </button>
        </form>

        <div className="lg:col-span-8 space-y-3">
          {fetching && items.length === 0 ? (
            <div className="py-12 text-center ${palette.textMuted} text-xs">Loading ${e.name.toLowerCase()} records...</div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center ${palette.textMuted} text-xs ${palette.cardBg} rounded-2xl">No records found. Use the form on the left to add one!</div>
          ) : (
            items.map((item) => (
              <div key={item._id} className="p-4 ${palette.cardBg} hover:${palette.borderAccent} rounded-2xl flex items-center justify-between gap-4 transition">
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold ${palette.textMain} truncate">{item.${primaryField} || 'Untitled'}</h3>
                  <div className="flex flex-wrap gap-3 mt-1 text-xs ${palette.textMuted}">
                    ${e.fields.slice(1, 4).map(f => `<span>${formatFieldLabel(f.name)}: <strong className="${palette.textMain}">{formatField(item.${f.name}, '${f.type || 'String'}')}</strong></span>`).join('\n                    ')}
                  </div>
                </div>
                <div className="flex items-center space-x-2 shrink-0">
                  <button onClick={() => openEditModal(item)} className="px-2.5 py-1.5 rounded-lg border ${palette.divider} text-xs font-bold ${palette.textMuted} hover:${palette.iconText}">Edit</button>
                  <button onClick={() => handleDelete(item._id)} className="px-2.5 py-1.5 rounded-lg border ${palette.divider} text-xs font-bold text-red-400 hover:bg-red-500/10">Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>`;
    } else {
      entityListViewJsx = `
      {/* Visual Banner Showcase Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {fetching && items.length === 0 ? (
          <div className="col-span-full py-12 text-center ${palette.textMuted} text-xs">Loading ${e.name.toLowerCase()} records...</div>
        ) : items.length === 0 ? (
          <div className="col-span-full py-12 text-center ${palette.textMuted} text-xs ${palette.cardBg} rounded-2xl">
            No ${e.name.toLowerCase()} records match your search. Click "Add ${e.name}" to create one!
          </div>
        ) : (
          items.map((item, idx) => (
            <div key={item._id} className="${palette.cardBg} hover:${palette.borderAccent} rounded-2xl overflow-hidden transition flex flex-col justify-between">
              <div className="h-24 bg-gradient-to-r ${palette.heroBg} p-4 flex items-end justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/45 text-white border border-white/15">#{idx + 1}</span>
                <div className="flex items-center space-x-1.5">
                  <button onClick={() => openEditModal(item)} title="Edit" className="p-1.5 rounded-lg bg-black/40 text-white hover:bg-black/60 transition"><Edit3 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleDelete(item._id)} title="Delete" className="p-1.5 rounded-lg bg-black/40 text-red-300 hover:bg-red-600 hover:text-white transition"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <h3 className="text-base font-extrabold ${palette.textMain} line-clamp-1">{item.${primaryField} || 'Untitled'}</h3>
                <div className="text-xs ${palette.textMuted} space-y-1.5">
                  ${e.fields.slice(1, 5).map(f => `<div className="flex justify-between gap-2"><span className="opacity-75">${formatFieldLabel(f.name)}:</span> <span className="${palette.textMain} font-medium text-right truncate">{formatField(item.${f.name}, '${f.type || 'String'}')}</span></div>`).join('\n                  ')}
                </div>
              </div>
            </div>
          ))
        )}
      </div>`;
    }

    const hideModalOnSplit = palette.layoutStyle === 'split' ? 'false' : 'showModal';
    const openCreateFn = palette.layoutStyle === 'split'
      ? `setEditingId(null); setFormData({ ${emptyStateObj} });`
      : `setEditingId(null); setFormData({ ${emptyStateObj} }); setShowModal(true);`;
    const openEditFn = palette.layoutStyle === 'split'
      ? `setEditingId(item._id); setFormData({ ${e.fields.map(f => f.type === 'Date' ? `${f.name}: item.${f.name} ? String(item.${f.name}).slice(0, 10) : ''` : `${f.name}: item.${f.name} ?? ''`).join(', ')} });`
      : `setEditingId(item._id); setFormData({ ${e.fields.map(f => f.type === 'Date' ? `${f.name}: item.${f.name} ? String(item.${f.name}).slice(0, 10) : ''` : `${f.name}: item.${f.name} ?? ''`).join(', ')} }); setShowModal(true);`;

    files.push({
      path: `client/src/pages/${e.name}Page.jsx`,
      name: `${e.name}Page.jsx`,
      category: "frontend",
      language: "javascript",
      content: `import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Edit3, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { api } from '../services/api';

function formatField(val, type) {
  if (val === undefined || val === null || val === '') return '—';
  if (type === 'Date') {
    const d = new Date(val);
    return isNaN(d.getTime()) ? String(val) : d.toLocaleDateString();
  }
  return String(val);
}

export default function ${e.name}Page({ user, onRequireAuth }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ ${emptyStateObj} });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [toast, setToast] = useState(null);

  const notify = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    loadData();
  }, [search]);

  const loadData = async () => {
    setFetching(true);
    try {
      const data = await api.get${e.name}s(search);
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      notify('error', err.message || 'Failed to load ${e.name}s');
    } finally {
      setFetching(false);
    }
  };

  const openCreateModal = () => {
    ${openCreateFn}
  };

  const openEditModal = (item) => {
    ${openEditFn}
  };

  const handleSave = async (ev) => {
    ev.preventDefault();
    if (!localStorage.getItem('token') && onRequireAuth) {
      onRequireAuth();
      return;
    }
    setLoading(true);
    try {
      if (editingId) {
        await api.update${e.name}(editingId, formData);
        notify('success', '${e.name} updated successfully');
      } else {
        await api.create${e.name}(formData);
        notify('success', '${e.name} created successfully');
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ ${emptyStateObj} });
      loadData();
    } catch (err) {
      notify('error', err.message || 'Failed to save ${e.name}');
      if (err.message?.toLowerCase().includes('authorized') && onRequireAuth) {
        onRequireAuth();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete${e.name}(id);
      notify('success', '${e.name} deleted');
      loadData();
    } catch (err) {
      notify('error', err.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className={\`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl border shadow-2xl flex items-center space-x-2 text-xs font-bold \${
          toast.type === 'error'
            ? 'bg-red-950/95 border-red-500/40 text-red-200'
            : 'bg-emerald-950/95 border-emerald-500/40 text-emerald-200'
        }\`}>
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4 text-red-400" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b ${palette.divider}">
        <div>
          <h2 className="text-2xl font-black ${palette.textMain}">${e.name} Management</h2>
          <p className="text-xs ${palette.textMuted} mt-1">${e.description || 'Manage ' + e.name + ' entries.'}</p>
        </div>
        ${palette.layoutStyle !== 'split' ? `<button
          onClick={openCreateModal}
          className="flex items-center space-x-1.5 px-4 py-2.5 ${palette.btnPrimary} text-xs font-bold rounded-xl shadow-lg transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add ${e.name}</span>
        </button>` : ''}
      </div>

      {/* Search Input */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-md w-full">
          <Search className="w-4 h-4 ${palette.textMuted} absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(ev) => setSearch(ev.target.value)}
            placeholder="Search ${e.name.toLowerCase()}s by ${formatFieldLabel(primaryField).toLowerCase()}..."
            className="w-full ${palette.inputBg} rounded-xl pl-10 pr-4 py-2.5 text-xs ${palette.textMain} focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>
        <span className="text-xs ${palette.textMuted} font-mono">{items.length} record(s)</span>
      </div>

      ${entityListViewJsx}

      {/* Create / Edit Modal */}
      {${hideModalOnSplit} && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSave} className="${palette.modalBg} rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold ${palette.textMain}">
                {editingId ? 'Edit ${e.name}' : 'New ${e.name} Entry'}
              </h3>
              <button type="button" onClick={() => setShowModal(false)} className="${palette.textMuted} hover:${palette.textMain}">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              ${e.fields.map(f => `<div>
                <label className="text-[11px] font-bold ${palette.textMuted} block mb-1 tracking-wide">${formatFieldLabel(f.name)}${f.required ? ' *' : ''}</label>
                <input
                  type="${f.type === 'Number' ? 'number' : f.type === 'Date' ? 'date' : 'text'}"
                  required={${f.required ? 'true' : 'false'}}
                  placeholder="Enter ${formatFieldLabel(f.name).toLowerCase()}..."
                  value={formData.${f.name}}
                  onChange={(ev) => setFormData({ ...formData, ${f.name}: ev.target.value })}
                  className="w-full ${palette.inputBg} rounded-xl px-3.5 py-2.5 text-xs ${palette.textMain} focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>`).join('\n              ')}
            </div>
            <div className="flex items-center justify-end space-x-2 pt-3 border-t ${palette.divider}">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold ${palette.textMuted}"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-xl text-xs font-bold ${palette.btnPrimary} transition"
              >
                {loading ? 'Saving...' : editingId ? 'Save Changes' : 'Save ${e.name}'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}`
    });
  });

  // 14. Client Navbar / Sidebar (Structurally adapts: Sidebar vs Top Bar vs Pill Header)
  const navContent = palette.layoutStyle === 'sidebar'
    ? `import React from 'react';
import { Layers, LogIn, LogOut, LayoutDashboard, ChevronRight } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, entities, user, onOpenAuth, onLogout }) {
  return (
    <>
      {/* Desktop Left Vertical Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:shrink-0 ${palette.navBg} min-h-screen sticky top-0 h-screen justify-between p-4">
        <div className="space-y-6">
          <div onClick={() => setActiveTab('Overview')} className="flex items-center space-x-3 px-2 py-2 cursor-pointer">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr ${palette.heroBg} flex items-center justify-center text-white shadow">
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-black ${palette.textMain} text-sm truncate">{${JSON.stringify(domainConfig.title.split('-')[0].trim())}}</div>
              <div className="text-[10px] ${palette.textMuted} truncate">${palette.tagline}</div>
            </div>
          </div>

          <div className="space-y-1">
            <button
              onClick={() => setActiveTab('Overview')}
              className={\`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition \${
                activeTab === 'Overview' ? '${palette.btnPrimary} shadow' : '${palette.navIdle}'
              }\`}
            >
              <span className="flex items-center space-x-2.5"><LayoutDashboard className="w-4 h-4" /><span>Overview</span></span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </button>
            {entities.map(e => (
              <button
                key={e.name}
                onClick={() => setActiveTab(e.name)}
                className={\`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition \${
                  activeTab === e.name ? '${palette.btnPrimary} shadow' : '${palette.navIdle}'
                }\`}
              >
                <span className="flex items-center space-x-2.5"><Layers className="w-4 h-4" /><span>{e.name}s</span></span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t ${palette.divider} space-y-2">
          {user ? (
            <div className="space-y-2">
              <div className="px-2">
                <div className="text-xs font-bold ${palette.textMain} truncate">{user.name}</div>
                <div className="text-[10px] ${palette.textMuted} truncate">{user.email}</div>
              </div>
              <button onClick={onLogout} className="w-full px-3 py-2 rounded-xl ${palette.signOutBtn} text-xs font-bold flex items-center justify-center space-x-1.5 transition">
                <LogOut className="w-3.5 h-3.5 text-red-500" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <button onClick={onOpenAuth} className="w-full px-3 py-2.5 rounded-xl ${palette.btnPrimary} text-xs font-bold flex items-center justify-center space-x-1.5">
              <LogIn className="w-3.5 h-3.5" /><span>Sign In</span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Header */}
      <nav className="md:hidden ${palette.navBg} border-b ${palette.divider} px-4 py-3 flex items-center justify-between gap-2 overflow-x-auto">
        <button onClick={() => setActiveTab('Overview')} className="font-black text-sm ${palette.textMain} shrink-0">{${JSON.stringify(domainConfig.title.split('-')[0].trim())}}</button>
        <div className="flex items-center space-x-1">
          <button onClick={() => setActiveTab('Overview')} className={\`px-2.5 py-1 rounded-lg text-xs font-bold \${activeTab === 'Overview' ? '${palette.btnPrimary}' : '${palette.navIdle}'}\`}>Home</button>
          {entities.map(e => (
            <button key={e.name} onClick={() => setActiveTab(e.name)} className={\`px-2.5 py-1 rounded-lg text-xs font-bold \${activeTab === e.name ? '${palette.btnPrimary}' : '${palette.navIdle}'}\`}>{e.name}s</button>
          ))}
        </div>
      </nav>
    </>
  );
}`
    : `import React from 'react';
import { Layers, LogIn, LogOut } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, entities, user, onOpenAuth, onLogout }) {
  const navPill = '${palette.layoutStyle}' === 'showcase' ? 'rounded-full' : 'rounded-xl';
  return (
    <nav className="${palette.navBg} sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div
          onClick={() => setActiveTab('Overview')}
          className="flex items-center space-x-3 cursor-pointer shrink-0"
        >
          <div className="w-9 h-9 ${palette.layoutStyle === 'showcase' ? 'rounded-full' : 'rounded-xl'} bg-gradient-to-tr ${palette.heroBg} flex items-center justify-center text-white shadow-lg">
            <Layers className="w-5 h-5" />
          </div>
          <span className="font-black ${palette.textMain} text-base tracking-wide">{${JSON.stringify(domainConfig.title.split('-')[0].trim())}}</span>
        </div>

        <div className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('Overview')}
            className={\`px-3.5 py-1.5 \${navPill} text-xs font-bold transition whitespace-nowrap \${
              activeTab === 'Overview'
                ? '${palette.btnPrimary} shadow-md'
                : '${palette.navIdle}'
            }\`}
          >
            Overview
          </button>
          {entities.map(e => (
            <button
              key={e.name}
              onClick={() => setActiveTab(e.name)}
              className={\`px-3.5 py-1.5 \${navPill} text-xs font-bold transition whitespace-nowrap \${
                activeTab === e.name
                  ? '${palette.btnPrimary} shadow-md'
                  : '${palette.navIdle}'
              }\`}
            >
              {e.name}s
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          {user ? (
            <>
              <span className="hidden sm:inline text-xs ${palette.textMuted} font-semibold">Hi, {user.name}</span>
              <button
                onClick={onLogout}
                className="px-3 py-1.5 rounded-xl ${palette.signOutBtn} text-xs font-bold flex items-center space-x-1 transition"
              >
                <LogOut className="w-3.5 h-3.5 text-red-500" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-3.5 py-1.5 rounded-xl ${palette.btnPrimary} text-xs font-bold flex items-center space-x-1 transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In / Register</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}`;

  files.push({
    path: "client/src/components/Navbar.jsx",
    name: "Navbar.jsx",
    category: "frontend",
    language: "javascript",
    content: navContent
  });

  // 15. Client App.jsx (Structurally adapts outer shell for Sidebar Workspace vs Top-Nav Layouts)
  let appTabs = effectiveEntities
    .map(e => `{activeTab === '${e.name}' && <${e.name}Page user={user} onRequireAuth={() => setAuthOpen(true)} />}`)
    .join('\n        ');
  let appImports = effectiveEntities.map(e => `import ${e.name}Page from './pages/${e.name}Page';`).join('\n');

  const appShellJsx = palette.layoutStyle === 'sidebar'
    ? `<div className="min-h-screen ${palette.pageBg} ${palette.textMain} flex flex-col md:flex-row font-sans">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        entities={ENTITIES}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden md:flex h-14 px-8 border-b ${palette.divider} ${palette.navBg} items-center justify-between">
          <div className="text-xs font-bold ${palette.textMuted}">
            Workspace / <span className="${palette.textMain}">{activeTab}</span>
          </div>
          <span className="inline-flex items-center space-x-1.5 text-[11px] font-semibold text-emerald-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Live System Ready</span>
          </span>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8">
          {activeTab === 'Overview' && <OverviewPage onNavigateTab={setActiveTab} />}
          ${appTabs}
        </main>

        <footer className="border-t ${palette.divider} py-4 text-center text-xs ${palette.textMuted}">
          ${domainConfig.title} &bull; Generated by CodeMind AI
        </footer>
      </div>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={(u) => setUser(u)}
      />
    </div>`
    : `<div className="min-h-screen ${palette.pageBg} ${palette.textMain} flex flex-col font-sans">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        entities={ENTITIES}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'Overview' && <OverviewPage onNavigateTab={setActiveTab} />}
        ${appTabs}
      </main>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={(u) => setUser(u)}
      />

      <footer className="border-t ${palette.divider} py-6 text-center text-xs ${palette.textMuted}">
        ${domainConfig.title} &bull; Generated by CodeMind AI
      </footer>
    </div>`;

  files.push({
    path: "client/src/App.jsx",
    name: "App.jsx",
    category: "frontend",
    language: "javascript",
    content: `import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import OverviewPage from './pages/OverviewPage';
import { api } from './services/api';
${appImports}

const ENTITIES = ${JSON.stringify(effectiveEntities.map(e => ({ name: e.name })))};

export default function App() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Session restores from localStorage; users can sign in or register via Sign In / Register modal

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    ${appShellJsx}
  );
}`
  });

  // 16. Docker Compose
  files.push({
    path: "docker-compose.yml",
    name: "docker-compose.yml",
    category: "devops",
    language: "yaml",
    content: `version: '3.8'

services:
  backend:
    build: ./server
    ports:
      - "5000:5000"
    environment:
      - PORT=5000
      - MONGODB_URI=mongodb://mongo:27017/app_db
      - JWT_SECRET=super-secret-key-123
    depends_on:
      - mongo

  mongo:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db

volumes:
  mongo-data:
`
  });

  // 17. Environment example
  files.push({
    path: ".env.example",
    name: ".env.example",
    category: "config",
    language: "plaintext",
    content: `PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/app_db
JWT_SECRET=codemind-production-secret-token
`
  });

  // 18. README.md
  files.push({
    path: "README.md",
    name: "README.md",
    category: "documentation",
    language: "markdown",
    content: `# ${domainConfig.title} 🚀
> Generated by **CodeMind AI** (Autonomous Software Engineering Engine)

## Overview
${domainConfig.overview}

## Tech Stack
- **Frontend**: ${tech.frontend}
- **Backend**: ${tech.backend}
- **Database**: ${tech.database}
- **Authentication**: ${tech.auth}

## Setup Instructions

### 1. Server Setup
\`\`\`bash
cd server
npm install
npm run dev
\`\`\`

### 2. Client Setup
\`\`\`bash
cd client
npm install
npm run dev
\`\`\`
`
  });

  const setupGuide = {
    prerequisites: ["Node.js 18+", "npm"],
    steps: [
      { title: "Extract Project Archive", command: "Unzip downloaded ZIP bundle" },
      { title: "Run Backend API", command: "cd server && npm install && npm run dev" },
      { title: "Run Frontend Client", command: "cd client && npm install && npm run dev" }
    ],
    dockerInstructions: "docker-compose up --build",
    defaultAccounts: [{ role: "Admin", email: "admin@app.com", password: "password123" }]
  };

  return {
    title: domainConfig.title,
    prompt: cleanPrompt,
    techStack: tech,
    requirementsAnalysis,
    projectPlan,
    architecture,
    folderStructure,
    schemaDesign,
    apiEndpoints,
    files,
    setupGuide,
    seedStore: {
      domainType: 'generic',
      users: [
        { _id: 'usr-admin-001', name: 'Alex Johnson (Admin)', email: 'admin@app.com', role: 'admin' },
        { _id: 'usr-demo-002', name: 'Maya Patel', email: 'user@app.com', role: 'user' }
      ],
      collections: seedDataMap
    }
  };
}

/**
 * Intelligent Domain Resolver:
 * Supports Google Gemini API and OpenAI GPT-4o, with instant fallback to rich built-in domain catalog.
 */
async function resolveDomainConfiguration(prompt, aiModel = 'Gemini') {
  const p = prompt.toLowerCase();
  const preferredModel = (aiModel || '').toLowerCase();
  const openAiKey = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim();
  const geminiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim();

  // 1. If OpenAI is preferred and key is present
  if (preferredModel.includes('openai') && openAiKey) {
    try {
      console.log('[AI Provider] Generating architecture blueprint with OpenAI GPT-4o...');
      const openAiConfig = await callOpenAIForDomain(prompt, openAiKey);
      if (openAiConfig && openAiConfig.entities && openAiConfig.entities.length >= 2) {
        return openAiConfig;
      }
    } catch (err) {
      console.warn('[OpenAI] Error or timeout, falling back to Gemini / Built-in:', err.message);
    }
  }

  // 2. Try Gemini API if key is present
  if (geminiKey) {
    try {
      console.log('[AI Provider] Generating architecture blueprint with Google Gemini...');
      const geminiConfig = await callGeminiForDomain(prompt, geminiKey);
      if (geminiConfig && geminiConfig.entities && geminiConfig.entities.length >= 2) {
        return geminiConfig;
      }
    } catch (err) {
      console.warn('[Gemini AI] Offline fallback to built-in domain dictionary:', err.message);
    }
  }

  // 3. If OpenAI key is present as secondary option
  if (openAiKey) {
    try {
      console.log('[AI Provider] Secondary attempt with OpenAI GPT-4o...');
      const openAiConfig = await callOpenAIForDomain(prompt, openAiKey);
      if (openAiConfig && openAiConfig.entities && openAiConfig.entities.length >= 2) {
        return openAiConfig;
      }
    } catch (err) {
      console.warn('[OpenAI] Offline fallback to built-in domain dictionary:', err.message);
    }
  }

  // 2. Built-in domain matching
  if (p.includes('movie') || p.includes('cinema') || p.includes('showtime') || p.includes('theater') || p.includes('ticket')) {
    return DOMAIN_TEMPLATES.cinema;
  }
  if (p.includes('hospital') || p.includes('doctor') || p.includes('patient') || p.includes('clinic') || p.includes('health') || p.includes('medical')) {
    return DOMAIN_TEMPLATES.hospital;
  }
  if (p.includes('car rental') || p.includes('vehicle') || (p.includes('car') && (p.includes('rent') || p.includes('hire')))) {
    return DOMAIN_TEMPLATES.carRental;
  }
  if (/\b(hotel|room|resort)\b/.test(p) || (p.includes('reservation') && !/\bbooks?\b/.test(p))) {
    return DOMAIN_TEMPLATES.hotel;
  }
  if (p.includes('gym') || p.includes('fitness') || p.includes('workout') || p.includes('trainer') || p.includes('membership')) {
    return DOMAIN_TEMPLATES.gym;
  }
  if (p.includes('property') || p.includes('real estate') || p.includes('realtor') || p.includes('house') || p.includes('rental') || p.includes('estate')) {
    return DOMAIN_TEMPLATES.realestate;
  }
  if (p.includes('school') || p.includes('student') || p.includes('teacher') || p.includes('college') || p.includes('university') || p.includes('course') || p.includes('exam')) {
    return DOMAIN_TEMPLATES.school;
  }
  if (p.includes('library') || p.includes('librarian') || p.includes('borrow book') || (/\bbooks?\b/.test(p) && !p.includes('slot') && !p.includes('room') && !p.includes('booking'))) {
    return DOMAIN_TEMPLATES.library;
  }

  // 3. Dynamic Fallback: Construct clean domain title from user prompt
  const cleanNoun = prompt
    .replace(/^i want to build (an? )?/i, '')
    .replace(/^create (an? )?/i, '')
    .replace(/^build (an? )?/i, '')
    .replace(/^develop (an? )?/i, '')
    .trim();
  const words = cleanNoun.split(' ').slice(0, 4);
  const capitalizedTitle = words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return {
    title: `${capitalizedTitle || 'Custom Solution'} Hub`,
    domain: "Custom Enterprise Solution",
    overview: `Custom full-stack solution generated by CodeMind AI addressing: "${prompt}".`,
    entities: [
      {
        name: "Resource",
        fields: [
          { name: "title", type: "String", required: true },
          { name: "category", type: "String", defaultVal: "'General'" },
          { name: "status", type: "String", defaultVal: "'Active'" },
          { name: "priority", type: "String", defaultVal: "'Medium'" },
          { name: "notes", type: "String" }
        ],
        description: "Primary domain resource entity"
      },
      {
        name: "ActivityLog",
        fields: [
          { name: "action", type: "String", required: true },
          { name: "performedBy", type: "String", required: true },
          { name: "timestamp", type: "Date", required: true },
          { name: "status", type: "String", defaultVal: "'Success'" }
        ],
        description: "Operational audit log and event tracking"
      }
    ],
    features: [
      "Secure Role-Based Authentication",
      "Dynamic CRUD Resource Management",
      "Real-time Search and Status Filtering",
      "Administrative Audit Logging"
    ]
  };
}

async function callGeminiForDomain(prompt, apiKey) {
  const model = 'gemini-flash-lite-latest';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const systemInstruction = `You are an expert full-stack software architect.
The user wants to build a project described as: "${prompt}".
Analyze the prompt and generate a JSON object with:
- title: A catchy professional product name (e.g. "ApexCare - Hospital Management System")
- domain: Short domain category (e.g. "Healthcare")
- overview: A 2-sentence architectural summary
- entities: An array of 3 to 4 domain entities (do not include "User" since User auth is already built). Each entity must have:
    - name: PascalCase singular noun (e.g. "Movie", "Showtime", "Booking")
    - description: Short explanation
    - fields: Array of 3 to 6 field objects: { name: camelCase, type: "String"|"Number"|"Date"|"Boolean", required: boolean, defaultVal?: string }
- sampleData: An object keyed by each entity name containing an array of 3 realistic sample records matching that entity's fields!
- features: An array of 4 key functional features`;

  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 18000);
    const res = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: systemInstruction }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });
    clearTimeout(timeoutId);
    if (res.status === 503 && attempt === 0) {
      await new Promise((r) => setTimeout(r, 1200));
      continue;
    }
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    return JSON.parse(text);
  }
  return null;
}

let _genericOpenAiExhausted = false;

async function callOpenAIForDomain(prompt, apiKey, model = 'gpt-4o') {
  if (_genericOpenAiExhausted) return null;
  const url = 'https://api.openai.com/v1/chat/completions';

  const systemInstruction = `You are an expert full-stack software architect.
The user wants to build a project described as: "${prompt}".
Analyze the prompt and generate a JSON object with:
- title: A catchy professional product name (e.g. "ApexCare - Hospital Management System")
- domain: Short domain category (e.g. "Healthcare")
- overview: A 2-sentence architectural summary
- entities: An array of 3 to 4 domain entities (do not include "User" since User auth is already built). Each entity must have:
    - name: PascalCase singular noun (e.g. "Movie", "Showtime", "Booking")
    - description: Short explanation
    - fields: Array of 3 to 6 field objects: { name: camelCase, type: "String"|"Number"|"Date"|"Boolean", required: boolean, defaultVal?: string }
- sampleData: An object keyed by each entity name containing an array of 3 realistic sample records matching that entity's fields!
- features: An array of 4 key functional features`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  const res = await fetch(url, {
    method: 'POST',
    signal: controller.signal,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model || 'gpt-4o',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You are an expert software architect. You output valid JSON schema blueprints only.' },
        { role: 'user', content: systemInstruction }
      ],
      temperature: 0.2
    })
  });
  clearTimeout(timeoutId);
  if (res.status === 429 || res.status === 401) {
    _genericOpenAiExhausted = true;
    return null;
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) return null;
  return JSON.parse(text);
}

function slugify(text) {
  return text.toString().toLowerCase().trim().replace(/[\s\W-]+/g, '-');
}

function formatSchemaDefault(val, type) {
  if (val === undefined || val === null || val === '') return '';
  const raw = String(val).trim();
  if (!raw) return '';
  const unquoted = raw.replace(/^['"`]|['"`]$/g, '');
  if (type === 'Number') {
    const n = Number(unquoted);
    return Number.isFinite(n) ? `, default: ${n}` : '';
  }
  if (type === 'Boolean') {
    if (unquoted.toLowerCase() === 'true') return ', default: true';
    if (unquoted.toLowerCase() === 'false') return ', default: false';
    return '';
  }
  if (type === 'Date') {
    if (unquoted === 'Date.now' || unquoted.toLowerCase() === 'now' || unquoted.toLowerCase() === 'today') {
      return ', default: Date.now';
    }
    return `, default: ${JSON.stringify(unquoted)}`;
  }
  return `, default: ${JSON.stringify(unquoted)}`;
}

function formatFieldLabel(name = '') {
  return name
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}

function resolveThemePalette(domainText = '') {
  const d = domainText.toLowerCase();
  if (d.includes('movie') || d.includes('cinema') || d.includes('ticket') || d.includes('theater') || d.includes('music')) {
    return {
      layoutStyle: 'showcase',
      pageBg: 'bg-zinc-950',
      navBg: 'bg-zinc-950/90 backdrop-blur-md border-b border-rose-900/40',
      cardBg: 'bg-zinc-900/90 border border-zinc-800 shadow-lg',
      modalBg: 'bg-zinc-900 border border-zinc-800',
      inputBg: 'bg-zinc-950 border border-zinc-800',
      divider: 'border-zinc-800',
      textMain: 'text-white',
      textMuted: 'text-zinc-400',
      navIdle: 'text-zinc-400 hover:text-white hover:bg-zinc-800/70',
      signOutBtn: 'bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800',
      iconBox: 'bg-zinc-950 border border-zinc-800',
      showCardBanner: true,
      heroBg: 'from-rose-600 via-fuchsia-700 to-zinc-900',
      btnPrimary: 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/25',
      borderAccent: 'border-rose-500/50',
      iconText: 'text-rose-400',
      tagline: 'Entertainment & Ticket Booking Suite'
    };
  }
  if (d.includes('hospital') || d.includes('clinic') || d.includes('health') || d.includes('doctor') || d.includes('patient')) {
    return {
      layoutStyle: 'sidebar',
      pageBg: 'bg-slate-50',
      navBg: 'bg-white border-r border-slate-200 shadow-sm',
      cardBg: 'bg-white border border-slate-200 shadow-sm',
      modalBg: 'bg-white border border-slate-200',
      inputBg: 'bg-slate-50 border border-slate-300',
      divider: 'border-slate-200',
      textMain: 'text-slate-900',
      textMuted: 'text-slate-500',
      navIdle: 'text-slate-600 hover:text-slate-900 hover:bg-slate-100',
      signOutBtn: 'bg-slate-100 hover:bg-slate-200 text-slate-800',
      iconBox: 'bg-emerald-50 border border-emerald-200',
      showCardBanner: false,
      heroBg: 'from-emerald-600 via-teal-600 to-cyan-700',
      btnPrimary: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/25',
      borderAccent: 'border-emerald-500/50',
      iconText: 'text-emerald-600',
      tagline: 'Healthcare & Clinical Portal'
    };
  }
  if (d.includes('school') || d.includes('student') || d.includes('library') || d.includes('college') || d.includes('course')) {
    return {
      layoutStyle: 'sidebar',
      pageBg: 'bg-indigo-50/40',
      navBg: 'bg-white border-r border-indigo-100 shadow-sm',
      cardBg: 'bg-white border border-indigo-100 shadow-sm',
      modalBg: 'bg-white border border-indigo-100',
      inputBg: 'bg-slate-50 border border-slate-300',
      divider: 'border-indigo-100',
      textMain: 'text-slate-900',
      textMuted: 'text-slate-500',
      navIdle: 'text-slate-600 hover:text-indigo-700 hover:bg-indigo-50',
      signOutBtn: 'bg-indigo-50 hover:bg-indigo-100 text-indigo-900',
      iconBox: 'bg-indigo-50 border border-indigo-200',
      showCardBanner: false,
      heroBg: 'from-blue-600 via-indigo-600 to-violet-700',
      btnPrimary: 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/25',
      borderAccent: 'border-blue-500/50',
      iconText: 'text-blue-600',
      tagline: 'Academic & Learning Hub'
    };
  }
  if (d.includes('hotel') || d.includes('real estate') || d.includes('property') || d.includes('car') || d.includes('travel')) {
    return {
      layoutStyle: 'showcase',
      pageBg: 'bg-stone-50',
      navBg: 'bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-sm',
      cardBg: 'bg-white border border-stone-200 shadow-sm',
      modalBg: 'bg-white border border-stone-200',
      inputBg: 'bg-stone-50 border border-stone-300',
      divider: 'border-stone-200',
      textMain: 'text-stone-900',
      textMuted: 'text-stone-500',
      navIdle: 'text-stone-600 hover:text-stone-900 hover:bg-stone-100',
      signOutBtn: 'bg-stone-100 hover:bg-stone-200 text-stone-800',
      iconBox: 'bg-sky-50 border border-sky-200',
      showCardBanner: true,
      heroBg: 'from-sky-600 via-cyan-600 to-teal-700',
      btnPrimary: 'bg-sky-600 hover:bg-sky-500 text-white shadow-sky-600/25',
      borderAccent: 'border-sky-500/50',
      iconText: 'text-sky-600',
      tagline: 'Hospitality & Reservations Portal'
    };
  }
  if (d.includes('gym') || d.includes('fitness') || d.includes('workout') || d.includes('sport')) {
    return {
      layoutStyle: 'workspace',
      pageBg: 'bg-neutral-950',
      navBg: 'bg-neutral-900/95 backdrop-blur-md border-b border-amber-500/20',
      cardBg: 'bg-neutral-900 border border-neutral-800 shadow-md',
      modalBg: 'bg-neutral-900 border border-neutral-800',
      inputBg: 'bg-neutral-950 border border-neutral-800',
      divider: 'border-neutral-800',
      textMain: 'text-white',
      textMuted: 'text-neutral-400',
      navIdle: 'text-neutral-400 hover:text-white hover:bg-neutral-800/70',
      signOutBtn: 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200',
      iconBox: 'bg-neutral-950 border border-neutral-800',
      showCardBanner: false,
      heroBg: 'from-amber-500 via-orange-600 to-neutral-900',
      btnPrimary: 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/25',
      borderAccent: 'border-amber-500/50',
      iconText: 'text-amber-400',
      tagline: 'Fitness & Club Operations'
    };
  }
  return {
    layoutStyle: 'split',
    pageBg: 'bg-slate-950',
    navBg: 'bg-slate-900/90 backdrop-blur-md border-b border-slate-800',
    cardBg: 'bg-slate-900/90 border border-slate-800 shadow-sm',
    modalBg: 'bg-slate-900 border border-slate-800',
    inputBg: 'bg-slate-950 border border-slate-800',
    divider: 'border-slate-800',
    textMain: 'text-white',
    textMuted: 'text-slate-400',
    navIdle: 'text-slate-400 hover:text-white hover:bg-slate-800/60',
    signOutBtn: 'bg-slate-800 hover:bg-slate-700 text-slate-200',
    iconBox: 'bg-slate-950 border border-slate-800',
    showCardBanner: false,
    heroBg: 'from-indigo-600 via-purple-700 to-slate-900',
    btnPrimary: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/25',
    borderAccent: 'border-indigo-500/40',
    iconText: 'text-indigo-400',
    tagline: 'Full-Stack Management Suite'
  };
}

function buildSampleRecords(entities, domainConfig, promptText = '') {
  const result = {};
  const d = (domainConfig.title + ' ' + domainConfig.domain + ' ' + promptText).toLowerCase();
  const isMovie = d.includes('movie') || d.includes('cinema') || d.includes('ticket');

  const movieTitles = ['Dune: Part Two', 'Oppenheimer', 'Interstellar IMAX', 'Spider-Man: Beyond'];
  const genres = ['Sci-Fi / Adventure', 'Historical Drama', 'Sci-Fi / Thriller', 'Action / Animation'];

  entities.forEach((e) => {
    const colKey = `${e.name.toLowerCase()}s`;
    const aiRows = domainConfig.sampleData?.[e.name];
    if (Array.isArray(aiRows) && aiRows.length > 0) {
      result[colKey] = aiRows.map((row, idx) => ({
        _id: `seed-${e.name.toLowerCase().slice(0, 3)}-${idx + 1}`,
        ...row,
        createdAt: new Date().toISOString()
      }));
      return;
    }

    const rows = [];
    for (let i = 0; i < 4; i++) {
      const row = {
        _id: `seed-${e.name.toLowerCase().slice(0, 3)}-${i + 1}`,
        createdAt: new Date().toISOString()
      };
      e.fields.forEach((f) => {
        const fn = f.name.toLowerCase();
        if (f.type === 'Number') {
          if (fn.includes('duration')) row[f.name] = [166, 180, 169, 140][i];
          else if (fn.includes('price') || fn.includes('fee') || fn.includes('amount') || fn.includes('cost') || fn.includes('rate')) row[f.name] = [18, 24, 15, 22][i];
          else if (fn.includes('seat') || fn.includes('capacity') || fn.includes('copies') || fn.includes('age')) row[f.name] = [42, 28, 35, 19][i];
          else row[f.name] = (i + 1) * 10;
        } else if (f.type === 'Date') {
          row[f.name] = `2026-12-0${i + 3}`;
        } else if (f.type === 'Boolean') {
          row[f.name] = i % 2 === 0;
        } else {
          if (isMovie && (fn.includes('title') || fn.includes('movie'))) row[f.name] = movieTitles[i];
          else if (isMovie && fn.includes('genre')) row[f.name] = genres[i];
          else if (fn.includes('showtime') || fn.includes('time') || fn.includes('slot')) row[f.name] = ['11:30 AM • Screen 1', '03:15 PM • IMAX', '07:00 PM • Dolby', '10:15 PM • VIP'][i];
          else if (fn.includes('seat')) row[f.name] = ['A12, A13', 'B04, B05, B06', 'C10', 'D01, D02'][i];
          else if (fn.includes('email')) row[f.name] = ['alex@example.com', 'priya@example.com', 'rahul@example.com', 'sarah@example.com'][i];
          else if (fn.includes('phone')) row[f.name] = ['+1 555-0101', '+1 555-0102', '+1 555-0103', '+1 555-0104'][i];
          else if (fn.includes('status')) row[f.name] = ['Confirmed', 'Active', 'Scheduled', 'Completed'][i];
          else if (fn.includes('url') || fn.includes('poster') || fn.includes('image')) row[f.name] = `https://picsum.photos/seed/${e.name}${i + 1}/400/240`;
          else if (fn.includes('userid')) row[f.name] = ['Alex Johnson', 'Priya Nair', 'Rahul Verma', 'Sarah Jenkins'][i];
          else row[f.name] = `${e.name} ${formatFieldLabel(f.name)} #${i + 1}`;
        }
      });
      rows.push(row);
    }
    result[colKey] = rows;
  });

  return result;
}
