# System Architecture

## Overview

This project is a production-ready **multi-tenant SaaS application** designed to allow multiple organizations (tenants) to independently manage users, projects, and tasks with strict data isolation. The system follows a **shared database, shared schema** multi-tenancy approach using `tenant_id` for isolation.

The architecture is containerized using Docker and orchestrated via Docker Compose, consisting of three main services: frontend, backend API, and PostgreSQL database.

---

## High-Level Architecture

The system consists of the following components:

1. Client (Browser)
2. Frontend Application (React)
3. Backend API Server (Node.js + Express)
4. PostgreSQL Database
5. Docker & Docker Compose for orchestration

All components communicate over a Docker network using service names.

---

## Architecture Flow

1. The user accesses the application via a browser.
2. The browser loads the React frontend from the frontend container.
3. The frontend communicates with the backend API using HTTP requests.
4. The backend authenticates requests using JWT tokens.
5. The backend enforces role-based access control and tenant isolation.
6. The backend reads/writes data from PostgreSQL using `tenant_id` filtering.
7. Responses are returned to the frontend and rendered to the user.

---

## Multi-Tenancy Design

- The application uses **Shared Database + Shared Schema** multi-tenancy.
- Each tenant is uniquely identified by a `tenant_id`.
- All tenant-specific tables include a `tenant_id` column.
- Super Admin users have `tenant_id = NULL` and can access all tenants.
- Tenant isolation is enforced at the API layer using JWT token data.

---

## Authentication & Authorization

- Authentication is implemented using **JWT (JSON Web Tokens)**.
- JWT payload contains:
  - userId
  - tenantId
  - role
- Authorization rules are enforced using middleware:
  - super_admin: full system access
  - tenant_admin: access limited to own tenant
  - user: limited access within tenant

---

## Database Architecture

- PostgreSQL is used as the relational database.
- Core tables:
  - tenants
  - users
  - projects
  - tasks
  - audit_logs
- Foreign keys enforce relationships with CASCADE delete where appropriate.
- Indexes are applied on `tenant_id` for performance.
- Email uniqueness is enforced per tenant.

---

## Docker Architecture

The application runs using Docker Compose with three services:

- database: PostgreSQL (port 5432)
- backend: Node.js API server (port 5000)
- frontend: React application (port 3000)

Inter-service communication uses Docker service names:
- Backend connects to database using `database`
- Frontend connects to backend using `backend`

---

## Health Check & Readiness

- Backend exposes a health check endpoint: `GET /api/health`
- Health check confirms:
  - API server is running
  - Database connection is established
  - Migrations and seed data are complete
- Docker Compose waits for healthy services before starting dependents.

---

## Architecture Diagrams

- System Architecture Diagram:
  - Location: `docs/images/system-architecture.png`
- Database ER Diagram:
  - Location: `docs/images/database-erd.png`

These diagrams visually represent component interaction and database relationships.

---

## Summary

This architecture ensures:
- Complete tenant data isolation
- Secure authentication and authorization
- Scalability using containerization
- Production readiness with Docker
- Clear separation of concerns between frontend, backend, and database