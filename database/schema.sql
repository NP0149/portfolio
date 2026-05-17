-- ===========================
-- database/schema.sql
-- Run this to manually initialize your PostgreSQL database
-- Usage: psql -U postgres -f database/schema.sql
-- ===========================

-- Create database (run separately if needed)
-- CREATE DATABASE portfolio_db;

-- Connect to portfolio_db before running the rest
-- \c portfolio_db

-- ===========================
-- PROJECTS TABLE
-- ===========================
CREATE TABLE IF NOT EXISTS projects (
    id          SERIAL PRIMARY KEY,
    title       VARCHAR(100)    NOT NULL,
    description TEXT            NOT NULL,
    category    VARCHAR(50)     NOT NULL DEFAULT 'web'
                CHECK (category IN ('web', 'mobile', 'api', 'other')),
    tags        TEXT[]          DEFAULT '{}',
    github_url  VARCHAR(255),
    demo_url    VARCHAR(255),
    year        INTEGER         DEFAULT EXTRACT(YEAR FROM NOW()),
    featured    BOOLEAN         DEFAULT FALSE,
    created_at  TIMESTAMPTZ     DEFAULT NOW(),
    updated_at  TIMESTAMPTZ     DEFAULT NOW()
);

-- Index for fast category filtering
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(featured);

-- ===========================
-- CONTACTS TABLE
-- ===========================
CREATE TABLE IF NOT EXISTS contacts (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100)    NOT NULL,
    email       VARCHAR(150)    NOT NULL,
    message     TEXT            NOT NULL,
    ip_address  VARCHAR(45),
    read        BOOLEAN         DEFAULT FALSE,
    created_at  TIMESTAMPTZ     DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contacts_read ON contacts(read);
CREATE INDEX IF NOT EXISTS idx_contacts_email ON contacts(email);

-- ===========================
-- AUTO-UPDATE updated_at
-- ===========================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_projects_updated_at
    BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- ===========================
-- SEED DEMO PROJECTS
-- ===========================
INSERT INTO projects (title, description, category, tags, github_url, demo_url, year, featured) VALUES
  ('ShopFlow',
   'A full-stack e-commerce platform with real-time inventory, Stripe payments, and an admin dashboard.',
   'web', ARRAY['React', 'Node.js', 'PostgreSQL', 'Stripe'],
   'https://github.com', 'https://example.com', 2024, TRUE),

  ('TaskMate API',
   'RESTful task management API with JWT auth, role-based access control, and Redis rate limiting.',
   'api', ARRAY['Express.js', 'MongoDB', 'JWT', 'Redis'],
   'https://github.com', NULL, 2024, FALSE),

  ('MoodTrack',
   'React Native wellness app with mood logging, insights charts, and daily reminders.',
   'mobile', ARRAY['React Native', 'Firebase', 'Expo'],
   'https://github.com', 'https://example.com', 2023, TRUE),

  ('DevBoard',
   'Developer analytics dashboard showing GitHub stats, contribution graphs, and open source activity.',
   'web', ARRAY['React', 'D3.js', 'GitHub API'],
   'https://github.com', 'https://example.com', 2023, FALSE),

  ('ChatSync',
   'Real-time chat microservice using WebSockets with message persistence and group rooms.',
   'api', ARRAY['Node.js', 'Socket.io', 'MongoDB'],
   'https://github.com', NULL, 2023, FALSE),

  ('FitPulse',
   'Workout tracking mobile app with custom exercise library, progress photos, and PR tracking.',
   'mobile', ARRAY['React Native', 'SQLite', 'Expo'],
   'https://github.com', NULL, 2022, FALSE)
ON CONFLICT DO NOTHING;

-- ===========================
-- Verify
-- ===========================
SELECT 'Schema created successfully' AS status;
SELECT COUNT(*) AS project_count FROM projects;
