// models/Project.js — MongoDB Schema
const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true },
  category: { type: String, enum: ['web', 'mobile', 'api', 'other'], default: 'web' },
  tags: [{ type: String }],
  github_url: { type: String },
  demo_url: { type: String },
  year: { type: Number, default: () => new Date().getFullYear() },
  featured: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
