(function () {
  const cfg = window.CONFIG;
  document.documentElement.style.setProperty("--accent", cfg.accentColor);
  document.title = `${cfg.firstName} ${cfg.lastName} — Portfolio`;

  // Populate Text from config.js
  document.getElementById("loader-name").textContent = `${cfg.firstName} ${cfg.lastName}`;
  document.getElementById("nav-brand").textContent = `${cfg.firstName} ${cfg.lastName}`;
  document.getElementById("intro-first").textContent = cfg.firstName;
  document.getElementById("intro-last").textContent = cfg.lastName;
  document.getElementById("intro-role").textContent = cfg.role;
  document.getElementById("intro-status").textContent = cfg.cityStatus;

  document.getElementById("about-title").textContent = cfg.aboutTitle;
  document.getElementById("about-bio").textContent = cfg.aboutBio;
  const statsContainer = document.getElementById("about-stats");
  cfg.stats.forEach((s) => {
    statsContainer.innerHTML += `<div><div class="stat-val">${s.value}</div><div class="stat-lbl">${s.label}</div></div>`;
  });

  const workContainer = document.getElementById("work-cards");
  cfg.projects.forEach((p) => {
    workContainer.innerHTML += `
      <div class="work-card">
        <h3>${p.title}</h3>
        <div class="work-tech">${p.tech}</div>
        <p class="work-desc">${p.description}</p>
        <a class="work-link" href="${p.link}" target="_blank">View Project →</a>
      </div>`;
  });

  const skillsContainer = document.getElementById("skills-chips");
  cfg.skills.forEach((skill, idx) => {
    const chip = document.createElement("span");
    chip.className = "skill-chip";
    chip.style.transitionDelay = `${idx * 0.04}s`;
    chip.textContent = skill;
    skillsContainer.appendChild(chip);
  });

  document.getElementById("res-exp-role").textContent = cfg.experience.role;
  document.getElementById("res-exp-sub").textContent = `${cfg.experience.company} · ${cfg.experience.period}`;
  document.getElementById("res-edu-deg").textContent = cfg.education.degree;
  document.getElementById("res-edu-sub").textContent = `${cfg.education.institution} · ${cfg.education.period}`;
  document.getElementById("res-download").href = cfg.resumePdfUrl;

  document.getElementById("contact-heading").textContent = cfg.contactHeading;
  const emailEl = document.getElementById("contact-email");
  emailEl.textContent = cfg.email;
  emailEl.href = `mailto:${cfg.email}`;

  const socialsContainer = document.getElementById("contact-socials");
  cfg.socials.forEach((s) => {
    socialsContainer.innerHTML += `<a href="${s.url}" target="_blank">${s.label} ↗</a>`;
  });

  // Timeline Segments calibrated to your uploaded 18.8s video
  // h = viewport heights of scroll distance; t = [startSec, endSec] (equal values = hold)
  const SEGMENTS = [
    { id: "intro",   t: [0.0, 0.0],   h: 1.2 },
    { id: null,      t: [0.0, 6.0],   h: 1.5 }, // Walks forward into close-up
    { id: "about",   t: [6.0, 6.0],   h: 1.4 }, // Hold on close-up
    { id: null,      t: [6.0, 11.2],  h: 1.4 }, // Sits down & desk enters
    { id: "skills",  t: [11.2, 11.2], h: 1.3 }, // Hold while looking at desk
    { id: null,      t: [11.2, 14.2], h: 1.0 }, // Starts typing at laptop
    { id: "work",    t: [14.2, 14.2], h: 1.6 }, // Hold while typing at laptop
    { id: null,      t: [14.2, 16.8], h: 1.0 }, // Reaches up and pulls down
    { id: "resume",  t: [16.8, 16.8], h: 1.5 }, // Hold on pull-down pose
    { id: null,      t: [16.8, 18.3], h: 0.9 }, // Lowers hands and waves
    { id: "contact", t: [18.3, 18.3], h: 1.6 }  // Hold on wave
  ];

  // Build Scroll Track
  const track = document.getElementById("scroll-track");
  let totalVH = 0;
  const sectionScrollTargets = {};

  SEGMENTS.forEach((seg) => {
    const startVH = totalVH;
    totalVH += seg.h;
    if (seg.id) {
      sectionScrollTargets[seg.id] = startVH + seg.h * 0.5;
    }
  });
  track.style.height = `${totalVH * 100}vh`;

  // Navigation Click Smooth Scroll
  document.querySelectorAll(".nav-links button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetVH = sectionScrollTargets[btn.dataset.target];
      if (targetVH !== undefined) {
        window.scrollTo({
          top: (targetVH / totalVH) * (document.body.scrollHeight - window.innerHeight),
          behavior: "smooth"
        });
      }
    });
  });

  // Load Video via Blob for Smooth Seeking
  const video = document.getElementById("hero-video");
  const loader = document.getElementById("loader");
  const loaderBar = document.getElementById("loader-bar");
  const loaderPercent = document.getElementById("loader-percent");
  const videoUrl = "media/film.mp4";

  function hideLoader() {
    loader.classList.add("hidden");
  }

  fetch(videoUrl)
    .then((res) => {
      if (!res.ok) throw new Error("Fallback to direct src");
      const contentLength = res.headers.get("content-length");
      const total = contentLength ? parseInt(contentLength, 10) : 0;
      let loaded = 0;
      const reader = res.body.getReader();
      const chunks = [];

      function pump() {
        return reader.read().then(({ done, value }) => {
          if (done) {
            const blob = new Blob(chunks, { type: "video/mp4" });
            video.src = URL.createObjectURL(blob);
            video.addEventListener("loadeddata", hideLoader, { once: true });
            return;
          }
          chunks.push(value);
          loaded += value.byteLength;
          if (total) {
            const pct = Math.min(100, Math.round((loaded / total) * 100));
            loaderBar.style.width = `${pct}%`;
            loaderPercent.textContent = `${pct}%`;
          }
          return pump();
        });
      }
      return pump();
    })
    .catch(() => {
      video.src = videoUrl;
      video.addEventListener("loadeddata", hideLoader, { once: true });
    });

  // Safety fallback so loader never gets stuck
  setTimeout(hideLoader, 8000);

  // iOS touch unlock
  window.addEventListener("touchstart", () => {
    video.play().then(() => video.pause()).catch(() => {});
  }, { once: true });

  // Scroll & Animation Loop
  let targetTime = 0;
  let currentTime = 0;
  const videoWrapper = document.getElementById("video-wrapper");
  const progressBar = document.getElementById("scroll-progress");
  const scrollHint = document.querySelector(".scroll-hint");
  const panels = {
    intro: document.getElementById("panel-intro"),
    about: document.getElementById("panel-about"),
    skills: document.getElementById("panel-skills"),
    work: document.getElementById("panel-work"),
    resume: document.getElementById("panel-resume"),
    contact: document.getElementById("panel-contact")
  };

  function updateScroll() {
    const maxScroll = Math.max(1, document.body.scrollHeight - window.innerHeight);
    const scrollFrac = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    progressBar.style.width = `${scrollFrac * 100}%`;
    scrollHint.style.opacity = scrollFrac > 0.03 ? "0" : "1";

    const currentVH = scrollFrac * totalVH;
    let accumulatedVH = 0;
    let activeSection = null;

    for (const seg of SEGMENTS) {
      if (currentVH >= accumulatedVH && currentVH <= accumulatedVH + seg.h) {
        const localProgress = (currentVH - accumulatedVH) / seg.h;
        targetTime = seg.t[0] + (seg.t[1] - seg.t[0]) * localProgress;
        activeSection = seg.id;
        break;
      }
      accumulatedVH += seg.h;
    }

    // Toggle Section Panels
    Object.keys(panels).forEach((key) => {
      panels[key].classList.toggle("visible", key === activeSection);
    });

    // Shift character sideways on Desktop so text doesn't overlap you
    if (window.innerWidth > 760) {
      let shiftX = 0;
      if (activeSection === "intro" || activeSection === "about" || activeSection === "skills") {
        shiftX = 18; // Shift character right when text is on the left
      } else if (activeSection === "work" || activeSection === "resume" || activeSection === "contact") {
        shiftX = -16; // Shift character left when cards are on the right
      }
      videoWrapper.style.transform = `translateX(${shiftX}vw)`;
    } else {
      videoWrapper.style.transform = "translateX(0)";
    }
  }

  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("resize", updateScroll);

  function renderLoop() {
    currentTime += (targetTime - currentTime) * 0.16;
    if (video.readyState >= 2 && !video.seeking && Math.abs(video.currentTime - currentTime) > 0.02) {
      video.currentTime = currentTime;
    }
    requestAnimationFrame(renderLoop);
  }

  updateScroll();
  requestAnimationFrame(renderLoop);
})();
