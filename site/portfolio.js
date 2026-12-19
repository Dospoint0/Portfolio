(() => {
  // Preserve links to sections that used to live on the homepage.
  if (/^#(?:contributions|search|workbench|notes|reader|logging|history|c-[a-f0-9]{7})$/.test(location.hash)) {
    const exhibit = new URL('solarspell.html', location.href);
    exhibit.hash = location.hash;
    location.replace(exhibit);
    return;
  }

  const mast = document.querySelector('.masthead');
  const mastActions = document.querySelector('#mast-actions');
  const narrowMast = matchMedia('(max-width: 43rem)');
  const hasPopover = typeof mastActions.hidePopover === 'function';
  const closeMenu = () => {
    if (hasPopover && mastActions.matches(':popover-open')) mastActions.hidePopover();
  };
  if (hasPopover) {
    const updateMenu = () => {
      closeMenu();
      mastActions.toggleAttribute('popover', narrowMast.matches);
    };
    updateMenu();
    narrowMast.addEventListener('change', updateMenu);
    mastActions.querySelector('nav').addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });
  }
  const mastOffset = () => narrowMast.matches && !hasPopover ? 0 : mast.offsetHeight;
  const print = mast.querySelector('[data-print]');
  print.hidden = false;
  print.addEventListener('click', () => { closeMenu(); window.print(); });

  const search = document.querySelector('#skill-search');
  const groups = [...document.querySelectorAll('.skill-group')];
  const skillStatus = document.querySelector('.skill-status');
  function filterSkills() {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const group of groups) {
      let matches = 0;
      for (const item of group.querySelectorAll('li')) {
        item.hidden = !terms.every((term) => item.textContent.toLowerCase().includes(term));
        if (!item.hidden) matches++;
      }
      group.hidden = !matches;
      count += matches;
    }
    skillStatus.textContent = count ? `${count} ${count === 1 ? 'skill' : 'skills'} shown` : 'No matching skills. Try a different search.';
  }
  document.querySelector('.skill-controls').hidden = false;
  search.addEventListener('input', filterSkills);
  document.querySelector('[data-clear]').addEventListener('click', () => {
    search.value = '';
    filterSkills();
    search.focus();
  });
  filterSkills();

  // Archivist pipelines: without JavaScript both stage lists read as plain
  // ordered lists. Here they become tabs of selectable stages sharing one
  // detail panel, with earlier stages shaded to show how far the work has got.
  const pipeline = document.querySelector('.pipeline');
  const tabs = [...pipeline.querySelectorAll('[role=tab]')];
  const detail = pipeline.querySelector('.pipeline-detail');
  const count = detail.querySelector('.pipeline-count');
  const text = detail.querySelector('.pipeline-text');
  const [prev, next] = detail.querySelectorAll('[data-step]');
  const flows = tabs.map((tab) => {
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    const name = tab.firstChild.textContent.trim();
    const stages = [...panel.querySelectorAll('li')].map((item, index) => {
      const title = item.querySelector('h5').textContent;
      const original = item.querySelector('.where');
      const where = original.textContent;
      original.remove();
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'stage';
      const num = document.createElement('span');
      num.className = 'num';
      num.textContent = String(index + 1).padStart(2, '0');
      const label = document.createElement('span');
      label.className = 'name';
      label.textContent = title;
      button.append(num, label);
      const tag = document.createElement('span');
      tag.className = 'where';
      tag.textContent = where;
      button.append(tag);
      item.querySelector('h5').replaceWith(button);
      return { button, title, body: item.querySelector('p').textContent };
    });
    return { tab, panel, name, stages, current: 0 };
  });
  let active = flows[0];

  function show(flow, index) {
    active = flow;
    flow.current = Math.max(0, Math.min(flow.stages.length - 1, index));
    for (const other of flows) {
      const selected = other === flow;
      other.tab.setAttribute('aria-selected', selected);
      other.tab.tabIndex = selected ? 0 : -1;
      other.panel.hidden = !selected;
    }
    flow.stages.forEach(({ button }, i) => {
      button.toggleAttribute('data-done', i < flow.current);
      if (i === flow.current) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    const stage = flow.stages[flow.current];
    count.textContent = `${flow.name} · stage ${flow.current + 1} of ${flow.stages.length} · ${stage.title}`;
    text.textContent = stage.body;
    prev.disabled = flow.current === 0;
    next.disabled = flow.current === flow.stages.length - 1;
  }

  for (const flow of flows) {
    flow.tab.addEventListener('click', () => show(flow, flow.current));
    flow.stages.forEach(({ button }, i) => button.addEventListener('click', () => show(flow, i)));
  }
  pipeline.querySelector('[role=tablist]').addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const flow = flows[(flows.indexOf(active) + step + flows.length) % flows.length];
    show(flow, flow.current);
    flow.tab.focus();
  });
  // Keep keyboard focus on the detail controls when one end disables a button.
  prev.addEventListener('click', () => { show(active, active.current - 1); if (prev.disabled) next.focus(); });
  next.addEventListener('click', () => { show(active, active.current + 1); if (next.disabled) prev.focus(); });
  pipeline.setAttribute('data-live', '');
  for (const hidden of pipeline.querySelectorAll('.pipeline-tabs, .pipeline-hint, .pipeline-detail')) hidden.hidden = false;
  show(active, 0);

  const chapters = [...mastActions.querySelectorAll('nav a')].map((link) => ({
    link, section: document.getElementById(link.hash.slice(1)),
  }));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const portrait = matchMedia('(orientation: portrait), (max-width: 43rem)');
  const trail = document.querySelector('.retro-trail');
  const canvas = trail.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  let route;

  // Small seeded generator so a given screen size always gets the same route.
  function random(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // The ribbon is a chain of horizontal and vertical runs joined by quarter
  // circles. Runs sit on a grid of rows and columns spaced far enough apart
  // that corners never touch another run, so every self-crossing is a clean
  // right angle between two straight runs.
  function buildRoute(width, height, start, narrow) {
    const spacing = narrow ? Math.max(8, Math.min(13, width * .024)) : Math.max(12, Math.min(19, width * .0125));
    const band = spacing * 5;
    const halo = spacing * .7;
    const radius = spacing * 3.25;
    // Adjacent runs keep a visible gap, and a crossing always sits on straight
    // ribbon, clear of the nearest corner.
    const pitch = spacing * 7.4;
    const margin = band / 2 + spacing;
    const middle = width / 2;
    const columns = [middle];
    for (let x = middle - pitch; x >= margin; x -= pitch) columns.unshift(x);
    for (let x = middle + pitch; x <= width - margin; x += pitch) columns.push(x);
    const rows = [];
    for (let y = start + radius + spacing; y <= height - margin; y += pitch) rows.push(y);
    for (let y = start + radius + spacing - pitch; y >= margin; y -= pitch) rows.unshift(y);

    // Depth-first search for a long route in which runs on the same row or
    // column never overlap. The seed keeps the route stable for a screen size.
    const next = random(Math.round(width) * 7919 + Math.round(height));
    const pad = radius + band / 2 + halo;
    const runs = { h: [], v: [] };
    const clashes = (list, level, a, b) => list.some((run) =>
      run.level === level && Math.min(a, b) - pad < Math.max(run.a, run.b) && Math.max(a, b) + pad > Math.min(run.a, run.b));
    const goal = 2.6 * (width + height);
    let row = rows.findIndex((y) => y > start + radius);
    let column = columns.indexOf(middle);
    const points = [[middle, 0], [middle, rows[row]]];
    runs.v.push({ level: middle, a: -band, b: rows[row] });
    let length = rows[row];
    let best = points.slice();
    let bestLength = length;
    let budget = 3000;
    function extend(horizontal) {
      if (length >= goal) return true;
      if (--budget < 0) return false;
      const levels = horizontal ? columns : rows;
      const here = horizontal ? column : row;
      const list = horizontal ? runs.h : runs.v;
      const [x, y] = points.at(-1);
      const fixed = horizontal ? y : x;
      const open = levels.map((_, i) => i).filter((i) => i !== here && !clashes(list, fixed, levels[here], levels[i]));
      // Shuffle, then try runs of two or more levels first.
      for (let i = open.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [open[i], open[j]] = [open[j], open[i]];
      }
      open.sort((i, j) => (Math.abs(j - here) >= 2) - (Math.abs(i - here) >= 2));
      for (const pick of open) {
        const run = { level: fixed, a: levels[here], b: levels[pick] };
        const step = Math.abs(levels[pick] - levels[here]);
        list.push(run);
        points.push(horizontal ? [levels[pick], y] : [x, levels[pick]]);
        length += step;
        if (horizontal) column = pick; else row = pick;
        if (length > bestLength) {
          best = points.slice();
          bestLength = length;
        }
        if (extend(!horizontal)) return true;
        list.pop();
        points.pop();
        length -= step;
        if (horizontal) column = here; else row = here;
      }
      return false;
    }
    if (!extend(true)) points.splice(0, points.length, ...best);

    // Convert corner points into drawable pieces measured along the centerline.
    const unit = ([x, y], [a, b]) => [Math.sign(a - x), Math.sign(b - y)];
    const pieces = [];
    let s = 0;
    let from = points[0];
    for (let i = 1; i < points.length; i++) {
      const dir = unit(points[i - 1], points[i]);
      const last = i === points.length - 1;
      const corner = points[i];
      const end = last ? corner : [corner[0] - dir[0] * radius, corner[1] - dir[1] * radius];
      const len = Math.hypot(end[0] - from[0], end[1] - from[1]);
      pieces.push({ kind: 'line', from, dir, len, s0: s, s1: s + len });
      s += len;
      if (last) break;
      const to = unit(corner, points[i + 1]);
      const turn = dir[0] * to[1] - dir[1] * to[0];
      const center = [corner[0] - dir[0] * radius + to[0] * radius, corner[1] - dir[1] * radius + to[1] * radius];
      const a0 = Math.atan2(end[1] - center[1], end[0] - center[0]);
      const arc = radius * Math.PI / 2;
      pieces.push({ kind: 'arc', center, a0, sweep: turn * Math.PI / 2, turn, len: arc, s0: s, s1: s + arc });
      s += arc;
      from = [corner[0] + to[0] * radius, corner[1] + to[1] * radius];
    }

    // Each crossing alternates: the newer strand goes over, then under, then over.
    const crossings = [];
    const lines = pieces.filter((p) => p.kind === 'line');
    for (const a of lines) for (const b of lines) {
      if (!a.dir[0] || !b.dir[1]) continue;
      const x = b.from[0];
      const y = a.from[1];
      const ta = (x - a.from[0]) * a.dir[0];
      const tb = (y - b.from[1]) * b.dir[1];
      if (ta <= 0 || ta >= a.len || tb <= 0 || tb >= b.len) continue;
      const [first, second] = a.s0 + ta < b.s0 + tb ? [[a, a.s0 + ta], [b, b.s0 + tb]] : [[b, b.s0 + tb], [a, a.s0 + ta]];
      crossings.push({ x, y, early: first[1], late: second[1], overHorizontal: null });
    }
    crossings.sort((p, q) => p.late - q.late).forEach((c, i) => {
      c.newerOver = i % 2 === 0;
      const lateIsHorizontal = lines.find((p) => p.s0 <= c.late && c.late <= p.s1).dir[0] !== 0;
      c.overHorizontal = c.newerOver ? lateIsHorizontal : !lateIsHorizontal;
    });

    const style = getComputedStyle(trail);
    const colors = ['--wine', '--teal', '--amber', '--orange', '--scarlet'].map((name) => style.getPropertyValue(name).trim());
    return { width, height, start, narrow, spacing, band, halo, pieces, crossings, colors, length: s };
  }

  // Trace the stretch [a, b] of the ribbon, shifted sideways by offset.
  function trace(a, b, offset) {
    ctx.beginPath();
    let open = false;
    for (const p of route.pieces) {
      if (p.s1 <= a || p.s0 >= b) continue;
      const f0 = Math.max(0, (a - p.s0) / p.len);
      const f1 = Math.min(1, (b - p.s0) / p.len);
      if (p.kind === 'line') {
        const [x, y] = p.from;
        const [dx, dy] = p.dir;
        const at = (f) => [x + dx * p.len * f - dy * offset, y + dy * p.len * f + dx * offset];
        if (!open) ctx.moveTo(...at(f0));
        ctx.lineTo(...at(f1));
      } else {
        const r = route.spacing * 3.25 - p.turn * offset;
        ctx.arc(p.center[0], p.center[1], r, p.a0 + p.sweep * f0, p.a0 + p.sweep * f1, p.sweep < 0);
      }
      open = true;
    }
  }

  function lanes(a, b) {
    const { spacing, colors } = route;
    ctx.lineWidth = spacing * .92;
    for (const [i, color] of colors.entries()) {
      ctx.strokeStyle = color;
      trace(a, b, (2 - i) * spacing);
      ctx.stroke();
    }
  }

  // Put the stretch around a crossing on top: clear a band a little wider
  // than the ribbon, so the strand underneath shows a clear gap on both
  // sides, then repaint the lanes slightly past the cleared band so the patch
  // blends into its own strand without a seam.
  function cross(at, end) {
    const reach = route.band / 2 + route.halo;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = route.band + 2 * route.halo;
    ctx.strokeStyle = '#000';
    trace(at - reach, Math.min(at + reach, end), 0);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    lanes(at - reach - 2, Math.min(at + reach + 2, end));
  }

  function drawTrail(progress) {
    if (motion.matches) {
      trail.removeAttribute('data-drawn');
      return;
    }
    const width = trail.clientWidth;
    const height = trail.clientHeight;
    const narrow = portrait.matches;
    // Mobile browsers resize the viewport as their toolbars slide; only a real
    // change of screen rebuilds the route.
    if (!route || route.width !== width || route.narrow !== narrow || Math.abs(route.height - height) > height * .15) {
      route = buildRoute(width, height, height / 3, narrow);
    }
    const ratio = devicePixelRatio || 1;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = 'butt';
    // The ribbon stays where it was laid; scrolling only lengthens it.
    const visible = route.start + (route.length - route.start) * progress;
    lanes(0, visible);
    // Once the newer strand reaches a crossing, settle which strand is on top.
    const reach = route.band / 2 + route.halo + 1;
    let crossed = 0;
    for (const c of route.crossings) {
      if (visible <= c.late - reach) continue;
      crossed++;
      if (c.newerOver) cross(c.late, visible);
      else cross(c.early, Infinity);
    }
    const tip = route.pieces.find((p) => p.s0 <= visible && visible <= p.s1) || route.pieces.at(-1);
    const f = Math.min(1, (visible - tip.s0) / tip.len);
    const head = tip.kind === 'line'
      ? [tip.from[0] + tip.dir[0] * tip.len * f, tip.from[1] + tip.dir[1] * tip.len * f]
      : [tip.center[0] + route.spacing * 3.25 * Math.cos(tip.a0 + tip.sweep * f), tip.center[1] + route.spacing * 3.25 * Math.sin(tip.a0 + tip.sweep * f)];
    // Exposed for the browser checks.
    trail.ribbon = { spacing: route.spacing, band: route.band, halo: route.halo, length: route.length, visible, head, crossed, crossings: route.crossings };
    trail.setAttribute('data-drawn', '');
  }

  let pending = false;
  function renderScroll() {
    pending = false;
    const max = root.scrollHeight - innerHeight;
    const y = scrollY;
    const mastHeight = mastOffset();
    let current;
    for (const { link, section } of chapters) {
      if (section.getBoundingClientRect().top <= mastHeight + Math.max(32, innerHeight * 0.18)) current = link;
    }
    if (max > 0 && y >= max - 2) current = chapters.at(-1).link;
    for (const { link } of chapters) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    root.style.setProperty('--mast-height', `${mastHeight}px`);
    const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    root.style.setProperty('--progress', progress);
    drawTrail(progress);
  }
  function queueScroll() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(renderScroll);
    }
  }
  addEventListener('scroll', queueScroll, { passive: true });
  addEventListener('resize', queueScroll);
  motion.addEventListener('change', queueScroll);
  if ('ResizeObserver' in window) new ResizeObserver(queueScroll).observe(document.body);
  renderScroll();

  let projectArrival, highlightedProject;
  function highlightProject() {
    projectArrival?.disconnect();
    highlightedProject?.classList.remove('evidence-arrived');
    const project = document.getElementById(location.hash.slice(1));
    if (!project?.matches('.project-card[data-skill-evidence]') || motion.matches || !('IntersectionObserver' in window)) return;

    // Watch the title rather than the whole card (Archivist can be taller
    // than the viewport). Wait until it scrolls into view below the masthead.
    projectArrival = new IntersectionObserver(([entry], observer) => {
      if (observer !== projectArrival || !entry.isIntersecting) return;
      observer.disconnect();
      highlightedProject = project;
      project.classList.add('evidence-arrived');
    }, { rootMargin: `${-mastOffset()}px 0px -${Math.round(innerHeight * .3)}px 0px` });
    projectArrival.observe(document.getElementById(project.getAttribute('aria-labelledby')));
  }
  addEventListener('hashchange', highlightProject);
  document.addEventListener('animationend', (event) => {
    if (event.animationName === 'evidence-lift') event.target.classList.remove('evidence-arrived');
  });
  document.querySelector('#skill-list').addEventListener('click', (event) => {
    // Replaying a link to the current fragment doesn't fire hashchange.
    const link = event.target.closest('a[href]');
    if (link && link.hash === location.hash && event.button === 0 &&
        !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) highlightProject();
  });
  highlightProject();

  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!motion.matches) entry.target.classList.add('entered');
        reveal.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    for (const element of document.querySelectorAll('[data-reveal]')) reveal.observe(element);
  }
})();
