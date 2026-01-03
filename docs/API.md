# API Documentation

Base URL: /api  
Authentication: JWT Bearer Token (except public endpoints)

---

## Authentication APIs

### 1. Register Tenant
- Method: POST
- Endpoint: /api/auth/register-tenant
- Auth: No
- Description: Registers a new tenant and creates a tenant admin.

### 2. Login
- Method: POST
- Endpoint: /api/auth/login
- Auth: No
- Description: Authenticates a user using email, password, and tenant subdomain.

### 3. Get Current User
- Method: GET
- Endpoint: /api/auth/me
- Auth: Yes
- Description: Returns logged-in user and tenant details.

### 4. Logout
- Method: POST
- Endpoint: /api/auth/logout
- Auth: Yes
- Description: Logs out the user (JWT-based).

---

## Tenant Management APIs

### 5. Get Tenant Details
- Method: GET
- Endpoint: /api/tenants/:tenantId
- Auth: Yes
- Role: Tenant Admin / Super Admin
- Description: Fetch tenant details and statistics.

### 6. Update Tenant
- Method: PUT
- Endpoint: /api/tenants/:tenantId
- Auth: Yes
- Role: Tenant Admin (limited) / Super Admin
- Description: Updates tenant information.

### 7. List All Tenants
- Method: GET
- Endpoint: /api/tenants
- Auth: Yes
- Role: Super Admin
- Description: Lists all tenants with pagination.

---

## User Management APIs

### 8. Create User
- Method: POST
- Endpoint: /api/tenants/:tenantId/users
- Auth: Yes
- Role: Tenant Admin
- Description: Adds a new user to a tenant.

### 9. List Tenant Users
- Method: GET
- Endpoint: /api/tenants/:tenantId/users
- Auth: Yes
- Description: Lists users belonging to a tenant.

### 10. Update User
- Method: PUT
- Endpoint: /api/users/:userId
- Auth: Yes
- Description: Updates user profile, role, or status.

### 11. Delete User
- Method: DELETE
- Endpoint: /api/users/:userId
- Auth: Yes
- Role: Tenant Admin
- Description: Deletes a user from a tenant.

---

## Project Management APIs

### 12. Create Project
- Method: POST
- Endpoint: /api/projects
- Auth: Yes
- Description: Creates a project under the logged-in tenant.

### 13. List Projects
- Method: GET
- Endpoint: /api/projects
- Auth: Yes
- Description: Lists projects for the tenant.

### 14. Update Project
- Method: PUT
- Endpoint: /api/projects/:projectId
- Auth: Yes
- Description: Updates project details.

### 15. Delete Project
- Method: DELETE
- Endpoint: /api/projects/:projectId
- Auth: Yes
- Description: Deletes a project.

---

## Task Management APIs

### 16. Create Task
- Method: POST
- Endpoint: /api/projects/:projectId/tasks
- Auth: Yes
- Description: Creates a task under a project.

### 17. List Project Tasks
- Method: GET
- Endpoint: /api/projects/:projectId/tasks
- Auth: Yes
- Description: Lists tasks under a project.

### 18. Update Task Status
- Method: PATCH
- Endpoint: /api/tasks/:taskId/status
- Auth: Yes
- Description: Updates task status only.

### 19. Update Task
- Method: PUT
- Endpoint: /api/tasks/:taskId
- Auth: Yes
- Description: Updates full task details.