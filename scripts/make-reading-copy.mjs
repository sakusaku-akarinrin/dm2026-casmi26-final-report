import fs from 'node:fs';

const parts = ['part1.json', 'part2.json', 'part3.json', 'part4.json'].map((f) =>
  JSON.parse(fs.readFileSync(`src/content/${f}`, 'utf8')),
);
const slides = parts.flatMap((p) => p.slides);
const out = ['# CASMI 2026 final report — presentation reading copy', '', 'Text of all 55 slides, in order. Interactive charts are described by their captions.', ''];

function walk(b, lines) {
  switch (b.type) {
    case 'p':
      lines.push(b.text, '');
      break;
    case 'bullets':
      b.items.forEach((x) => lines.push(`- ${x}`));
      lines.push('');
      break;
    case 'stats':
      b.items.forEach((x) => lines.push(`- ${x.value} — ${x.label}${x.note ? ` (${x.note})` : ''}`));
      lines.push('');
      break;
    case 'callout':
      lines.push(`> **${b.title ?? 'Note'}:** ${b.text}`, '');
      break;
    case 'terms':
      b.items.forEach((x) => lines.push(`- **${x.term}:** ${x.def}`));
      lines.push('');
      break;
    case 'table':
      lines.push(`Table: ${b.caption ?? ''}`);
      lines.push(`| ${b.columns.join(' | ')} |`);
      b.rows.forEach((r) => lines.push(`| ${r.join(' | ')} |`));
      lines.push('');
      break;
    case 'steps':
      b.items.forEach((x, i) => lines.push(`${i + 1}. **${x.title}:** ${x.text}`));
      lines.push('');
      break;
    case 'quote':
      lines.push(`> ${b.text}${b.cite ? ` — ${b.cite}` : ''}`, '');
      break;
    case 'formula':
      lines.push(`Formula: ${b.tex}${b.caption ? ` — ${b.caption}` : ''}`, '');
      break;
    case 'viz':
      lines.push(`[Interactive figure: ${b.viz}] ${b.title ?? ''}`);
      if (b.caption) lines.push(b.caption);
      lines.push('');
      break;
    case 'glossary':
      b.terms.forEach((x) => lines.push(`- **${x.term}:** ${x.def}`));
      lines.push('');
      break;
    case 'quiz':
      b.questions.forEach((q, i) => lines.push(`Q${i + 1}: ${q.q} — ${q.options.join(' / ')}`));
      lines.push('');
      break;
    case 'references':
      b.items.forEach((r) => lines.push(`[${r.id}] ${r.text}`));
      lines.push('');
      break;
    case 'contributors':
      b.items.forEach((c) => lines.push(`- ${c.name} (${c.share}): ${c.focus}`));
      lines.push('');
      break;
    default:
      lines.push(JSON.stringify(b), '');
  }
}

slides.forEach((s, i) => {
  out.push('---', '', `## Slide ${i + 1}: ${s.title.replace(/\n/g, ' ')}`, '');
  if (s.lead) out.push(s.lead, '');
  (s.blocks ?? []).forEach((b) => walk(b, out));
  if (s.notes) out.push(`Speaker note: ${s.notes}`, '');
});

fs.writeFileSync('reading-copy.md', out.join('\n'));
console.log('slides', slides.length, 'chars', out.join('\n').length);
