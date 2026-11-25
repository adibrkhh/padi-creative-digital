-- Least-privilege runtime access to Payload's auth tables (A01).
-- Payload login writes failed-attempt counters and session rows, and it saves
-- user documents with INSERT ... ON CONFLICT DO UPDATE, so the runtime role
-- needs INSERT and UPDATE on `users`. Creating accounts stays restricted by the
-- application (Payload access requires users.manage; F04c). The runtime role
-- can never delete or truncate accounts at the database level.
-- Run as the schema owner (e.g. padi_migrator) after migrations.
-- `:runtime_role` is replaced by the caller (psql: -v runtime_role=padi_runtime).
REVOKE DELETE, TRUNCATE ON users FROM :runtime_role;
GRANT SELECT, INSERT, UPDATE ON users TO :runtime_role;
REVOKE TRUNCATE ON users_sessions FROM :runtime_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON users_sessions TO :runtime_role;
