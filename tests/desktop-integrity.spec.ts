import { chromium, expect, test, type Browser, type Page } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const routes = [
  '/',
  '/accounts/',
  '/actions/',
  '/activity/',
  '/cash-flow/',
  '/data/',
  '/forecast/',
  '/model/',
  '/more/',
  '/obligations/',
  '/obligations/rent/',
  '/plan/',
  '/planner/',
  '/reports/',
  '/settings/',
  '/settings/notifications/',
  '/settings/security/'
] as const;

const resolutions = [
  { width: 1280, height: 720 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1536, height: 864 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 }
] as const;

const zooms = [
  { label: '100', scale: 1 },
  { label: '110', scale: 1.1 },
  { label: '125', scale: 1.25 }
] as const;

const scenarioComparisonCases = [
  { width: 1440, height: 900, zoom: { label: '100', scale: 1 } },
  { width: 1536, height: 864, zoom: { label: '100', scale: 1 } },
  { width: 1600, height: 900, zoom: { label: '100', scale: 1 } },
  { width: 1680, height: 1050, zoom: { label: '100', scale: 1 } },
  { width: 1920, height: 1080, zoom: { label: '100', scale: 1 } },
  { width: 1536, height: 864, zoom: { label: '110', scale: 1.1 } },
  { width: 1536, height: 864, zoom: { label: '125', scale: 1.25 } }
] as const;
const scenarioComparisonRoutes = ['/plan/', '/planner/'] as const;
const scenarioComparisonLabels = ['Current with manageable cost', 'Current with manageable cost', 'Protected plan'];

const requestedRoutes = process.env.DESKTOP_AUDIT_ROUTES?.split(',').map((route) => route.trim()).filter(Boolean);
const requestedResolutions = new Set(process.env.DESKTOP_AUDIT_RESOLUTIONS?.split(',').map((resolution) => resolution.trim()).filter(Boolean));
const requestedZooms = new Set(process.env.DESKTOP_AUDIT_ZOOMS?.split(',').map((zoom) => zoom.trim().replace(/%$/, '')).filter(Boolean));
const auditRoutes: readonly string[] = requestedRoutes?.length ? requestedRoutes : routes;
const auditResolutions = requestedResolutions.size
  ? resolutions.filter(({ width, height }) => requestedResolutions.has(`${width}x${height}`))
  : resolutions;
const auditZooms = requestedZooms.size ? zooms.filter(({ label }) => requestedZooms.has(label)) : zooms;

type Category =
  | 'horizontal-overflow'
  | 'card-overflow'
  | 'overlap'
  | 'chart-clipping'
  | 'tooltip-viewport'
  | 'broken-grid'
  | 'sticky-obstruction'
  | 'text-clipping';

type Finding = {
  route: string;
  resolution: string;
  zoom: string;
  layoutViewport: string;
  category: Category;
  selector: string;
  detail: string;
};

const phase = process.env.DESKTOP_AUDIT_PHASE ?? 'final';
const outputRoot = path.resolve('artifacts', 'desktop-integrity', phase);
const screenshotRoot = path.join(outputRoot, 'screenshots');
const reportPath = path.resolve('docs', `PROTOTYPE_1_2_${phase.toUpperCase()}_DESKTOP_AUDIT.md`);

