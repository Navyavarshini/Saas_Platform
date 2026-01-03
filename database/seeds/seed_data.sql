-- =====================================
-- SEED DATA FOR MULTI-TENANT SAAS
-- =====================================

-- Enable UUID generation (PostgreSQL)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -------------------------------------
-- TENANT
-- -------------------------------------

INSERT INTO tenants (
    id, name, subdomain, status, subscription_plan, max_users, max_projects
) VALUES (
    '11111111-1111-1111-1111-111111111111',
    'Demo Company',
    'demo',
    'active',
    'pro',
    25,
    15
);

-- -------------------------------------
-- USERS
-- -------------------------------------

-- Super Admin (no tenant)
INSERT INTO users (
    id, tenant_id, email, password_hash, full_name, role
) VALUES (
    '22222222-2222-2222-2222-222222222222',
    NULL,
    'superadmin@system.com',
    '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36sI1t0s8m8X8P3vC2cE5mG',
    'System Super Admin',
    'super_admin'
);

-- Tenant Admin
INSERT INTO users (
    id, tenant_id, email, password_hash, full_name, role
) VALUES (
    '33333333-3333-3333-3333-333333333333',
    '11111111-1111-1111-1111-111111111111',
    'admin@demo.com',
    '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36sI1t0s8m8X8P3vC2cE5mG',
    'Demo Admin',
    'tenant_admin'
);

-- Regular Users
INSERT INTO users (
    id, tenant_id, email, password_hash, full_name, role
) VALUES
(
    '44444444-4444-4444-4444-444444444444',
    '11111111-1111-1111-1111-111111111111',
    'user1@demo.com',
    '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36sI1t0s8m8X8P3vC2cE5mG',
    'Demo User One',
    'user'
),
(
    '55555555-5555-5555-5555-555555555555',
    '11111111-1111-1111-1111-111111111111',
    'user2@demo.com',
    '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36sI1t0s8m8X8P3vC2cE5mG',
    'Demo User Two',
    'user'
);

-- -------------------------------------
-- PROJECTS
-- -------------------------------------

INSERT INTO projects (
    id, tenant_id, name, description, status, created_by
) VALUES
(
    '66666666-6666-6666-6666-666666666666',
    '11111111-1111-1111-1111-111111111111',
    'Project Alpha',
    'First demo project',
    'active',
    '33333333-3333-3333-3333-333333333333'
),
(
    '77777777-7777-7777-7777-777777777777',
    '11111111-1111-1111-1111-111111111111',
    'Project Beta',
    'Second demo project',
    'active',
    '33333333-3333-3333-3333-333333333333'
);

-- -------------------------------------
-- TASKS
-- -------------------------------------

INSERT INTO tasks (
    id, project_id, tenant_id, title, description, status, priority, assigned_to, due_date
) VALUES
(
    '88888888-8888-8888-8888-888888888888',
    '66666666-6666-6666-6666-666666666666',
    '11111111-1111-1111-1111-111111111111',
    'Design UI',
    'Create initial UI design',
    'todo',
    'high',
    '44444444-4444-4444-4444-444444444444',
    '2024-07-01'
),
(
    '99999999-9999-9999-9999-999999999999',
    '66666666-6666-6666-6666-666666666666',
    '11111111-1111-1111-1111-111111111111',
    'Setup Backend',
    'Initialize backend project',
    'in_progress',
    'medium',
    '33333333-3333-3333-3333-333333333333',
    '2024-07-05'
),
(
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '77777777-7777-7777-7777-777777777777',
    '11111111-1111-1111-1111-111111111111',
    'Create Database',
    'Design database schema',
    'completed',
    'high',
    NULL,
    '2024-06-25'
),
(
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    '77777777-7777-7777-7777-777777777777',
    '11111111-1111-1111-1111-111111111111',
    'Write Tests',
    'Add unit tests',
    'todo',
    'low',
    '55555555-5555-5555-5555-555555555555',
    '2024-07-10'
),
(
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    '77777777-7777-7777-7777-777777777777',
    '11111111-1111-1111-1111-111111111111',
    'Deploy App',
    'Prepare deployment',
    'todo',
    'medium',
    NULL,
    '2024-07-15'
);

-- -------------------------------------
-- AUDIT LOGS (OPTIONAL INITIAL ENTRY)
-- -------------------------------------

INSERT INTO audit_logs (
    id, tenant_id, user_id, action, entity_type, entity_id
) VALUES (
    uuid_generate_v4(),
    '11111111-1111-1111-1111-111111111111',
    '33333333-3333-3333-3333-333333333333',
    'SEED_DATA_INSERT',
    'system',
    NULL
);
