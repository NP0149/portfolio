/* ===========================
   app.js — Portfolio Frontend
=========================== */

const API_BASE = 'http://localhost:5000/api';

// ===========================
// SKILLS DATA
// ===========================
const SKILLS = [
  { name: 'React.js', icon: '⚛️', level: 'Advanced' },
  { name: 'Node.js', icon: '🟢', level: 'Advanced' },
  { name: 'PostgreSQL', icon: '🐘', level: 'Intermediate' },
  { name: 'MongoDB', icon: '🍃', level: 'Intermediate' },
  { name: 'Express.js', icon: '🚂', level: 'Advanced' },
  { name: 'TypeScript', icon: '🔷', level: 'Advanced' },
  { name: 'Docker', icon: '🐳', level: 'Intermediate' },
  { name: 'AWS', icon: '☁️', level: 'Beginner' },
  { name: 'Python', icon: '🐍', level: 'Intermediate' },
  { name: 'GraphQL', icon: '🔗', level: 'Intermediate' },
  { name: 'Redis', icon: '🔴', level: 'Beginner' },
  { name: 'Git', icon: '🌿', level: 'Advanced' },
];

// ===========================
// NAVIGATION SCROLL EFFECT
// ===========================
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
});

function scrollToSection(id) {
  document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}

// ===========================
// RENDER SKILLS
// ===========================
function renderSkills() {
  const grid = document.getElementById('skills-grid');
  grid.innerHTML = SKILLS.map((skill, i) => `
    <div class="skill-card" style="animation-delay:${i * 0.05}s">
      <div class="skill-card__icon">${skill.icon}</div>
      <div class="skill-card__name">${skill.name}</div>
      <div class="skill-card__level">${skill.level}</div>
    </div>
  `).join('');
}

// ===========================
// FETCH & RENDER PROJECTS
// ===========================
let allProjects = [];
let activeFilter = 'all';

async function fetchProjects() {
  const grid = document.getElementById('projects-grid');
  try {
    const res = await fetch(`${API_BASE}/projects`);
    if (!res.ok) throw new Error('Server error');
    allProjects = await res.json();
    document.getElementById('project-count').textContent = allProjects.length + '+';
    renderProjects(allProjects);
  } catch (err) {
    // Fallback to demo data if backend not running
    allProjects = getDemoProjects();
    document.getElementById('project-count').textContent = allProjects.length + '+';
    renderProjects(allProjects);
  }
}

function getDemoProjects() {
  return [
    {
      id: 1, title: 'ShopFlow', category: 'web',
      description: 'A full-stack e-commerce platform with real-time inventory, Stripe payments, and admin dashboard.',
      tags: ['React', 'Node.js', 'PostgreSQL', 'Stripe'],
      github: 'https://github.com', demo: 'https://example.com',
      year: 2024
    },
    {
      id: 2, title: 'TaskMate API', category: 'api',
      description: 'RESTful task management API with JWT auth, role-based access, and rate limiting. Fully documented.',
      tags: ['Express.js', 'MongoDB', 'JWT', 'Redis'],
      github: 'https://github.com', demo: null,
      year: 2024
    },
    {
      id: 3, title: 'MoodTrack', category: 'mobile',
      description: 'A React Native wellness app with mood logging, insights charts, and daily reminders.',
      tags: ['React Native', 'Firebase', 'Expo'],
      github: 'https://github.com', demo: 'https://example.com',
      year: 2023
    },
    {
      id: 4, title: 'DevBoard', category: 'web',
      description: 'Developer analytics dashboard showing GitHub stats, contribution graphs, and open source activity.',
      tags: ['React', 'D3.js', 'GitHub API'],
      github: 'https://github.com', demo: 'https://example.com',
      year: 2023
    },
    {
      id: 5, title: 'ChatSync', category: 'api',
      description: 'Real-time chat microservice using WebSockets with message persistence and group rooms.',
      tags: ['Node.js', 'Socket.io', 'MongoDB'],
      github: 'https://github.com', demo: null,
      year: 2023
    },
    {
      id: 6, title: 'FitPulse', category: 'mobile',
      description: 'Workout tracking mobile app with custom exercise library, progress photos, and PR tracking.',
      tags: ['React Native', 'SQLite', 'Expo'],
      github: 'https://github.com', demo: null,
      year: 2022
    },
  ];
}

