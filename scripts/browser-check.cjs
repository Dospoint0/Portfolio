// Run against the static site over HTTP. GitHub's Ubuntu runner provides Chrome.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

async function check(page, url) {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(url);
  const theme = page.getByRole("combobox", { name: "Theme" });
  const background = () =>
    page.locator("body").evaluate((el) => getComputedStyle(el).backgroundColor);
  assert.equal(await theme.inputValue(), "system");
  const dark = await background();
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForFunction(
    () => document.documentElement.style.colorScheme === "light",
  );
  const light = await background();
  assert.notEqual(dark, light);
  await theme.selectOption("dark");
  await page.reload();
  assert.equal(await theme.inputValue(), "dark");
  assert.equal(await background(), dark);
  await theme.selectOption("light");
  assert.equal(await background(), light);
  await theme.selectOption("system");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForFunction(
    () => document.documentElement.style.colorScheme === "dark",
  );
  const mast = page.getByRole("banner");
  assert.equal(
    await mast.getByRole("link", { name: "Naif Lohani" }).getAttribute("href"),
    url.startsWith('file:')
      ? 'https://naiflohani.com/Portfolio/#experience'
      : 'index.html#experience',
  );
  const organization = mast.getByRole("link", { name: "SolarSPELL website" });
  assert.equal(
    await organization.getAttribute("href"),
    "https://solarspell.org/",
  );
  assert.ok(await organization.isVisible());
  assert.ok(
    await organization
      .locator("img")
      .evaluate((img) => img.complete && img.naturalWidth > 0),
  );
  const sun = page.locator('.sunset-sun');
  const animation = () => sun.evaluate((el) => getComputedStyle(el).animationName);
  assert.equal(await animation(), 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  assert.equal(await animation(), 'sun-settle');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page
    .getByRole('navigation', { name: 'Case study' })
    .getByRole('link', { name: 'Field notes' })
    .click();
  await page.locator('#notes:target').waitFor();
  assert.ok(await page.locator('#reader').isVisible());
  await page.waitForSelector("#engine.ready");
  await page.getByRole("link", { name: "Run the simulator" }).click();
  await page.getByRole("button", { name: "Add category", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Add category" })
    .click();
  const audience = page
    .locator(".filter")
    .filter({ has: page.getByText("Audience", { exact: true }) });
  await audience.locator(".ts-control").click();
  const combo = audience.getByRole("combobox");
  await combo.fill("Stud");
  await audience.locator(".ts-dropdown [data-value='Students']").click();
  assert.equal(
    await page.locator("#result-count").textContent(),
    "4 of 8 sample records",
  );
  await page.getByRole("button", { name: "Hard-coded" }).click();
  assert.match(
    await page.locator("#readout").textContent(),
    /1 missing, 0 obsolete/,
  );
  await page.getByRole("button", { name: "Edit Language" }).click();
  await page.getByLabel("Category name").fill("Locale");
  await page.getByRole("button", { name: "Save changes" }).click();
  assert.match(
    await page.locator("#readout").textContent(),
    /2 missing, 1 obsolete/,
  );
  await page.getByRole("button", { name: "Edit Locale" }).click();
  await page.getByRole("button", { name: "Remove category" }).click();
  await page.getByRole("button", { name: "Reset" }).click();
  assert.equal(await page.locator("#filter-count").textContent(), "3 filters");
  await page.getByText('How a catalog entry becomes a filter', { exact: true }).click();
  await page.getByRole("button", { name: "Collapse layers" }).click();
  await page.getByRole("button", { name: "Explode layers" }).waitFor();
  await page.getByRole("link", { name: "2cc4de4", exact: true }).click();
  await page.locator("#c-2cc4de4[open]").waitFor();
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
}

async function checkPortfolio(page, url) {
  await page.goto(url);
  assert.ok(await page.getByRole('heading', { level: 1, name: /Naif\s*Lohani/ }).isVisible());
  const poster = page.locator('.hero-art img');
  assert.ok(await poster.evaluate((img) => img.complete && img.naturalWidth === 1120));
  assert.match(await page.getByRole('link', { name: 'Vintage Poster with Computers by vvstudio' }).getAttribute('href'), /magnific\.com\/free-vector\/vintage-poster-with-computers_1064906\.htm/);
  await page.getByRole('link', { name: 'Explore my work' }).click();
  await page.locator('#experience:target').waitFor();
  await page.locator('nav a[href="#experience"][aria-current="location"]').waitFor({ state: 'attached' });
  assert.ok(await page.evaluate(() => parseFloat(document.documentElement.style.getPropertyValue('--progress')) > 0));
  assert.equal(await page.locator('.entered').count(), 0);
  const tutor = page.locator('#writing-tutor');
  assert.ok(await tutor.getByRole('heading', { name: 'Writing Tutor' }).isVisible());
  assert.match(await tutor.innerText(), /January 2025\s*–\s*May 2026/i);
  assert.equal(await tutor.getByRole('link', { name: 'Academic Support Network, Arizona State University' }).getAttribute('href'), 'https://tutoring.asu.edu/');
  assert.equal(await page.getByRole('link', { name: 'SolarSPELL Initiative, Arizona State University', exact: true }).getAttribute('href'), 'https://solarspell.org/');

  // Content that was removed must stay gone.
  const body = await page.locator('body').innerText();
  for (const gone of [/Expected/i, /Bookstore/, /Docker/, /Google Cloud/, /ROCm/, /multi-GPU/i, /Available to start/i, /miqat/i, /whisper\.cpp/]) {
    assert.doesNotMatch(body, gone);
  }
  assert.equal(await page.locator('a[href^="tel:"]').count(), 0);
  assert.match(body, /Riyadh, Saudi Arabia/i);
  assert.equal(await page.getByRole('link', { name: 'Download resume (PDF)' }).getAttribute('href'), 'Naif-Lohani-Resume.pdf');
  const resume = await page.request.get(new URL('Naif-Lohani-Resume.pdf', page.url()).href);
  assert.equal(resume.status(), 200);
  assert.match(resume.headers()['content-type'], /application\/pdf/);
  assert.equal((await resume.body()).subarray(0, 5).toString(), '%PDF-');

  // Metadata for link previews and search engines.
  const person = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  assert.equal(person['@type'], 'Person');
  assert.equal(person.name, 'Naif Lohani');
  assert.equal(person.address.addressLocality, 'Riyadh');
  assert.equal(person.address.streetAddress, undefined);
  assert.equal(person.telephone, undefined);
  for (const property of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type']) {
    assert.ok(await page.locator(`meta[property="${property}"]`).getAttribute('content'), property);
  }
  const ogImage = await page.evaluate(async () => {
    const img = new Image();
    img.src = 'og-image.png';
    await img.decode();
    return [img.naturalWidth, img.naturalHeight];
  });
  assert.deepEqual(ogImage, [1200, 630]);

  // Archivist pipeline diagram.
  const archivist = page.locator('#archivist');
  assert.match(await archivist.innerText(), /In development/i);
  const pipeline = archivist.locator('.pipeline');
  const syncTab = pipeline.getByRole('tab', { name: /Sync/ });
  const askTab = pipeline.getByRole('tab', { name: /Ask/ });
  assert.equal(await syncTab.getAttribute('aria-selected'), 'true');
  assert.ok(await pipeline.locator('#pipe-sync').isVisible());
  assert.ok(!(await pipeline.locator('#pipe-ask').isVisible()));
  assert.match(await pipeline.locator('.pipeline-count').innerText(), /stage 1 of 7 · Scan/i);
  await askTab.click();
  assert.equal(await askTab.getAttribute('aria-selected'), 'true');
  assert.ok(await pipeline.locator('#pipe-ask').isVisible());
  assert.ok(!(await pipeline.locator('#pipe-sync').isVisible()));
  await pipeline.getByRole('button', { name: /Review/ }).click();
  assert.match(await pipeline.locator('.pipeline-count').innerText(), /stage 6 of 7 · Review/i);
  assert.match(await pipeline.locator('.pipeline-text').innerText(), /never writes the quote/);
  assert.equal(await pipeline.locator('.stage[data-done]:visible').count(), 5);
  const next = pipeline.getByRole('button', { name: 'Next →' });
  await next.click();
  assert.match(await pipeline.locator('.pipeline-count').innerText(), /stage 7 of 7 · Answer/i);
  assert.ok(await next.isDisabled());
  assert.ok(await pipeline.getByRole('button', { name: '← Previous' }).evaluate((el) => el === document.activeElement));
  await askTab.focus();
  await page.keyboard.press('ArrowLeft');
  assert.equal(await syncTab.getAttribute('aria-selected'), 'true');
  assert.match(await pipeline.locator('.pipeline-count').innerText(), /stage 1 of 7 · Scan/i);

  // Project links.
  assert.equal(await page.locator('#scheduler').getByRole('link', { name: /live app/ }).getAttribute('href'), 'https://naiflohani.com/scheduler/');
  assert.equal(await page.locator('#prayer-wallpaper').getByRole('link', { name: /live studio/ }).getAttribute('href'), 'https://naiflohani.com/wallprayer/');
  assert.equal(await page.locator('.project-card').count(), 6);
  assert.equal(await page.locator('#bunker').getByRole('link', { name: /Open the site/ }).getAttribute('href'), 'https://naiflohani.com/');
  assert.equal(await page.locator('#spinal-board').getByRole('link', { name: /browser edition/ }).getAttribute('href'), 'https://naiflohani.com/spinal-board/');
  assert.deepEqual(await page.locator('.project-card').evaluateAll((cards) => cards.map((card) => card.id)), ['archivist', 'spinal-board', 'scheduler', 'prayer-wallpaper', 'bunker', 'game-server']);

  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Résumé chapters' }).getByRole('link', { name: 'Skills', exact: true }).click();
  const search = page.getByRole('searchbox', { name: 'Find a skill' });
  const skillList = page.locator('#skill-list');
  assert.equal(await skillList.locator('li').count(), 90);
  assert.equal(await skillList.locator('li > a').count(), 90);
  assert.deepEqual(await skillList.locator('a[href]').evaluateAll((links) => links.filter((link) =>
    !link.getAttribute('href').startsWith('#') ||
    !document.getElementById(link.hash.slice(1))?.matches('[data-skill-evidence][tabindex="-1"]'),
  ).map((link) => link.textContent)), []);
  // Skills without evidence yet are placeholders that look like the rest.
  const placeholders = skillList.locator('a:not([href])');
  assert.equal(await placeholders.count(), 14);
  for (const name of ['C++', 'Pandas', 'Qt', 'Arabic — Basic']) {
    assert.ok(await placeholders.getByText(name, { exact: true }).isVisible());
  }
  const looks = (el) => { const s = getComputedStyle(el); return [s.color, s.backgroundColor, s.borderColor, s.textDecorationLine, s.textDecorationColor, s.fontWeight, s.cursor, s.padding].join('|'); };
  assert.equal(await placeholders.first().evaluate(looks), await skillList.locator('a[href]').first().evaluate(looks));
  const before = page.url();
  await placeholders.getByText('Java', { exact: true }).click();
  assert.equal(page.url(), before);
  const checkEvidence = async (id) => {
    const target = page.locator(`${id}:target`);
    await target.waitFor();
    assert.ok(await target.evaluate((el) => el === document.activeElement));
    assert.ok(await target.evaluate((el) => el.getBoundingClientRect().top >= document.querySelector('.masthead').getBoundingClientRect().bottom));
    assert.equal(await target.evaluate((el) => getComputedStyle(el).outlineStyle), 'solid');
    assert.equal(await target.evaluate((el) => getComputedStyle(el).animationName), 'none');
  };
  await search.fill('sqlite');
  assert.equal(await skillList.locator('li:visible').count(), 1);
  await skillList.getByRole('link', { name: 'SQLite', exact: true }).press('Enter');
  await checkEvidence('#solarspell-internship');
  await page.goBack();
  await page.locator('#skills:target').waitFor();
  assert.equal(await search.inputValue(), 'sqlite');
  await search.fill('react');
  await skillList.getByRole('link', { name: 'React', exact: true }).click();
  await checkEvidence('#scheduler');
  await page.goBack();
  await search.fill('technical writing');
  await skillList.getByRole('link', { name: 'Technical Writing' }).click();
  await checkEvidence('#writing-tutor');
  await page.goBack();
  await search.fill('arabic');
  assert.equal(await skillList.locator('li:visible').count(), 1);
  assert.ok(await page.getByText('Arabic — Basic').isVisible());
  await search.fill('unknown-skill');
  assert.match(await page.locator('.skill-status').innerText(), /No matching skills/);
  await page.emulateMedia({ media: 'print' });
  assert.equal(await skillList.locator('li:visible').count(), 90);
  assert.ok(await page.locator('.club-stat').isVisible());
  assert.ok(await tutor.isVisible());
  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  assert.equal(await search.inputValue(), '');
  await page.evaluate(() => { window.print = () => { window.didPrint = true; }; });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('button', { name: 'Print résumé' }).click();
  assert.equal(await page.evaluate(() => window.didPrint), true);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.getByRole('link', { name: 'Open case study' }).click();
  await page.waitForURL('**/solarspell.html');
  await page.goto(`${url}#workbench`);
  await page.waitForURL('**/solarspell.html#workbench');
}

async function checkCompactMast(page, url) {
  await page.setViewportSize({ width: 280, height: 440 });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  const mast = page.getByRole('banner');
  const menu = mast.getByRole('button', { name: 'Menu', exact: true });
  const nav = mast.getByRole('navigation', { name: 'Résumé chapters' });
  const header = await mast.boundingBox();
  assert.ok(header.height <= 60, `Collapsed masthead is ${header.height}px tall`);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.ok(!(await nav.isVisible()));

  await menu.press('Enter');
  await nav.waitFor();
  assert.equal(await nav.getByRole('link').count(), 5);
  const panel = await page.locator('#mast-actions').boundingBox();
  assert.ok(panel.x >= 0 && panel.x + panel.width <= 280);
  assert.ok(panel.y >= header.y + header.height && panel.y + panel.height <= 440);
  assert.equal((await mast.boundingBox()).height, header.height);
  await page.keyboard.press('Tab');
  assert.ok(await nav.getByRole('link', { name: 'Experience' }).evaluate((el) => el === document.activeElement));
  await page.keyboard.press('Escape');
  await nav.waitFor({ state: 'hidden' });
  assert.ok(await menu.evaluate((el) => el === document.activeElement));

  await menu.click();
  await nav.getByRole('link', { name: 'Projects' }).click();
  await nav.waitFor({ state: 'hidden' });
  const projects = page.locator('#projects:target');
  await projects.waitFor();
  assert.ok((await projects.boundingBox()).y >= header.height);
  assert.equal((await mast.boundingBox()).y, 0);

  // Resizing while the menu is open restores inline links and resets the menu.
  await menu.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await menu.waitFor({ state: 'hidden' });
  await nav.waitFor();
  await page.setViewportSize({ width: 280, height: 440 });
  await menu.waitFor();
  await nav.waitFor({ state: 'hidden' });
}

async function checkProjectEvidenceMotion(page, url) {
  await page.goto(`${url}#skills`);
  const rag = page.locator('#skill-list').getByRole('link', { name: 'RAG', exact: true });
  const archivist = page.locator('#archivist:target');
  const lifted = archivist.and(page.locator('.evidence-arrived'));
  for (let visit = 0; visit < 2; visit++) {
    // Click the same link twice to exercise navigation without hashchange too.
    await rag.click();
    await lifted.waitFor();
    assert.equal(await lifted.evaluate((el) => getComputedStyle(el).animationName), 'evidence-lift');
    assert.equal(await page.locator('.project-card.evidence-arrived').count(), 1);
    await lifted.waitFor({ state: 'detached' });
    assert.equal(await archivist.evaluate((el) => getComputedStyle(el).boxShadow), 'none');
    assert.equal(await archivist.evaluate((el) => getComputedStyle(el).outlineStyle), 'solid');
  }
}

async function checkTrail(page, url) {
  const ribbon = () => page.evaluate(() => {
    const trail = document.querySelector('.retro-trail');
    const { head, visible, length, band, halo, spacing, crossed, crossings } = trail.ribbon;
    return { head, visible, length, band, halo, spacing, crossed, crossings, top: trail.getBoundingClientRect().top, width: trail.clientWidth, height: trail.clientHeight };
  });
  // Read a canvas pixel in CSS coordinates.
  const pixel = (x, y) => page.evaluate(([x, y]) => {
    const canvas = document.querySelector('.retro-trail canvas');
    const ratio = canvas.width / canvas.clientWidth;
    return [...canvas.getContext('2d').getImageData(Math.round(x * ratio), Math.round(y * ratio), 1, 1).data];
  }, [x, y]);
  const scrollToFraction = (fraction) => page.evaluate((fraction) => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * fraction, behavior: 'instant' }), fraction);

  await page.goto(url);
  await page.locator('.retro-trail[data-drawn]').waitFor();
  const start = await ribbon();
  // The ribbon opens as a straight run from the top centre to a third of the way down.
  assert.ok(Math.abs(start.head[0] - start.width / 2) < 1 && Math.abs(start.head[1] - start.height / 3) < 1);
  assert.ok(start.band >= 60 && start.band <= 100, `Desktop ribbon should be 60–100px wide, got ${start.band}`);
  const lanes = [];
  for (let i = 0; i < 5; i++) lanes.push(await pixel(start.width / 2 + (i - 2) * start.spacing, start.height / 6));
  assert.deepEqual(lanes.map((p) => p.slice(0, 3).join()), ['129,22,56', '11,121,120', '252,182,50', '242,114,56', '195,35,39']);

  // Scrolling lengthens the ribbon on a fixed background instead of moving it.
  await scrollToFraction(.4);
  await page.waitForFunction((v) => document.querySelector('.retro-trail').ribbon.visible > v + 200, start.visible);
  const middle = await ribbon();
  assert.equal(middle.top, 0);
  assert.ok(Math.hypot(middle.head[0] - start.head[0], middle.head[1] - start.head[1]) > 50);

  // At the end the whole route is laid and crosses itself, alternately going over and under.
  await scrollToFraction(1);
  await page.waitForFunction(() => { const r = document.querySelector('.retro-trail').ribbon; return Math.abs(r.visible - r.length) < 1; });
  const end = await ribbon();
  assert.equal(end.top, 0);
  assert.ok(end.length > 2 * (end.width + end.height), `Route too short: ${end.length}`);
  assert.ok(end.crossings.length >= 2 && end.crossed === end.crossings.length);
  assert.ok(end.crossings.some((c) => c.newerOver) && end.crossings.some((c) => !c.newerOver));
  for (const c of end.crossings) {
    // The strand on top is unbroken at the crossing. The strand underneath is
    // cut back past the top strand's edge, leaving a clear gap, then resumes.
    const [dx, dy] = c.overHorizontal ? [0, 1] : [1, 0];
    const gap = end.band / 2 + end.halo / 2;
    const beyond = end.band / 2 + end.halo + end.spacing * 1.5;
    const where = `crossing at ${c.x},${c.y}`;
    assert.equal((await pixel(c.x, c.y))[3], 255, where);
    assert.equal((await pixel(c.x + dx * gap, c.y + dy * gap))[3], 0, `gap on one side of the ${where}`);
    assert.equal((await pixel(c.x - dx * gap, c.y - dy * gap))[3], 0, `gap on the other side of the ${where}`);
    assert.equal((await pixel(c.x + dx * beyond, c.y + dy * beyond))[3], 255, `under strand resumes after the ${where}`);
    assert.equal((await pixel(c.x + dy * gap, c.y + dx * gap))[3], 255, `top strand is unbroken at the ${where}`);
  }

  // Scrolling back up retracts it to the opening run.
  await scrollToFraction(0);
  await page.waitForFunction((v) => Math.abs(document.querySelector('.retro-trail').ribbon.visible - v) < 1, start.visible);

  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForFunction(() => document.querySelector('.retro-trail').ribbon.band < 60);
  await scrollToFraction(.8);
  await page.waitForFunction(() => document.querySelector('.retro-trail').ribbon.crossed > 0);
  const portrait = await ribbon();
  assert.ok(portrait.band >= 35 && portrait.band <= 60, `Portrait ribbon should be 35–60px wide, got ${portrait.band}`);
  assert.ok(portrait.length > 1.5 * (portrait.width + portrait.height));
  assert.equal(portrait.top, 0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('.retro-trail:not([data-drawn])').waitFor();
  assert.ok(await page.locator('.retro-stem').isVisible());
  await page.emulateMedia({ media: 'print' });
  assert.ok(!(await page.locator('.retro-trail').isVisible()));
}

(async () => {
  const browser = await chromium.launch({
    ...(process.env.CHROME_EXECUTABLE ? { executablePath: process.env.CHROME_EXECUTABLE } : { channel: 'chrome' }),
    headless: true,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const home = process.env.PORTFOLIO_TEST_URL || 'http://127.0.0.1:8000/site/';
    await checkPortfolio(page, home);
    await check(page, `${home}solarspell.html`);
    await page.setViewportSize({ width: 375, height: 812 });
    await checkPortfolio(page, home);
    await check(
      page,
      pathToFileURL(path.resolve(__dirname, "../SolarSPELL Portfolio.html"))
        .href,
    );
    await checkCompactMast(page, home);
    // Reduced motion turns off smooth scrolling, so in-page jumps finish before the next click.
    const staticPage = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 280, height: 440 }, reducedMotion: 'reduce' });
    await staticPage.goto(home);
    const staticMast = staticPage.getByRole('banner');
    assert.ok(!(await staticMast.getByRole('button', { name: 'Menu' }).isVisible()));
    await staticMast.getByRole('link', { name: 'Projects' }).click();
    await staticPage.locator('#projects:target').waitFor();
    assert.equal(await staticPage.locator('#skill-list li:visible').count(), 90);
    await staticPage.locator('#skill-list').getByRole('link', { name: 'Leadership', exact: true }).click();
    await staticPage.locator('#leadership:target').waitFor();
    assert.ok(await staticPage.getByRole('link', { name: 'Open case study' }).isVisible());
    assert.ok(await staticPage.locator('#pipe-sync').isVisible() && await staticPage.locator('#pipe-ask').isVisible());
    assert.equal(await staticPage.locator('.pipeline-steps li p:visible').count(), 14);
    assert.ok(!(await staticPage.locator('.pipeline-tabs').isVisible()));
    assert.ok(await staticPage.locator('.retro-stem').isVisible());
    const animatedPage = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
    animatedPage.on('pageerror', (error) => errors.push(error.message));
    await checkProjectEvidenceMotion(animatedPage, home);
    await checkTrail(animatedPage, home);
    assert.deepEqual(errors, []);
    console.log('Desktop and mobile résumé, no-JS content, hosted case study, and offline case study passed in Chrome.');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
