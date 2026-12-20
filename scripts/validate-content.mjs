import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const files = ['part1.json', 'part2.json', 'part3.json', 'part4.json'];
const slides = [];
const errors = [];
const warns = [];

const sections = new Set(['opening', 'assignment', 'background', 'method', 'results', 'discussion', 'limits', 'closing']);
const layouts = new Set(['cover', 'standard', 'split', 'full', 'statement', 'closing']);
const blockTypes = new Set(['p', 'bullets', 'stats', 'callout', 'terms', 'table', 'steps', 'quote', 'formula', 'viz', 'quiz', 'glossary', 'references', 'contributors']);
const vizzes = {
  'outline-map': (p) => Array.isArray(p.parts) && p.parts.length >= 4,
  'mrr-explorer': (p) => Array.isArray(p.samples) && p.samples.length > 0,
  'mass-window': (p) => typeof p.ppm === 'number',
  'isomer-share': (p) => typeof p.share === 'number',
  'spectrum-lab': (p) => typeof p.maxCuts === 'number',
  'corpus-tabs': (p) => p.enveda && p.public,
  'pipeline-map': (p) => Array.isArray(p.stages) && p.stages.length >= 4,
  'pipeline-compare': (p) =>
    Array.isArray(p.pipelines) &&
    p.pipelines.length >= 2 &&
    p.pipelines.every((x) => Array.isArray(x.stages) && x.stages.length >= 4),
  'rrf-playground': (p) => Array.isArray(p.main) && Array.isArray(p.second),
  'feature-anatomy': (p) => Array.isArray(p.groups) && p.groups.reduce((a, g) => a + (g.count ?? 0), 0) === 47,
  'stack-tree': (p) => Array.isArray(p.modelsPerStack) && p.modelsPerStack.reduce((a, g) => a + (g.count ?? 0), 0) * (p.stacks ?? 0) === 25,
  'glacier-panel': (p) => typeof p.candidates === 'number',
  'runtime-gantt': (p) => Array.isArray(p.phases) && p.phases.length > 0,
  'results-bars': (p) => Array.isArray(p.categories) && Array.isArray(p.series) && p.series.length > 0,
  'progress-arc': (p) => Array.isArray(p.milestones) && p.milestones.length > 0,
  'precursor-fix': (p) => typeof p.flaggedRows === 'number',
  'transformer-viz': (p) => typeof p.queries === 'number',
  'noise-band': (p) => Array.isArray(p.pairs) && p.pairs.length > 0,
  'peak-cleaner': (p) => typeof p.cap === 'number',
  'optimism-trap': (p) => typeof p.local === 'number',
};

