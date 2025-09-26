// Smooth scroll to section and active link handling
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) {
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - 40,
      behavior: 'smooth'
    });
  }
}

// Hamburger toggle logic
function toggleSidebar(show) {
  const sidebar = document.querySelector('.sidebar');
  const hamburger = document.getElementById('hamburger-btn');
  if (!sidebar) return;
  if (show === undefined) {
    sidebar.classList.toggle('sidebar-open');
    if (hamburger) hamburger.classList.toggle('open');
    if (window.innerWidth >= 1218) {
      document.body.classList.toggle('sidebar-open-state', sidebar.classList.contains('sidebar-open'));
    }
  } else if (show) {
    sidebar.classList.add('sidebar-open');
    if (hamburger) hamburger.classList.add('open');
    if (window.innerWidth >= 1218) {
      document.body.classList.add('sidebar-open-state');
    }
  } else {
    sidebar.classList.remove('sidebar-open');
    if (hamburger) hamburger.classList.remove('open');
    if (window.innerWidth >= 1218) {
      document.body.classList.remove('sidebar-open-state');
    }
  }
}

  document.addEventListener('click', function(e) {
    if (e.target.closest('#hamburger-btn')) toggleSidebar();
  const link = e.target.closest('.sidebar-link');
  const smooth = e.target.closest('.smooth-link');
  if (link) {
    if (window.innerWidth <= 1217) toggleSidebar(false);
    e.preventDefault();
    const id = link.getAttribute('data-section') || link.getAttribute('href')?.replace('#','');
    if (id) scrollToSection(id);
  }
  if (smooth) {
    e.preventDefault();
    const href = smooth.getAttribute('href');
    if (href && href.startsWith('#')) scrollToSection(href.slice(1));
  }
});

function updateActiveSidebar() {
  const scrollY = window.scrollY;
  const pageSections = Array.from(document.querySelectorAll('main .section'));
  let current = pageSections.length ? pageSections[0].id : '';
  for (const el of pageSections) {
    if (el.offsetTop - 80 <= scrollY) current = el.id;
  }
  document.querySelectorAll('.sidebar-link').forEach(link => {
    const id = link.getAttribute('data-section') || link.getAttribute('href')?.replace('#','');
    link.classList.toggle('active', id === current);
    const arrow = link.querySelector('.sidebar-arrow');
    if (arrow) arrow.style.opacity = link.classList.contains('active') ? '1' : '0';
  });
}
window.addEventListener('scroll', updateActiveSidebar);
window.addEventListener('load', updateActiveSidebar);


// Hide sidebar by default on small screens
function handleSidebarOnResize() {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;
  const isDesktop = window.innerWidth >= 1218;
  if (isDesktop) {
    sidebar.classList.add('sidebar-open');
    document.body.classList.add('sidebar-open-state');
  } else {
    sidebar.classList.remove('sidebar-open');
    document.body.classList.remove('sidebar-open-state');
  }
}
window.addEventListener('resize', handleSidebarOnResize);
window.addEventListener('load', handleSidebarOnResize);

// No navbar sticky needed; sidebar layout only

// Animation on scroll (keep previous)
function revealOnScroll() {
  const reveals = document.querySelectorAll('.fade-in, .slide-up');
  const windowHeight = window.innerHeight;
  reveals.forEach(el => {
    const top = el.getBoundingClientRect().top;
    if (top < windowHeight - 60) {
      el.style.animationPlayState = 'running';
    }
  });
}
window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load', revealOnScroll);

// Education timeline progress
function updateEduProgress() {
  const timeline = document.querySelector('#education .edu-timeline');
  if (!timeline) return;
  const rect = timeline.getBoundingClientRect();
  const viewport = window.innerHeight;
  // Calculate how much of the timeline is in view
  const total = rect.height;
  const visibleTop = Math.max(0, viewport - Math.max(0, rect.bottom));
  const start = Math.min(viewport, Math.max(0, -rect.top));
  const progressPx = Math.min(total, Math.max(0, start + visibleTop));
  const progress = (progressPx / total) * 100;
  timeline.style.setProperty('--eduProgress', progress + '%');
}
window.addEventListener('scroll', updateEduProgress);
window.addEventListener('load', updateEduProgress);

// Experience timeline progress
function updateExpProgress() {
  const timeline = document.querySelector('#experience .exp-timeline');
  if (!timeline) return;
  const rect = timeline.getBoundingClientRect();
  const viewport = window.innerHeight;
  const total = rect.height;
  const visibleTop = Math.max(0, viewport - Math.max(0, rect.bottom));
  const start = Math.min(viewport, Math.max(0, -rect.top));
  const progressPx = Math.min(total, Math.max(0, start + visibleTop));
  const progress = (progressPx / total) * 100;
  timeline.style.setProperty('--expProgress', progress + '%');
}
window.addEventListener('scroll', updateExpProgress);
window.addEventListener('load', updateExpProgress);
// Touch/click ripple effect (keep previous)
function createRipple(event) {
  const el = event.currentTarget;
  const circle = document.createElement('span');
  circle.classList.add('ripple');
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  circle.style.width = circle.style.height = size + 'px';
  circle.style.left = (event.clientX - rect.left - size/2) + 'px';
  circle.style.top = (event.clientY - rect.top - size/2) + 'px';
  el.appendChild(circle);
  circle.addEventListener('animationend', () => circle.remove());
}
function bindRipples() {
  document.querySelectorAll('.touch-anim').forEach(el => {
    el.addEventListener('mousedown', createRipple);
    el.addEventListener('touchstart', function(e) {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        createRipple({
          currentTarget: el,
          clientX: touch.clientX,
          clientY: touch.clientY
        });
      }
    }, {passive: true});
  });
}
window.addEventListener('load', bindRipples);
window.addEventListener('load', revealOnScroll);
window.addEventListener('load', updateActiveSidebar);