function routeSlug(route: string) {
  return route === '/' ? 'home' : route.replace(/^\//, '').replace(/\/$/, '').replaceAll('/', '--');
}

async function collectLayoutFindings(page: Page): Promise<Omit<Finding, 'route' | 'resolution' | 'zoom' | 'layoutViewport'>[]> {
  return page.evaluate(() => {
    type BrowserFinding = Omit<Finding, 'route' | 'resolution' | 'zoom' | 'layoutViewport'>;
    const findings: BrowserFinding[] = [];
    const tolerance = 2;
    const visible = (element: Element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) !== 0 && rect.width > 1 && rect.height > 1;
    };
    const describe = (element: Element) => {
      const id = element.id ? `#${element.id}` : '';
      const classes = Array.from(element.classList).slice(0, 3).map((name) => `.${name}`).join('');
      return `${element.tagName.toLowerCase()}${id}${classes}`;
    };
    const add = (category: Category, element: Element, detail: string) => {
      const selector = describe(element);
      if (!findings.some((finding) => finding.category === category && finding.selector === selector && finding.detail === detail)) {
        findings.push({ category, selector, detail });
      }
    };

    const viewportWidth = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > viewportWidth + tolerance) {
      add('horizontal-overflow', document.documentElement, `document is ${document.documentElement.scrollWidth - viewportWidth}px wider than the viewport`);
    }

    const horizontalOffenders = Array.from(document.querySelectorAll('main *')).filter((element) => {
      if (!visible(element) || element.closest('.recharts-wrapper') && element.tagName.toLowerCase() !== 'svg') return false;
      const rect = element.getBoundingClientRect();
      return rect.left < -tolerance || rect.right > viewportWidth + tolerance;
    });
    for (const element of horizontalOffenders) {
      const parent = element.parentElement;
      if (parent && horizontalOffenders.includes(parent)) continue;
      const rect = element.getBoundingClientRect();
      add('horizontal-overflow', element, `bounds ${Math.round(rect.left)}..${Math.round(rect.right)} exceed viewport 0..${viewportWidth}`);
    }

    for (const card of document.querySelectorAll('.card')) {
      if (!visible(card)) continue;
      const cardRect = card.getBoundingClientRect();
      const offenders = Array.from(card.children).filter((child) => {
        if (!visible(child)) return false;
        const style = getComputedStyle(child);
        if (style.position === 'absolute' || style.position === 'fixed') return false;
        const rect = child.getBoundingClientRect();
        return rect.left < cardRect.left - tolerance || rect.right > cardRect.right + tolerance || rect.top < cardRect.top - tolerance || rect.bottom > cardRect.bottom + tolerance;
      });
      if (offenders.length) {
        add('card-overflow', offenders[0], `direct child extends outside ${describe(card)}`);
      }
    }

    const clippingContainers = Array.from(document.querySelectorAll('main *')).filter((element) => {
      if (!visible(element)) return false;
      const style = getComputedStyle(element);
      return ['hidden', 'clip'].includes(style.overflowX) || ['hidden', 'clip'].includes(style.overflowY);
    });
    for (const container of clippingContainers) {
      const containerRect = container.getBoundingClientRect();
      const offender = Array.from(container.querySelectorAll('[role="status"], .status-chip, button, a, input, svg, canvas, h1, h2, h3, p, strong, small')).find((element) => {
        if (!visible(element) || element.closest('.recharts-wrapper')) return false;
        const style = getComputedStyle(element);
        if (['absolute', 'fixed'].includes(style.position)) return false;
        const rect = element.getBoundingClientRect();
        return rect.left < containerRect.left - tolerance || rect.right > containerRect.right + tolerance || rect.top < containerRect.top - tolerance || rect.bottom > containerRect.bottom + tolerance;
      });
      if (offender) add('card-overflow', offender, `descendant extends outside clipping container ${describe(container)}`);
    }

    const textElements = Array.from(document.querySelectorAll('main *')).filter((element) =>
      visible(element) && Array.from(element.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim())
    );
    for (const element of textElements) {
      const htmlElement = element as HTMLElement;
      const style = getComputedStyle(element);
      const clipsX = htmlElement.scrollWidth > htmlElement.clientWidth + tolerance && ['hidden', 'clip'].includes(style.overflowX) && style.textOverflow !== 'ellipsis';
      const clipsY = htmlElement.scrollHeight > htmlElement.clientHeight + tolerance && ['hidden', 'clip'].includes(style.overflowY);
      if (clipsX || clipsY) add('text-clipping', element, `content ${htmlElement.scrollWidth}x${htmlElement.scrollHeight}, box ${htmlElement.clientWidth}x${htmlElement.clientHeight}`);
    }

    for (const scrollRegion of document.querySelectorAll('.data-tabs')) {
      const htmlElement = scrollRegion as HTMLElement;
      if (visible(scrollRegion) && htmlElement.scrollWidth > htmlElement.clientWidth + tolerance) {
        add('broken-grid', scrollRegion, `hidden tab strip is ${htmlElement.scrollWidth - htmlElement.clientWidth}px wider than its visible area`);
      }
    }

    for (const chart of document.querySelectorAll('.recharts-wrapper')) {
      if (!visible(chart)) continue;
      const chartRect = chart.getBoundingClientRect();
      for (const label of chart.querySelectorAll('svg text')) {
        if (!visible(label)) continue;
        const rect = label.getBoundingClientRect();
        if (rect.left < chartRect.left - tolerance || rect.right > chartRect.right + tolerance || rect.top < chartRect.top - tolerance || rect.bottom > chartRect.bottom + tolerance) {
          add('chart-clipping', label, `axis/chart label exceeds chart bounds (${Math.round(rect.left)}, ${Math.round(rect.top)}, ${Math.round(rect.right)}, ${Math.round(rect.bottom)})`);
        }
      }
    }

    const grids = Array.from(document.querySelectorAll('main *')).filter((element) => visible(element) && getComputedStyle(element).display === 'grid');
    for (const grid of grids) {
      const children = Array.from(grid.children).filter((element) => visible(element) && !['absolute', 'fixed'].includes(getComputedStyle(element).position));
      for (let firstIndex = 0; firstIndex < children.length; firstIndex += 1) {
        for (let secondIndex = firstIndex + 1; secondIndex < children.length; secondIndex += 1) {
          const first = children[firstIndex].getBoundingClientRect();
          const second = children[secondIndex].getBoundingClientRect();
          const width = Math.min(first.right, second.right) - Math.max(first.left, second.left);
          const height = Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top);
          if (width > tolerance && height > tolerance) {
            add('overlap', grid, `${describe(children[firstIndex])} overlaps ${describe(children[secondIndex])} by ${Math.round(width)}x${Math.round(height)}px`);
          }
        }
      }

      const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').map(Number).filter(Number.isFinite);
      if (children.length > 1 && columns.some((column) => column > 0 && column < 72)) {
        add('broken-grid', grid, `computed grid contains a ${Math.round(Math.min(...columns))}px content column`);
      }
    }

    return findings;
  });
}

