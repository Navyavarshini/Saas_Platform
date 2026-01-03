
# Technical Specification – Multi-Tenant SaaS Platform

## 1. Project Overview

This document describes the technical implementation details of the Multi-Tenant SaaS Platform, including project structure, setup instructions, and runtime behavior. The system is designed to be production-ready, secure, and fully containerized using Docker.

---

## 2. Project Structure

### 2.1 Backend Structure

backend/ ├── src/ │   ├── controllers/        # Business logic for APIs │   ├── routes/             # API route definitions │   ├── middleware/         # Auth, role checks, tenant isolation │   ├── services/           # Audit logging and helpers │   ├── config/             # Database and environment config │   ├── utils/              # Common utilities │   └── server.js           # App entry point ├── migrations/             # Database migration scripts ├── seeds/                  # Seed data scripts ├── scripts/ │   ├── migrate.js          # Auto-run migrations │   └── seed.js             # Auto-run seed data ├── Dockerfile ├── package.json

**Purpose**
- Enforces clean separation of concerns
- Enables automatic database initialization
- Supports role-based and tenant-based isolation

---

### 2.2 Frontend Structure

frontend/ ├── src/ │   ├── pages/              # Route-based pages │   ├── components/         # Reusable UI components │   ├── context/            # Authentication state │   ├── api/                # Axios configuration │   ├── hooks/              # Custom React hooks │   └── App.jsx             # Route definitions ├── Dockerfile ├── package.json

**Purpose**
- Role-based UI rendering
- Centralized API handling
- Protected routing for authenticated users

---

## 3. Development Setup Guide

### 3.1 Prerequisites

- Docker & Docker Compose
- Node.js (v18+ recommended)
- Git

---

### 3.2 Environment Configuration

Environment variables are defined either in:
- `.env` (committed for evaluation), or
- `docker-compose.yml`

Key variables:

DB_HOST DB_PORT DB_NAME DB_USER DB_PASSWORD JWT_SECRET JWT_EXPIRES_IN FRONTEND_URL PORT

---

## 4. Running the Application

### 4.1 One-Command Startup (Mandatory)

docker-compose up -d

This will:
- Start PostgreSQL database
- Run migrations automatically
- Seed initial data
- Start backend API
- Start frontend application

---

### 4.2 Health Check

GET http://localhost:5000/api/health

Expected response:

{ "status": "ok", "database": "connected" }

---

## 5. Authentication & Authorization

- JWT-based authentication
- Token payload includes:
  - userId
  - tenantId (null for super_admin)
  - role
- Middleware enforces:
  - Role-based access control
  - Tenant-level data isolation

---

## 6. Database Strategy

- Single PostgreSQL database
- Shared schema with `tenant_id` isolation
- Foreign key constraints with cascade delete
- Unique constraint on `(tenant_id, email)`
- Super admin users have `tenant_id = NULL`

---

## 7. Deployment Notes

- Fully containerized using Docker
- Fixed service names:
  - database
  - backend
  - frontend
- Fixed ports:
  - 5432 (DB)
  - 5000 (Backend)
  - 3000 (Frontend)
- Inter-service communication via Docker service names

---

## 8. Summary

This technical implementation ensures:
- Strong tenant isolation
- Secure authentication and authorization
- Automatic initialization
- Production-ready Docker deployment
- Clean and maintainable codebase