// Start hero entrance animations on full load
window.addEventListener('load', function() {
  document.body.classList.add('animate');
  // Observe sections for scroll-in animations
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-scroll-animate]').forEach(sec => observer.observe(sec));

  // Slide-by-card carousels (achievements & certifications)
  function startCardSlider(selector, intervalMs) {
    const track = document.querySelector(selector);
    if (!track) return;
    let isSliding = false;
    function getStepWidth() {
      const first = track.children[0];
      if (!first) return 0;
      const rect = first.getBoundingClientRect();
      return rect.width + 16; // include the gap set in CSS
    }
    function slideOnce() {
      if (isSliding || track.children.length === 0) return;
      isSliding = true;
      const step = getStepWidth();
      track.style.transition = 'transform 450ms ease';
      track.style.transform = `translateX(${-step}px)`;
      const onEnd = () => {
        track.removeEventListener('transitionend', onEnd);
        track.style.transition = 'none';
        // Move first card to the end to create a circular carousel
        if (track.firstElementChild) track.appendChild(track.firstElementChild);
        // Reset without visual jump
        track.style.transform = 'translateX(0)';
        // Allow next slide
        isSliding = false;
      };
      track.addEventListener('transitionend', onEnd);
    }
    setInterval(slideOnce, intervalMs);
  }
  startCardSlider('#achievements .carousel-track', 2200);
  startCardSlider('#certifications .carousel-track', 2600);
});

// Contact form demo handler (keep previous)
document.addEventListener('submit', function(e) {
  if (e.target && e.target.id === 'contact-form') {
    e.preventDefault();
    alert('Thank you for reaching out! I will get back to you soon.');
    e.target.reset();
  }
});

// --- Project Details Modal (SweetAlert2) ---
function showProjectDetailsModal({ imageUrl, name, description, features, stack, liveDemoUrl, githubUrl }) {
  // Pastel color classes for stack chips
  const pastelClasses = [
    'chip-pastel1',
    'chip-pastel2',
    'chip-pastel3',
    'chip-pastel4',
    'chip-pastel5',
    'chip-pastel6'
  ];
  Swal.fire({
    title: '',
    html: `
      <div class="project-modal">
        <div style="display: flex; flex-direction: column; align-items: center;">
          <img src="${imageUrl}" alt="${name}" style="margin-bottom: 18px;" />
          <br>
          <div style="width:100%; text-align:left; margin-bottom: 0;">
            <strong>Stack Used:</strong>
            <div class="chips" style="margin: 6px 0 0 0;">
              ${stack.map((s, i) => `<span class="chip ${pastelClasses[i % pastelClasses.length]}">${s}</span>`).join('')}
            </div>
          </div><br>
          <div class="actions" style="justify-content: center; margin-bottom: 14px;">
            <a href="${liveDemoUrl}" target="_blank" class="btn" style="margin-right:8px;">Live Demo</a>
            <a href="https://github.com/varsha-shaji/Online-Bakery-Shop-PHP_MySQL-full-project-" target="_blank" class="btn btn-outline">GitHub Code</a>
          </div>
          
        </div>
        <div style="text-align: left;">
          <h3 style="margin-top:0;">${name}</h3>
          <p style="margin-bottom: 12px;">${description}</p>
          <div><strong>Features:</strong>
            <ul style="margin: 4px 0 12px 18px; padding: 0; color: #4a6fa1; text-align: left;">
              ${features.map(f => `<li style='margin-bottom:4px;'>${f}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    `,
    showCloseButton: true,
    showConfirmButton: false,
    width: 700,
    customClass: {
      popup: 'project-popup'
    }
  });
}

// Event delegation for project details buttons

document.addEventListener('click', function(e) {
  const detailsBtn = e.target.closest('.project-actions [data-action="details"]');
  if (detailsBtn) {
    e.preventDefault();
    const card = detailsBtn.closest('.project-card');
    if (!card) return;
    const data = card.getAttribute('data-project');
    let project;
    try {
      project = JSON.parse(data);
    } catch {
      return;
    }
    // Get image from .thumb img
    const img = card.querySelector('.thumb img');
    const imageUrl = img ? img.src : '';
    showProjectDetailsModal({
      imageUrl,
      name: project.title || '',
      description: project.desc || '',
      features: project.features || [],
      stack: project.stack || [],
      liveDemoUrl: project.demo || '#',
      githubUrl: project.github || '#'
    });
  }
});