async function collectTooltipFindings(page: Page) {
  const findings: Omit<Finding, 'route' | 'resolution' | 'zoom' | 'layoutViewport'>[] = [];
  const charts = page.locator('.recharts-wrapper');
  for (let chartIndex = 0; chartIndex < await charts.count(); chartIndex += 1) {
    const chart = charts.nth(chartIndex);
    await chart.evaluate((element) => element.scrollIntoView({ block: 'center', inline: 'center' }));
    await page.waitForTimeout(30);
    const box = await chart.boundingBox();
    if (!box) continue;
    for (const xRatio of [0.2, 0.5, 0.8]) {
      await chart.hover({ position: { x: Math.max(1, box.width * xRatio), y: Math.max(1, box.height * 0.5) }, force: true });
      await page.waitForTimeout(30);
      const tooltip = page.locator('.recharts-tooltip-wrapper:visible, [role="tooltip"]:visible').last();
      if (await tooltip.count()) {
        const tooltipBox = await tooltip.boundingBox();
        const viewport = page.viewportSize();
        if (tooltipBox && viewport && (tooltipBox.x < -2 || tooltipBox.y < -2 || tooltipBox.x + tooltipBox.width > viewport.width + 2 || tooltipBox.y + tooltipBox.height > viewport.height + 2)) {
          findings.push({
            category: 'tooltip-viewport',
            selector: `.recharts-wrapper:nth-of-type(${chartIndex + 1})`,
            detail: `tooltip bounds ${Math.round(tooltipBox.x)},${Math.round(tooltipBox.y)} ${Math.round(tooltipBox.width)}x${Math.round(tooltipBox.height)} exceed ${viewport.width}x${viewport.height}`
          });
        }
      }
    }
  }
  await page.mouse.move(0, 0);
  return findings;
}