function renderProjects(projects) {
  const grid = document.getElementById('projects-grid');
  const filtered = activeFilter === 'all'
    ? projects
    : projects.filter(p => p.category === activeFilter);

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="loading-state"><p>No projects in this category yet.</p></div>`;
    return;
  }

  grid.innerHTML = filtered.map((p, i) => `
    <div class="project-card" 
         style="animation-delay:${i * 0.08}s"
         onclick="openModal(${p.id})">
      <div class="project-card__image">
        <div class="project-card__image-placeholder">${p.title.substring(0,2).toUpperCase()}</div>
      </div>
      <div class="project-card__body">
        <div class="project-card__tags">
          ${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}
        </div>
        <h3 class="project-card__title">${p.title}</h3>
        <p class="project-card__desc">${p.description}</p>
        <div class="project-card__footer">
          <div class="project-card__links">
            <a href="${p.github}" target="_blank" onclick="event.stopPropagation()">GitHub ↗</a>
            ${p.demo ? `<a href="${p.demo}" target="_blank" onclick="event.stopPropagation()">Live Demo ↗</a>` : ''}
          </div>
          <span class="project-card__arrow">↗</span>
        </div>
      </div>
    </div>
  `).join('');
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    renderProjects(allProjects);
  });
});

// ===========================
// MODAL
// ===========================
function openModal(projectId) {
  const project = allProjects.find(p => p.id === projectId);
  if (!project) return;

  const modal = document.getElementById('project-modal');
  const content = document.getElementById('modal-content');

  content.innerHTML = `
    <div class="modal-tags">${project.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
    <h2>${project.title}</h2>
    <p style="font-size:0.7rem;color:var(--text-dim);letter-spacing:0.1em;text-transform:uppercase;margin-bottom:1rem">${project.category} · ${project.year}</p>
    <p>${project.description}</p>
    <p>This project was built to solve a real-world problem. It features clean architecture, thorough testing, and is deployed using modern DevOps practices.</p>
    <div class="modal-links">
      <a href="${project.github}" target="_blank" class="btn btn--ghost">View on GitHub</a>
      ${project.demo ? `<a href="${project.demo}" target="_blank" class="btn btn--primary">Live Demo</a>` : ''}
    </div>
  `;

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('project-modal').classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ===========================
// CONTACT FORM
// ===========================
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');

contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formStatus.className = 'form-status';
  formStatus.style.display = 'none';

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();

  if (!name || !email || !message) {
    showFormStatus('error', 'Please fill in all fields.');
    return;
  }

  submitBtn.textContent = 'Sending…';
  submitBtn.disabled = true;

  try {
    const res = await fetch(`${API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message }),
    });

    if (!res.ok) throw new Error('Failed');
    showFormStatus('success', '✓ Message sent! I\'ll get back to you soon.');
    contactForm.reset();
  } catch {
    // Simulate success in demo mode
    setTimeout(() => {
      showFormStatus('success', '✓ Message received! (Demo mode — backend not connected)');
      contactForm.reset();
    }, 800);
  } finally {
    submitBtn.textContent = 'Send Message';
    submitBtn.disabled = false;
  }
});

function showFormStatus(type, message) {
  formStatus.className = `form-status ${type}`;
  formStatus.textContent = message;
}

// ===========================
// INTERSECTION OBSERVER (Animations)
// ===========================
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

// Observe sections for entrance animations
document.querySelectorAll('.section').forEach(section => {
  observer.observe(section);
});

// ===========================
// CV DOWNLOAD (placeholder)
// ===========================
document.getElementById('download-cv').addEventListener('click', (e) => {
  e.preventDefault();
  // In production, link to actual CV PDF
  alert('CV download would trigger here. Add your PDF to /frontend/assets/cv.pdf');
});

// ===========================
// INIT
// ===========================
document.addEventListener('DOMContentLoaded', () => {
  renderSkills();
  fetchProjects();
});
