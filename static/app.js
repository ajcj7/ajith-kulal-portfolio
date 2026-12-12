const $ = (id) => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

async function init() {
  const [profile, projects] = await Promise.all([
    fetch("/api/profile").then((r) => r.json()),
    fetch("/api/projects").then((r) => r.json()),
  ]);
  renderProfile(profile); renderProjects(projects); renderCharts(projects);
  renderSkills(profile.skills); renderTimeline(profile); renderContact(profile);
  setupEffects();
}

function renderProfile(p) {
  $("available").textContent = "● " + p.available;
  $("headline").textContent = p.headline;
  $("summary").textContent = p.summary;
  $("resume").href = p.resume;
  typeLoop(p.roles);
  p.stats.forEach((s) => {
    const box = el("div", "stat reveal", `<b data-to="${s.value}" data-dec="${s.decimals || 0}">0</b><span>${s.label}</span>`);
    $("stats").appendChild(box);
  });
}

function typeLoop(words) {
  let w = 0, c = 0, deleting = false;
  const target = $("typed");
  (function tick() {
    const word = words[w];
    c += deleting ? -1 : 1;
    target.textContent = word.slice(0, c);
    let delay = deleting ? 40 : 90;
    if (!deleting && c === word.length) { deleting = true; delay = 1400; }
    else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
    setTimeout(tick, delay);
  })();
}

function renderProjects(projects) {
  const tags = ["All", ...new Set(projects.flatMap((p) => p.tags))];
  const draw = (tag) => {
    $("project-grid").innerHTML = "";
    projects.filter((p) => tag === "All" || p.tags.includes(tag)).forEach((p) => {
      const card = el("article", "card reveal in");
      card.style.setProperty("--accent", p.accent || "#38bdf8");
      const demo = p.links.demo ? `<a class="btn primary" href="${p.links.demo}" target="_blank" rel="noopener">Live demo</a>` : "";
      const repo = p.links.github ? `<a class="btn" href="${p.links.github}" target="_blank" rel="noopener">GitHub</a>` : "";
      card.innerHTML = `<h3>${p.title}</h3><p class="tagline">${p.tagline}</p><p>${p.description}</p>
        <div class="metrics">${p.metrics.map((m) => `<div><b>${m.value}</b> ${m.label}</div>`).join("")}</div>
        <ul>${p.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>
        <div class="tags">${p.stack.map((s) => `<span>${s}</span>`).join("")}</div>
        <div class="links">${demo}${repo}</div>`;
      $("project-grid").appendChild(card);
      tilt(card);
    });
  };
  tags.forEach((t, i) => {
    const chip = el("button", "chip" + (i === 0 ? " on" : ""), t);
    chip.onclick = () => { document.querySelectorAll(".chip").forEach((c) => c.classList.remove("on")); chip.classList.add("on"); draw(t); };
    $("filters").appendChild(chip);
  });
  draw("All");
}

function tilt(card) {
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
  });
  card.addEventListener("mouseleave", () => (card.style.transform = ""));
}

function renderCharts(projects) {
  projects.flatMap((p) => p.charts || []).forEach((chart) => {
    const max = Math.max(...chart.items.map((i) => i.value));
    const box = el("div", "chart reveal", `<h4>${chart.title}</h4>`);
    chart.items.forEach((i) => box.appendChild(el("div", "row", `<span>${i.label}</span><div class="track"><div class="fill" data-w="${(i.value / max) * 100}"></div></div><b>${i.value}</b>`)));
    $("charts").appendChild(box);
  });
}

function renderSkills(skills) {
  Object.entries(skills).forEach(([group, items]) =>
    $("skill-list").appendChild(el("div", "skill-group reveal", `<h4>${group}</h4>${items.map((s) => `<span>${s}</span>`).join("")}`)));
}

function renderTimeline(p) {
  [...p.experience, ...p.education].forEach((x) => {
    const points = (x.points || []).map((t) => `<li>${t}</li>`).join("");
    $("timeline").appendChild(el("div", "item reveal", `<b>${x.title}</b><br><small>${x.place} | ${x.period}${x.note ? " | " + x.note : ""}</small><ul>${points}</ul>`));
  });
}

function renderContact(p) {
  $("contact-links").innerHTML = `<a class="btn primary" href="mailto:${p.email}">${p.email}</a>
    <a class="btn" href="${p.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
    <a class="btn" href="${p.github}" target="_blank" rel="noopener">GitHub</a>`;
}

function setupEffects() {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll(".fill").forEach((f) => (f.style.width = f.dataset.w + "%"));
    const num = e.target.querySelector("[data-to]");
    if (num) countUp(num);
    io.unobserve(e.target);
  }), { threshold: 0.2 });
  document.querySelectorAll(".reveal").forEach((n) => io.observe(n));

  window.addEventListener("scroll", () => {
    const h = document.documentElement;
    $("progress").style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + "%";
  });
  const saved = localStorage.getItem("theme");
  if (saved) document.documentElement.dataset.theme = saved;
  $("theme").onclick = () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next; localStorage.setItem("theme", next);
  };
  particles();
}

function countUp(node) {
  const to = parseFloat(node.dataset.to), dec = parseInt(node.dataset.dec), start = performance.now();
  (function step(now) {
    const t = Math.min((now - start) / 1200, 1);
    node.textContent = (to * (1 - Math.pow(1 - t, 3))).toFixed(dec);
    if (t < 1) requestAnimationFrame(step);
  })(start);
}

function particles() {
  const canvas = $("bg"), ctx = canvas.getContext("2d");
  let dots = [], mouse = { x: -999, y: -999 };
  const resize = () => {
    canvas.width = innerWidth; canvas.height = innerHeight;
    dots = Array.from({ length: Math.min(90, Math.floor(innerWidth / 14)) }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4 }));
  };
  addEventListener("resize", resize); resize();
  addEventListener("mousemove", (e) => (mouse = { x: e.clientX, y: e.clientY }));
  (function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const light = document.documentElement.dataset.theme === "light";
    ctx.fillStyle = light ? "rgba(40,70,160,.55)" : "rgba(56,189,248,.8)";
    dots.forEach((d, i) => {
      d.x = (d.x + d.vx + canvas.width) % canvas.width; d.y = (d.y + d.vy + canvas.height) % canvas.height;
      ctx.beginPath(); ctx.arc(d.x, d.y, 1.6, 0, 7); ctx.fill();
      for (let j = i + 1; j < dots.length; j++) {
        const dist = Math.hypot(d.x - dots[j].x, d.y - dots[j].y);
        if (dist < 120) { ctx.strokeStyle = `rgba(167,139,250,${0.25 * (1 - dist / 120)})`; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(dots[j].x, dots[j].y); ctx.stroke(); }
      }
      const m = Math.hypot(d.x - mouse.x, d.y - mouse.y);
      if (m < 150) { ctx.strokeStyle = `rgba(244,114,182,${0.5 * (1 - m / 150)})`; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
    });
    requestAnimationFrame(frame);
  })();
}

init();