async function collectStickyFindings(page: Page) {
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(40);
  const findings = await page.evaluate(() => {
    const result: Omit<Finding, 'route' | 'resolution' | 'zoom' | 'layoutViewport'>[] = [];
    const fixedBottomElements = Array.from(document.querySelectorAll('body *')).filter((element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && style.position === 'fixed' && rect.bottom >= innerHeight - 2 && rect.height > 1;
    });
    const lastContent = Array.from(document.querySelectorAll('main a, main button, main input, main p, main small, main strong')).filter((element) => {
      const rect = element.getBoundingClientRect();
      return rect.width > 1 && rect.height > 1;
    }).at(-1);
    if (!lastContent) return result;
    const lastRect = lastContent.getBoundingClientRect();
    for (const fixed of fixedBottomElements) {
      const fixedRect = fixed.getBoundingClientRect();
      const overlapsHorizontally = lastRect.right > fixedRect.left && lastRect.left < fixedRect.right;
      if (overlapsHorizontally && lastRect.bottom > fixedRect.top && lastRect.top < fixedRect.bottom) {
        result.push({
          category: 'sticky-obstruction',
          selector: `${fixed.tagName.toLowerCase()}.${Array.from(fixed.classList).slice(0, 2).join('.')}`,
          detail: 'fixed bottom element overlaps the final content at the end of the page'
        });
      }
    }
    return result;
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  return findings;
}

function renderReport(findings: Finding[]) {
  const matrixCount = auditRoutes.length * auditResolutions.length * auditZooms.length;
  const lines = [
    `# Ante Delta Prototype 1.2 ${phase === 'baseline' ? 'pre-fix' : 'final'} desktop integrity audit`,
    '',
    `Generated from ${matrixCount} route/viewport/zoom combinations (${auditRoutes.length} routes × ${auditResolutions.length} desktop resolutions × ${auditZooms.length} zoom conditions).`,
    '',
    'Browser zoom equivalence is modeled by reducing the CSS layout viewport by the zoom factor while increasing device scale factor, preserving the requested physical screenshot dimensions.',
    '',
    `Screenshots: \`artifacts/desktop-integrity/${phase}/screenshots\``,
    '',
    '## Matrix',
    '',
    `- Resolutions: ${auditResolutions.map(({ width, height }) => `${width}×${height}`).join(', ')}`,
    `- Zoom conditions: ${auditZooms.map(({ label }) => `${label}%`).join(', ')}`,
    `- Routes: ${auditRoutes.join(', ')}`,
    '',
    '## Route summary',
    '',
    '| Route | Findings | Categories |',
    '| --- | ---: | --- |'
  ];

  for (const route of auditRoutes) {
    const routeFindings = findings.filter((finding) => finding.route === route);
    const categories = [...new Set(routeFindings.map((finding) => finding.category))];
    lines.push(`| ${route} | ${routeFindings.length} | ${categories.join(', ') || 'None detected'} |`);
  }

  lines.push('', '## Route-by-route findings', '');
  for (const route of auditRoutes) {
    const routeFindings = findings.filter((finding) => finding.route === route);
    lines.push(`### ${route}`, '');
    if (!routeFindings.length) {
      lines.push('No automated desktop-integrity defect detected in the tested matrix.', '');
      continue;
    }
    for (const finding of routeFindings) {
      lines.push(`- **${finding.category}** — ${finding.resolution} at ${finding.zoom} zoom (layout viewport ${finding.layoutViewport}); \`${finding.selector}\`: ${finding.detail}`);
    }
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

async function auditMatrix(browser: Browser) {
  const findings: Finding[] = [];
  await mkdir(screenshotRoot, { recursive: true });
  await mkdir(path.dirname(reportPath), { recursive: true });

  for (const resolution of auditResolutions) {
    for (const zoom of auditZooms) {
      const layoutViewport = {
        width: Math.floor(resolution.width / zoom.scale),
        height: Math.floor(resolution.height / zoom.scale)
      };
      const context = await browser.newContext({
        viewport: layoutViewport,
        deviceScaleFactor: zoom.scale,
        reducedMotion: 'reduce'
      });
      await context.addInitScript(() => sessionStorage.setItem('ante-delta-brand-reveal-v2', 'seen'));
      const page = await context.newPage();

      for (const route of auditRoutes) {
        await page.goto(route, { waitUntil: 'networkidle' });
        await page.locator('nextjs-portal').evaluateAll((elements) => elements.forEach((element) => element.remove()));
        await page.addStyleTag({ content: '*, *::before, *::after { animation-duration: 0s !important; transition-duration: 0s !important; scroll-behavior: auto !important; }' });
        await page.waitForTimeout(100);

        const contextFields = {
          route,
          resolution: `${resolution.width}x${resolution.height}`,
          zoom: `${zoom.label}%`,
          layoutViewport: `${layoutViewport.width}x${layoutViewport.height}`
        };
        const routeFindings = [
          ...(await collectLayoutFindings(page)),
          ...(await collectTooltipFindings(page)),
          ...(await collectStickyFindings(page))
        ];
        findings.push(...routeFindings.map((finding) => ({ ...contextFields, ...finding })));

        const screenshotDirectory = path.join(screenshotRoot, routeSlug(route));
        await mkdir(screenshotDirectory, { recursive: true });
        await page.screenshot({
          path: path.join(screenshotDirectory, `${resolution.width}x${resolution.height}@${zoom.label}.png`),
          fullPage: true,
          animations: 'disabled'
        });
      }

      await context.close();
    }
  }

  await writeFile(path.join(outputRoot, 'findings.json'), `${JSON.stringify(findings, null, 2)}\n`);
  await writeFile(reportPath, renderReport(findings));
  return findings;
}

test('all desktop routes remain within their layout boundaries', async ({ browser }) => {
  const findings = await auditMatrix(browser);
  if (phase !== 'baseline') {
    expect(findings, `Desktop integrity findings were written to ${reportPath}`).toEqual([]);
  }
});

test('scenario comparison status chips remain fully visible in Windows Edge metrics', async ({ browser }) => {
  const tolerance = 2;
  const comparisonBrowser = process.platform === 'win32' ? await chromium.launch({ channel: 'msedge' }) : browser;
  const screenshotDirectory = path.join(outputRoot, 'scenario-comparison-edge');
  await mkdir(screenshotDirectory, { recursive: true });

  try {
    for (const testCase of scenarioComparisonCases) {
      const layoutViewport = {
        width: Math.floor(testCase.width / testCase.zoom.scale),
        height: Math.floor(testCase.height / testCase.zoom.scale)
      };
      const context = await comparisonBrowser.newContext({
        viewport: layoutViewport,
        deviceScaleFactor: testCase.zoom.scale,
        reducedMotion: 'reduce'
      });
      await context.addInitScript(() => sessionStorage.setItem('ante-delta-brand-reveal-v2', 'seen'));
      const page = await context.newPage();

      for (const route of scenarioComparisonRoutes) {
        const caseName = `${route} ${testCase.width}x${testCase.height} at ${testCase.zoom.label}%`;
        await page.goto(route, { waitUntil: 'networkidle' });
        await page.locator('nextjs-portal').evaluateAll((elements) => elements.forEach((element) => element.remove()));
        await page.addStyleTag({
          content: 'html, body, button, input, select, textarea { font-family: "Segoe UI", sans-serif !important; } *, *::before, *::after { animation-duration: 0s !important; transition-duration: 0s !important; scroll-behavior: auto !important; }'
        });
        await page.waitForTimeout(100);

        const rows = page.locator('.scenario-comparison-row');
        expect(await rows.count(), `${caseName}: expected all comparison rows`).toBe(3);
        const inspections = await rows.evaluateAll((elements, allowedOverflow) => {
          const toRect = (element: Element) => {
            const rect = element.getBoundingClientRect();
            return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height };
          };
          const overlaps = (first: ReturnType<typeof toRect>, second: ReturnType<typeof toRect>) =>
            Math.min(first.right, second.right) - Math.max(first.left, second.left) > allowedOverflow
            && Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top) > allowedOverflow;

          return elements.map((rowElement) => {
            const row = rowElement as HTMLElement;
            const table = row.closest('.scenario-comparison-table') as HTMLElement;
            const chip = row.querySelector('.status-chip') as HTMLElement;
            const metricCells = Array.from(row.querySelectorAll(':scope > span')).slice(1, 3) as HTMLElement[];
            let clippingAncestor = chip.parentElement;
            while (clippingAncestor && clippingAncestor !== document.body) {
              const style = getComputedStyle(clippingAncestor);
              if (['hidden', 'clip'].includes(style.overflowX) || ['hidden', 'clip'].includes(style.overflowY)) break;
              clippingAncestor = clippingAncestor.parentElement;
            }

            const chipRect = toRect(chip);
            const tableRect = toRect(table);
            const clippingRect = clippingAncestor ? toRect(clippingAncestor) : null;
            const textRects = Array.from(chip.childNodes)
              .filter((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim())
              .map((node) => {
                const range = document.createRange();
                range.selectNodeContents(node);
                const rect = range.getBoundingClientRect();
                return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
              });
            const chipStyle = getComputedStyle(chip);

            return {
              text: chip.textContent?.trim() ?? '',
              chipRect,
              tableRect,
              clippingRect,
              clippingClass: clippingAncestor?.className ?? null,
              chipClientWidth: chip.clientWidth,
              chipScrollWidth: chip.scrollWidth,
              rowClientWidth: row.clientWidth,
              rowScrollWidth: row.scrollWidth,
              textOverflow: chipStyle.textOverflow,
              overflowX: chipStyle.overflowX,
              textRectsInsideChip: textRects.length > 0 && textRects.every((rect) => rect.left >= chipRect.left - allowedOverflow && rect.right <= chipRect.right + allowedOverflow && rect.top >= chipRect.top - allowedOverflow && rect.bottom <= chipRect.bottom + allowedOverflow),
              overlapsMetrics: metricCells.some((metric) => overlaps(chipRect, toRect(metric)))
            };
          });
        }, tolerance);

        expect(inspections.map(({ text }) => text), `${caseName}: full labels must be present`).toEqual(scenarioComparisonLabels);
        for (const [index, inspection] of inspections.entries()) {
          const assertionName = `${caseName}, row ${index + 1} (${inspection.text})`;
          expect(inspection.clippingRect, `${assertionName}: nearest clipping ancestor must exist`).not.toBeNull();
          expect(inspection.clippingClass, `${assertionName}: table must be the nearest clipping ancestor`).toContain('scenario-comparison-table');
          expect(inspection.chipRect.left, `${assertionName}: chip left must be inside clipping ancestor`).toBeGreaterThanOrEqual(inspection.clippingRect!.left - tolerance);
          expect(inspection.chipRect.right, `${assertionName}: chip right must be inside clipping ancestor`).toBeLessThanOrEqual(inspection.clippingRect!.right + tolerance);
          expect(inspection.chipRect.top, `${assertionName}: chip top must be inside clipping ancestor`).toBeGreaterThanOrEqual(inspection.clippingRect!.top - tolerance);
          expect(inspection.chipRect.bottom, `${assertionName}: chip bottom must be inside clipping ancestor`).toBeLessThanOrEqual(inspection.clippingRect!.bottom + tolerance);
          expect(inspection.chipRect.left, `${assertionName}: chip left must be inside table`).toBeGreaterThanOrEqual(inspection.tableRect.left - tolerance);
          expect(inspection.chipRect.right, `${assertionName}: chip right must be inside table`).toBeLessThanOrEqual(inspection.tableRect.right + tolerance);
          expect(inspection.chipRect.top, `${assertionName}: chip top must be inside table`).toBeGreaterThanOrEqual(inspection.tableRect.top - tolerance);
          expect(inspection.chipRect.bottom, `${assertionName}: chip bottom must be inside table`).toBeLessThanOrEqual(inspection.tableRect.bottom + tolerance);
          expect(inspection.chipScrollWidth, `${assertionName}: chip content must fit its box`).toBeLessThanOrEqual(inspection.chipClientWidth + tolerance);
          expect(inspection.textRectsInsideChip, `${assertionName}: rendered text range must remain inside the chip`).toBe(true);
          expect(inspection.textOverflow, `${assertionName}: chip must not use ellipsis`).not.toBe('ellipsis');
          expect(inspection.overlapsMetrics, `${assertionName}: chip must not overlap cash or utilization`).toBe(false);
          expect(inspection.rowScrollWidth, `${assertionName}: row must not scroll horizontally`).toBeLessThanOrEqual(inspection.rowClientWidth + tolerance);
        }

        const routeDirectory = path.join(screenshotDirectory, routeSlug(route));
        await mkdir(routeDirectory, { recursive: true });
        await page.screenshot({
          path: path.join(routeDirectory, `${testCase.width}x${testCase.height}@${testCase.zoom.label}.png`),
          fullPage: true,
          animations: 'disabled'
        });
        await page.locator('.scenario-comparison-table').screenshot({
          path: path.join(routeDirectory, `${testCase.width}x${testCase.height}@${testCase.zoom.label}-table.png`),
          animations: 'disabled'
        });
      }

      await context.close();
    }
  } finally {
    if (comparisonBrowser !== browser) await comparisonBrowser.close();
  }
});
