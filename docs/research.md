# Research Document – Multi-Tenant SaaS Platform

## 1. Multi-Tenancy Architecture Analysis

Multi-tenancy allows a single application instance to serve multiple organizations (tenants) while keeping their data isolated. Three common approaches were analyzed.

### 1.1 Shared Database, Shared Schema (Chosen Approach)

All tenants share the same database and schema. Each table includes a `tenant_id` column to isolate data.

**Pros**
- Simple to manage and deploy
- Low infrastructure cost
- Easy to scale horizontally
- Centralized migrations and schema updates

**Cons**
- Requires strict query filtering
- Higher risk if tenant isolation is implemented incorrectly

**Why Chosen**
This approach provides the best balance between scalability, simplicity, and cost. Proper tenant_id filtering and role-based access control ensure strong isolation while keeping the system easy to maintain.

---

### 1.2 Shared Database, Separate Schema

Each tenant has its own schema within the same database.

**Pros**
- Stronger isolation than shared schema
- Easier tenant-level backups

**Cons**
- Complex schema management
- Difficult migrations
- Limited scalability with many tenants

---

### 1.3 Separate Database per Tenant

Each tenant has its own database.

**Pros**
- Maximum data isolation
- Strong security guarantees

**Cons**
- High operational cost
- Complex infrastructure
- Difficult to manage at scale

---

### 1.4 Final Decision

The **Shared Database + Shared Schema** approach was selected with:
- Mandatory `tenant_id` filtering
- JWT-based tenant identification
- Super admin exception logic

---

## 2. Technology Stack Justification

### Backend
- **Node.js + Express.js**
  - Lightweight and fast
  - Excellent ecosystem for REST APIs
  - Easy JWT integration

### Frontend
- **React.js**
  - Component-based architecture
  - Strong community support
  - Efficient state management

### Database
- **PostgreSQL**
  - Strong relational integrity
  - Foreign keys and constraints
  - Excellent performance for multi-tenant systems

### Authentication
- **JWT (JSON Web Tokens)**
  - Stateless authentication
  - Scales well with Docker
  - No session storage required

### Containerization
- **Docker & Docker Compose**
  - Consistent development and deployment
  - One-command startup
  - Mandatory for production readiness

---

## 3. Security Considerations

### 3.1 Data Isolation
- Every table includes `tenant_id`
- All queries are filtered using tenant_id from JWT
- Super admins bypass tenant filtering safely

### 3.2 Authentication & Authorization
- JWT tokens include only userId, tenantId, and role
- Role-based access enforced at API level
- Token expiry set to 24 hours

### 3.3 Password Security
- Passwords are hashed using bcrypt
- Plain-text passwords are never stored
- Secure password comparison during login

### 3.4 API Security
- Protected routes require valid JWT
- Proper HTTP status codes for errors
- Input validation on backend

### 3.5 Docker Security
- Environment variables used for secrets
- No hard-coded credentials
- Isolated service network using Docker Compose

---

## 4. Conclusion

The selected architecture and technology stack provide a secure, scalable, and maintainable multi-tenant SaaS platform. Strict tenant isolation, role-based access control, and containerized deployment ensure the system meets production-ready standards.