for (const f of files) {
  const full = path.join(root, 'src/content', f);
  if (!fs.existsSync(full)) {
    errors.push(`missing ${f}`);
    continue;
  }
  let d;
  try {
    d = JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch (e) {
    errors.push(`${f}: invalid JSON: ${e.message}`);
    continue;
  }
  for (const s of d.slides ?? []) {
    slides.push({ s, f });
  }
}

const ids = new Set();
function checkText(t, where, limit = 1000) {
  if (typeof t !== 'string') {
    errors.push(`${where}: not a string`);
    return;
  }
  if (t.includes('—') || t.includes('–')) errors.push(`${where}: contains em/en dash: ${t.slice(0, 60)}`);
  if (t.length > limit) warns.push(`${where}: length ${t.length} > ${limit}`);
}

slides.forEach(({ s, f }, idx) => {
  const where = `${f}:${s.id ?? idx}`;
  if (!s.id) errors.push(`${where}: missing id`);
  if (ids.has(s.id)) errors.push(`${where}: duplicate id`);
  ids.add(s.id);
  if (!sections.has(s.section)) errors.push(`${where}: bad section ${s.section}`);
  if (!layouts.has(s.layout)) errors.push(`${where}: bad layout ${s.layout}`);
  if (!s.title) errors.push(`${where}: missing title`);
  else checkText(s.title, `${where}.title`, 110);
  if (s.lead) checkText(s.lead, `${where}.lead`, 360);
  if (s.subtitle) checkText(s.subtitle, `${where}.subtitle`, 220);
  if (s.kicker) checkText(s.kicker, `${where}.kicker`, 40);
  if (s.layout === 'split') {
    const hasSide = (s.blocks ?? []).some((b) => b.span === 'side');
    if (!hasSide) warns.push(`${where}: split layout has no side block`);
  }
  let sideCount = 0;
  (s.blocks ?? []).forEach((b, bi) => {
    const bw = `${where}.block${bi}(${b.type})`;
    if (!blockTypes.has(b.type)) errors.push(`${bw}: unknown block type`);
    if (b.span === 'side') sideCount++;
    switch (b.type) {
      case 'p':
        checkText(b.text, bw, 280);
        break;
      case 'bullets':
        if (!Array.isArray(b.items) || b.items.length > 5) warns.push(`${bw}: ${b.items?.length} bullets`);
        (b.items ?? []).forEach((x, i) => checkText(x, `${bw}[${i}]`, 190));
        break;
      case 'stats':
        if (!Array.isArray(b.items) || b.items.length < 2 || b.items.length > 4) warns.push(`${bw}: ${b.items?.length} stats`);
        (b.items ?? []).forEach((x, i) => {
          checkText(x.value, `${bw}[${i}].value`, 20);
          checkText(x.label, `${bw}[${i}].label`, 40);
          if (x.note) checkText(x.note, `${bw}[${i}].note`, 90);
        });
        break;
      case 'callout':
        if (b.title) checkText(b.title, `${bw}.title`, 50);
        checkText(b.text, `${bw}.text`, 300);
        break;
      case 'terms':
        (b.items ?? []).forEach((x, i) => {
          checkText(x.term, `${bw}[${i}].term`, 60);
          checkText(x.def, `${bw}[${i}].def`, 180);
        });
        break;
      case 'steps':
        (b.items ?? []).forEach((x, i) => {
          checkText(x.title, `${bw}[${i}].title`, 70);
          checkText(x.text, `${bw}[${i}].text`, 240);
        });
        break;
      case 'table':
        if (!Array.isArray(b.columns) || !Array.isArray(b.rows)) errors.push(`${bw}: table missing columns/rows`);
        else {
          b.rows.forEach((r, ri) => {
            if (r.length !== b.columns.length) errors.push(`${bw}: row ${ri} has ${r.length} cells vs ${b.columns.length} columns`);
            r.forEach((c, ci) => checkText(String(c), `${bw}[${ri},${ci}]`, 60));
          });
        }
        break;
      case 'quote':
        checkText(b.text, `${bw}.text`, 400);
        break;
      case 'formula':
        checkText(b.tex, `${bw}.tex`, 300);
        break;
      case 'viz': {
        const v = b.viz;
        if (!vizzes[v]) errors.push(`${bw}: unknown viz ${v}`);
        else if (!vizzes[v](b.props ?? {})) errors.push(`${bw}: props do not satisfy ${v}`);
        if (b.caption) checkText(b.caption, `${bw}.caption`, 260);
        break;
      }
      case 'quiz':
        (b.questions ?? []).forEach((q, qi) => {
          if (q.options?.length !== 4) errors.push(`${bw}: question ${qi} has ${q.options?.length} options`);
          if (!(q.answer >= 0 && q.answer < 4)) errors.push(`${bw}: question ${qi} bad answer`);
          checkText(q.q, `${bw}.q${qi}`, 160);
          checkText(q.explain, `${bw}.q${qi}.explain`, 180);
        });
        break;
      case 'glossary':
        if ((b.terms ?? []).length > 12) warns.push(`${bw}: glossary has ${b.terms.length} terms`);
        (b.terms ?? []).forEach((x, i) => {
          checkText(x.term, `${bw}[${i}].term`, 50);
          checkText(x.def, `${bw}[${i}].def`, 160);
        });
        break;
      case 'references':
        (b.items ?? []).forEach((x, i) => checkText(x.text, `${bw}[${i}]`, 400));
        break;
      case 'contributors':
        (b.items ?? []).forEach((x, i) => {
          checkText(x.name, `${bw}[${i}].name`, 40);
          checkText(x.focus, `${bw}[${i}].focus`, 120);
        });
        break;
    }
  });
  if (sideCount > 1) warns.push(`${where}: ${sideCount} side blocks`);
});

console.log(`slides: ${slides.length}`);
console.log(`sections: ${[...new Set(slides.map(({ s }) => s.section))].join(', ')}`);
console.log(`errors: ${errors.length}`);
errors.slice(0, 60).forEach((e) => console.log('  ERROR', e));
console.log(`warnings: ${warns.length}`);
warns.slice(0, 80).forEach((w) => console.log('  warn ', w));
process.exit(errors.length ? 1 : 0);
