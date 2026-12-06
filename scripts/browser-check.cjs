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
      ? 'https://dospoint0.github.io/Portfolio/#experience'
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
  await page.locator('nav a[href="#experience"][aria-current="location"]').waitFor();
  assert.ok(await page.evaluate(() => parseFloat(document.documentElement.style.getPropertyValue('--progress')) > 0));
  assert.equal(await page.locator('.entered').count(), 0);
  const tutor = page.locator('#writing-tutor');
  assert.ok(await tutor.getByRole('heading', { name: 'Writing Tutor' }).isVisible());
  assert.match(await tutor.innerText(), /January 2025\s*–\s*May 2026/i);
  assert.equal(await tutor.getByRole('link', { name: 'Academic Support Network at ASU' }).getAttribute('href'), 'https://tutoring.asu.edu/');
  assert.equal(await page.getByRole('link', { name: 'SolarSPELL Initiative at ASU', exact: true }).getAttribute('href'), 'https://solarspell.org/');

  await page.getByText('Try the scheduling demo').click();
  const demo = page.locator('.demo');
  assert.match(await demo.getByRole('status').innerText(), /11 AM/);
  await demo.getByRole('group', { name: '11 AM' }).getByRole('checkbox', { name: 'Alex' }).uncheck();
  assert.match(await demo.getByRole('status').innerText(), /No shared availability/);
  await demo.getByRole('button', { name: 'Reset availability' }).click();
  assert.match(await demo.getByRole('status').innerText(), /11 AM/);

  await page.getByRole('link', { name: 'Skills', exact: true }).click();
  const search = page.getByRole('searchbox', { name: 'Find a skill' });
  await search.fill('arabic');
  assert.equal(await page.locator('#skill-list li:visible').count(), 1);
  assert.ok(await page.getByText('Arabic — Basic').isVisible());
  await search.fill('unknown-skill');
  assert.match(await page.locator('.skill-status').innerText(), /No matching skills/);
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('#skill-list li:visible').count(), 48);
  assert.ok(await page.locator('.club-stat').isVisible());
  assert.ok(await tutor.isVisible());
  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  assert.equal(await search.inputValue(), '');
  await page.evaluate(() => { window.print = () => { window.didPrint = true; }; });
  await page.getByRole('button', { name: 'Print résumé' }).click();
  assert.equal(await page.evaluate(() => window.didPrint), true);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.getByRole('link', { name: 'Open case study' }).click();
  await page.waitForURL('**/solarspell.html');
  await page.goto(`${url}#workbench`);
  await page.waitForURL('**/solarspell.html#workbench');
}

async function checkTrail(page, url) {
  const measure = () => page.locator('#trail-reveal path').evaluate((path) => {
    const length = path.getTotalLength();
    const tip = path.getPointAtLength(length - Number(path.getAttribute('stroke-dashoffset')));
    const lanes = [...document.querySelectorAll('.retro-trail g path')];
    const width = lanes.at(-1).getPointAtLength(0).x - lanes[0].getPointAtLength(0).x + Number(lanes[0].getAttribute('stroke-width'));
    const colors = lanes.map((lane) => getComputedStyle(lane).stroke);
    // A descending centerline with separated horizontal levels cannot cross itself.
    const depths = Array.from({ length: 101 }, (_, i) => path.getPointAtLength(length * i / 100).y);
    const descends = depths.every((y, i) => i === 0 || y >= depths[i - 1] - .01);
    return { tipX: tip.x, tipY: tip.y, startY: innerHeight / 3, center: document.documentElement.clientWidth / 2, route: path.getAttribute('d'), width, colors, descends };
  });
  await page.goto(url);
  await page.locator('.retro-trail[data-drawn]').waitFor();
  const start = await measure();
  assert.match(start.route, /^M[\d.,]+(?:\s+(?:[HV][\d.]+|A[\d.,]+ 0 0 [01] [\d.,]+))+$/);
  assert.ok(start.route.includes(' H') && start.route.includes(' A') && start.descends);
  assert.ok(start.width >= 240, `Desktop ribbon should be at least 240px, got ${start.width}`);
  assert.deepEqual(start.colors, ['rgb(129, 22, 56)', 'rgb(11, 121, 120)', 'rgb(252, 182, 50)', 'rgb(242, 114, 56)', 'rgb(195, 35, 39)']);
  assert.ok(Math.abs(start.tipX - start.center) < 1 && Math.abs(start.tipY - start.startY) < 1);
  await page.evaluate(() => scrollTo({ top: 720, behavior: 'instant' }));
  await page.waitForFunction(() => {
    const path = document.querySelector('#trail-reveal path');
    return path.getPointAtLength(path.getTotalLength() - Number(path.getAttribute('stroke-dashoffset'))).y > innerHeight / 3 + 200;
  });
  assert.ok(Math.abs((await measure()).tipX - start.center) > 5);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForFunction(() => Number(document.querySelector('#trail-reveal path').getAttribute('stroke-dashoffset')) > 0 && Number(document.documentElement.style.getPropertyValue('--progress')) === 0);
  assert.ok(Math.abs((await measure()).tipY - start.startY) < 1);

  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForFunction(() => !document.querySelector('#trail-reveal path').getAttribute('d').includes(' A'));
  await page.evaluate(() => scrollTo({ top: 720, behavior: 'instant' }));
  await page.waitForFunction(() => Number(document.documentElement.style.getPropertyValue('--progress')) > 0);
  const portrait = await measure();
  assert.match(portrait.route, /^M[\d.,]+\s+V[\d.]+$/);
  assert.ok(portrait.width >= 103, `Portrait ribbon should be at least 103px, got ${portrait.width}`);
  assert.ok(Math.abs(portrait.tipX - portrait.center) < 1 && portrait.tipY > portrait.startY + 200);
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
    const staticPage = await browser.newPage({ javaScriptEnabled: false });
    await staticPage.goto(home);
    assert.equal(await staticPage.locator('#skill-list li:visible').count(), 48);
    assert.ok(await staticPage.getByRole('link', { name: 'Open case study' }).isVisible());
    assert.ok(await staticPage.locator('.retro-stem').isVisible());
    const animatedPage = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
    animatedPage.on('pageerror', (error) => errors.push(error.message));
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
