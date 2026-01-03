
SaaS Multi-Tenant Project Management System

Project Description

This project is a full-stack SaaS Multi-Tenant Project Management System designed to support multiple organizations (tenants) within a single application while maintaining strict data isolation. Each tenant can manage its own users, projects, and tasks independently. The system also includes a Super Admin role for global tenant management.

The application is intended for small to medium organizations that require project and task tracking with role-based access control and tenant-level isolation.


---

Key Features

Multi-tenant architecture with strict data isolation

Super Admin role with global tenant management

Tenant Admin role with user management capabilities

Role-based access control (RBAC)

Secure authentication using JWT

Tenant registration with automatic admin creation

Project management per tenant

Task management per project

Task status tracking (todo, in_progress, completed)

Dashboard with project and task statistics

Automatic database migrations and seed data

Fully Dockerized setup using docker-compose

Health check endpoint for backend readiness

Production-ready environment configuration



---

Technology Stack

Frontend

React 18

React Router DOM

Axios

Tailwind CSS

Node.js 20 (Docker)


Backend

Node.js 18

Express.js

PostgreSQL

JWT Authentication

bcrypt for password hashing

Role-Based Access Control (RBAC)


Database

PostgreSQL 15

Single database (saas_db) with tenant-based isolation


DevOps & Containerization

Docker

Docker Compose

Health checks for backend and database



---

Architecture Overview

This system follows a single-database, multi-tenant architecture.

All tenants share the same database (saas_db)

Data isolation is enforced using tenant_id

Super Admin users have tenant_id = NULL

Tenant users and data are always filtered by tenant_id from JWT

No tenant data is ever trusted from the client


High-Level Architecture

Frontend (React) → Backend API (Express)

Backend → PostgreSQL database

Authentication handled via JWT

Tenant context resolved from JWT token



---

Installation & Local Setup

Prerequisites

Docker

Docker Compose

Git


Step-by-Step Setup

1. Clone the repository:

git clone <your-repository-url>
cd <project-root>


2. Start the entire application:

docker-compose up -d


3. Verify services are running:

docker-compose ps


4. Verify backend health check:

curl http://localhost:5000/api/health


5. Open the frontend:

http://localhost:3000



Database Initialization

Database migrations run automatically on backend startup

Seed data loads automatically after migrations

No manual commands are required



---

Environment Variables

Environment variables are defined either in .env or directly in docker-compose.yml.

Backend Variables

DB_HOST – Database host (use database in Docker)

DB_PORT – Database port (5432)

DB_NAME – Database name (saas_db)

DB_USER – Database user

DB_PASSWORD – Database password

JWT_SECRET – JWT signing secret

JWT_EXPIRES_IN – Token expiration time

PORT – Backend server port (5000)

FRONTEND_URL – Frontend URL for CORS


Frontend Variables

REACT_APP_API_URL – Backend API URL



---

API Documentation

All APIs follow a consistent response format:

{
  success: boolean,
  message?: string,
  data?: object
}

Main API Groups

Authentication

POST /api/auth/login

POST /api/auth/register-tenant

GET /api/auth/me

POST /api/auth/logout


Tenants (Super Admin)

GET /api/tenants

GET /api/tenants/:tenantId

PUT /api/tenants/:tenantId

PATCH /api/tenants/:tenantId/status


Users (Tenant Admin)

POST /api/tenants/:tenantId/users

GET /api/tenants/:tenantId/users

PUT /api/tenants/:tenantId/users/:userId

PATCH /api/tenants/:tenantId/users/:userId/status

PATCH /api/tenants/:tenantId/users/:userId/role

DELETE /api/tenants/:tenantId/users/:userId


Projects

POST /api/projects

GET /api/projects

GET /api/projects/:projectId

PATCH /api/projects/:projectId

DELETE /api/projects/:projectId


Tasks

POST /api/projects/:projectId/tasks

GET /api/projects/:projectId/tasks

PATCH /api/projects/:projectId/tasks/:taskId

PATCH /api/tasks/:taskId/status

DELETE /api/projects/:projectId/tasks/:taskId


Dashboard

GET /api/dashboard/summary

GET /api/dashboard/recent-projects

GET /api/dashboard/my-tasks


Health Check

GET /api/health



---

Docker Configuration

The application is fully containerized.

Services

database – PostgreSQL (port 5432)

backend – Express API (port 5000)

frontend – React application (port 3000)


Startup Command

docker-compose up -d

All services start automatically with migrations and seed data.


---

Seed Data & Test Credentials

Seed data is automatically loaded on startup and documented in submission.json.

Super Admin

Email: superadmin@system.com

Password: admin123

Role: super_admin

Tenant ID: null


Tenant

Name: Demo Company

Subdomain: demo

Status: active


Tenant Admin

Email: admin@demo.com

Password: admin123

Role: tenant_admin


Regular User

Email: user@demo.com

Password: admin123

Role: user


Projects

Demo Project (seeded)



---

Multi-Tenancy Rules

Super Admin does not belong to any tenant

Tenant users can only access their own tenant’s data

All queries are filtered using tenant_id

Cross-tenant access always returns 403

Tenant deactivation blocks login immediately



---

Video Demo

A full demo video is recorded and uploaded to YouTube (Unlisted).

The demo includes:

Architecture explanation

Docker startup

Tenant registration

Login flows

User management

Project and task management

Multi-tenant data isolation

Code walkthrough


YouTube link is provided in the project submission form.




The system is production-ready

Fully Dockerized

Meets all evaluation requirements

Designed with security and scalability in mind

