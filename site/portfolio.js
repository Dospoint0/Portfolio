(() => {
  // Preserve links to sections that used to live on the homepage.
  if (/^#(?:contributions|search|workbench|notes|reader|logging|history|c-[a-f0-9]{7})$/.test(location.hash)) {
    const exhibit = new URL('solarspell.html', location.href);
    exhibit.hash = location.hash;
    location.replace(exhibit);
    return;
  }

  const print = document.querySelector('[data-print]');
  print.hidden = false;
  print.addEventListener('click', () => window.print());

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

  const mast = document.querySelector('.masthead');
  const chapters = [...mast.querySelectorAll('nav a')].map((link) => ({
    link, section: document.getElementById(link.hash.slice(1)),
  }));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const portrait = matchMedia('(orientation: portrait), (max-width: 43rem)');
  const trail = document.querySelector('.retro-trail');
  const centerline = trail.querySelector('mask path');
  const lanes = [...trail.querySelectorAll('g path')];
  let route;

  function buildRoute(width, height, start, straight) {
    const middle = width / 2;
    const spacing = straight ? Math.max(19.2, Math.min(32, width * .056)) : Math.max(32, Math.min(52, width * .034));
    const radius = spacing * 3.25;
    const points = [[middle, 0]];
    const firstY = start + radius + 46;
    const lastY = height - radius * 2;
    let x = middle;
    if (!straight && lastY > firstY) {
      // Give each horizontal run its own level so neither the centerline nor
      // the thick outside edges can cross a previous run.
      const minPitch = 2 * radius + 5 * spacing;
      const count = 1 + Math.floor((lastY - firstY) / minPitch);
      // Wider side-to-side runs leave room for both corner radii.
      const columns = [-.33, .30, -.22, .36, -.28, .20, -.36, .25];
      const span = Math.min(width, 1420);
      for (let i = 0; i < count; i++) {
        const y = firstY + (lastY - firstY) * i / Math.max(1, count - 1);
        const nextX = middle + columns[i % columns.length] * span;
        points.push([x, y], [nextX, y]);
        x = nextX;
      }
    }
    points.push([x, height]);

    const direction = ([x, y], [a, b]) => [Math.sign(a - x), Math.sign(b - y)];
    const corners = points.slice(1, -1).map((point, i) => {
      const from = direction(points[i], point);
      const to = direction(point, points[i + 2]);
      const turn = from[0] * to[1] - from[1] * to[0];
      return { point, from, to, turn };
    });
    const offsetPoint = ([x, y], [dx, dy], shift, offset) => [x + dx * shift - dy * offset, y + dy * shift + dx * offset];
    function path(offset) {
      const bends = corners.map(({ point, from, to, turn }) => {
        const start = offsetPoint(point, from, -radius, offset);
        const end = offsetPoint(point, to, radius, offset);
        const r = radius - turn * offset;
        const run = from[0] ? `H${start[0]}` : `V${start[1]}`;
        return `${run} A${r},${r} 0 0 ${turn > 0 ? 1 : 0} ${end}`;
      });
      return `M${middle - offset},0 ${bends.join(' ')} V${height}`;
    }
    centerline.setAttribute('d', path(0));
    centerline.setAttribute('stroke-width', spacing * 5 + 2);
    for (const [i, lane] of lanes.entries()) {
      lane.setAttribute('d', path((2 - i) * spacing));
      lane.setAttribute('stroke-width', spacing * .92);
    }
    const length = centerline.getTotalLength();
    centerline.setAttribute('stroke-dasharray', `${length} ${length}`);
    return { width, height, start, straight, length };
  }

  function drawTrail(progress) {
    if (motion.matches) {
      trail.removeAttribute('data-drawn');
      return;
    }
    const width = root.clientWidth;
    const height = document.body.offsetHeight;
    const start = innerHeight / 3;
    const straight = portrait.matches;
    if (!route || route.width !== width || route.height !== height || route.start !== start || route.straight !== straight) {
      route = buildRoute(width, height, start, straight);
    }
    // Reveal by distance along the route so horizontal runs draw continuously.
    const visible = start + (route.length - start) * progress;
    centerline.setAttribute('stroke-dashoffset', Math.max(0, route.length - visible));
    trail.setAttribute('data-drawn', '');
  }

  let pending = false;
  function renderScroll() {
    pending = false;
    const max = root.scrollHeight - innerHeight;
    const y = scrollY;
    const mastHeight = mast.offsetHeight;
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
