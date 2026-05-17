// routes/projects.js
const express = require('express');
const router = express.Router();
const { getPool, getDBType } = require('../config/database');
const Project = require('../models/Project');

// Helper: validate category
const VALID_CATEGORIES = ['web', 'mobile', 'api', 'other'];

// ===========================
// GET /api/projects
// List all projects (with optional filter)
// ===========================
router.get('/', async (req, res, next) => {
  try {
    const { category, featured } = req.query;

    if (getDBType() === 'mongodb') {
      const filter = {};
      if (category && VALID_CATEGORIES.includes(category)) filter.category = category;
      if (featured === 'true') filter.featured = true;
      const projects = await Project.find(filter).sort({ year: -1, createdAt: -1 });
      return res.json(projects);
    }

    // PostgreSQL
    let query = 'SELECT * FROM projects';
    const params = [];
    const conditions = [];

    if (category && VALID_CATEGORIES.includes(category)) {
      conditions.push(`category = $${params.length + 1}`);
      params.push(category);
    }
    if (featured === 'true') {
      conditions.push(`featured = true`);
    }
    if (conditions.length) query += ` WHERE ${conditions.join(' AND ')}`;
    query += ' ORDER BY year DESC, created_at DESC';

    const { rows } = await getPool().query(query, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// ===========================
// GET /api/projects/:id
// ===========================
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (getDBType() === 'mongodb') {
      const project = await Project.findById(id);
      if (!project) return res.status(404).json({ error: 'Project not found' });
      return res.json(project);
    }

    const { rows } = await getPool().query('SELECT * FROM projects WHERE id = $1', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Project not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// ===========================
// POST /api/projects
// Create a project (protected — add auth middleware in production)
// ===========================
router.post('/', async (req, res, next) => {
  try {
    const { title, description, category, tags, github_url, demo_url, year, featured } = req.body;

    // Basic validation
    if (!title || !description) {
      return res.status(400).json({ error: 'title and description are required' });
    }
    if (category && !VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: `category must be one of: ${VALID_CATEGORIES.join(', ')}` });
    }

    if (getDBType() === 'mongodb') {
      const project = await Project.create({ title, description, category, tags, github_url, demo_url, year, featured });
      return res.status(201).json(project);
    }

    const { rows } = await getPool().query(
      `INSERT INTO projects (title, description, category, tags, github_url, demo_url, year, featured)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [title, description, category || 'web', tags || [], github_url, demo_url, year || new Date().getFullYear(), featured || false]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// ===========================
// PUT /api/projects/:id
// ===========================
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, category, tags, github_url, demo_url, year, featured } = req.body;

    if (getDBType() === 'mongodb') {
      const project = await Project.findByIdAndUpdate(
        id,
        { title, description, category, tags, github_url, demo_url, year, featured, updatedAt: new Date() },
        { new: true, runValidators: true }
      );
      if (!project) return res.status(404).json({ error: 'Project not found' });
      return res.json(project);
    }

    const { rows } = await getPool().query(
      `UPDATE projects SET title=$1, description=$2, category=$3, tags=$4,
       github_url=$5, demo_url=$6, year=$7, featured=$8, updated_at=NOW()
       WHERE id=$9 RETURNING *`,
      [title, description, category, tags, github_url, demo_url, year, featured, id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Project not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// ===========================
// DELETE /api/projects/:id
// ===========================
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (getDBType() === 'mongodb') {
      const project = await Project.findByIdAndDelete(id);
      if (!project) return res.status(404).json({ error: 'Project not found' });
      return res.json({ success: true });
    }

    const { rowCount } = await getPool().query('DELETE FROM projects WHERE id = $1', [id]);
    if (!rowCount) return res.status(404).json({ error: 'Project not found' });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
