// ===========================
// config/database.js
// Supports PostgreSQL (default) or MongoDB
// ===========================

const { Pool } = require('pg');
const mongoose = require('mongoose');

const DB_TYPE = process.env.DB_TYPE || 'postgres'; // 'postgres' | 'mongodb'

// ===========================
// PostgreSQL Setup
// ===========================
let pool;

const createPostgresPool = () => {
  return new Pool({
    host: process.env.PG_HOST || 'localhost',
    port: process.env.PG_PORT || 5432,
    database: process.env.PG_DATABASE || 'portfolio_db',
    user: process.env.PG_USER || 'postgres',
    password: process.env.PG_PASSWORD || '',
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });
};

const initPostgresTables = async (pool) => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        title VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(50) NOT NULL DEFAULT 'web',
        tags TEXT[] DEFAULT '{}',
        github_url VARCHAR(255),
        demo_url VARCHAR(255),
        year INTEGER DEFAULT EXTRACT(YEAR FROM NOW()),
        featured BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS contacts (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL,
        message TEXT NOT NULL,
        ip_address VARCHAR(45),
        read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // Seed demo projects if table is empty
    const { rows } = await client.query('SELECT COUNT(*) FROM projects');
    if (parseInt(rows[0].count) === 0) {
      await seedDemoProjects(client);
    }

    console.log('✅ PostgreSQL tables ready');
  } finally {
    client.release();
  }
};

const seedDemoProjects = async (client) => {
  const projects = [
    {
      title: 'ShopFlow', category: 'web',
      description: 'A full-stack e-commerce platform with real-time inventory, Stripe payments, and admin dashboard.',
      tags: ['React', 'Node.js', 'PostgreSQL', 'Stripe'],
      github: 'https://github.com', demo: 'https://example.com', year: 2024, featured: true,
    },
    {
      title: 'TaskMate API', category: 'api',
      description: 'RESTful task management API with JWT auth, role-based access control, and Redis rate limiting.',
      tags: ['Express.js', 'MongoDB', 'JWT', 'Redis'],
      github: 'https://github.com', demo: null, year: 2024, featured: false,
    },
    {
      title: 'MoodTrack', category: 'mobile',
      description: 'React Native wellness app with mood logging, insights charts, and daily reminders.',
      tags: ['React Native', 'Firebase', 'Expo'],
      github: 'https://github.com', demo: 'https://example.com', year: 2023, featured: true,
    },
    {
      title: 'DevBoard', category: 'web',
      description: 'Developer analytics dashboard showing GitHub stats, contribution graphs, and activity.',
      tags: ['React', 'D3.js', 'GitHub API'],
      github: 'https://github.com', demo: 'https://example.com', year: 2023, featured: false,
    },
    {
      title: 'ChatSync', category: 'api',
      description: 'Real-time chat microservice using WebSockets with message persistence and group rooms.',
      tags: ['Node.js', 'Socket.io', 'MongoDB'],
      github: 'https://github.com', demo: null, year: 2023, featured: false,
    },
    {
      title: 'FitPulse', category: 'mobile',
      description: 'Workout tracking mobile app with custom exercise library and PR tracking.',
      tags: ['React Native', 'SQLite', 'Expo'],
      github: 'https://github.com', demo: null, year: 2022, featured: false,
    },
  ];

  for (const p of projects) {
    await client.query(
      `INSERT INTO projects (title, description, category, tags, github_url, demo_url, year, featured)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [p.title, p.description, p.category, p.tags, p.github, p.demo, p.year, p.featured]
    );
  }
  console.log('🌱 Demo projects seeded');
};

// ===========================
// MongoDB Setup
// ===========================
const connectMongoDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/portfolio_db', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log('✅ MongoDB connected');
};

// ===========================
// UNIFIED CONNECT
// ===========================
const connectDB = async () => {
  if (DB_TYPE === 'mongodb') {
    await connectMongoDB();
  } else {
    pool = createPostgresPool();
    await initPostgresTables(pool);
    console.log('✅ PostgreSQL connected');
  }
};

const getPool = () => pool;
const getDBType = () => DB_TYPE;

module.exports = { connectDB, getPool, getDBType };
