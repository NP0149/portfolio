// models/Contact.js — MongoDB Schema
const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: {
    type: String, required: true, trim: true, lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
  },
  message: { type: String, required: true, minlength: 10 },
  ip_address: { type: String },
  read: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Contact', contactSchema);
