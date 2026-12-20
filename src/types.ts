export type SectionId =
  | 'opening'
  | 'assignment'
  | 'background'
  | 'method'
  | 'results'
  | 'discussion'
  | 'limits'
  | 'closing';

export type Layout = 'cover' | 'standard' | 'split' | 'full' | 'statement' | 'closing';

type BlockBase =
  | { type: 'p'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'stats'; items: { value: string; label: string; note?: string }[] }
  | { type: 'callout'; tone?: 'key' | 'warn' | 'info' | 'note'; title?: string; text: string }
  | { type: 'terms'; items: { term: string; def: string }[] }
  | {
      type: 'table';
      caption?: string;
      columns: string[];
      rows: string[][];
      highlightRows?: number[];
      source?: string;
      span?: 'full' | 'side';
    }
  | { type: 'steps'; items: { title: string; text: string }[] }
  | { type: 'quote'; text: string; cite?: string }
  | { type: 'formula'; tex: string; caption?: string }
  | {
      type: 'viz';
      viz: string;
      props?: Record<string, unknown>;
      caption?: string;
      span?: 'full' | 'side';
      title?: string;
    }
  | {
      type: 'quiz';
      questions: { q: string; options: string[]; answer: number; explain: string }[];
    }
  | { type: 'glossary'; terms: { term: string; def: string; tag?: string }[] }
  | { type: 'references'; items: { id: number; text: string }[] }
  | { type: 'contributors'; items: { name: string; share: string; focus: string }[] };

export type Block = BlockBase & { span?: 'full' | 'side' };

export interface Slide {
  id: string;
  section: SectionId;
  layout: Layout;
  kicker?: string;
  title: string;
  subtitle?: string;
  lead?: string;
  blocks?: Block[];
  notes?: string;
  event?: string;
  byline?: string[];
  links?: { label: string; href: string }[];
}

export interface DeckPart {
  slides: Slide[];
}

export interface SectionMeta {
  id: SectionId;
  label: string;
  number: string;
  accent: string;
  accentSoft: string;
}

export const SECTIONS: SectionMeta[] = [
  { id: 'opening', label: 'Opening', number: '00', accent: '#ffb454', accentSoft: 'rgba(255,180,84,.14)' },
  { id: 'assignment', label: 'The assignment', number: '01', accent: '#62d7e6', accentSoft: 'rgba(98,215,230,.13)' },
  { id: 'background', label: 'Background', number: '02', accent: '#b4a0ff', accentSoft: 'rgba(180,160,255,.14)' },
  { id: 'method', label: 'Method', number: '03', accent: '#b6e35a', accentSoft: 'rgba(182,227,90,.13)' },
  { id: 'results', label: 'Results', number: '04', accent: '#ffb454', accentSoft: 'rgba(255,180,84,.14)' },
  { id: 'discussion', label: 'Discussion', number: '05', accent: '#f78fb3', accentSoft: 'rgba(247,143,179,.14)' },
  { id: 'limits', label: 'Limits & future', number: '06', accent: '#62d7e6', accentSoft: 'rgba(98,215,230,.13)' },
  { id: 'closing', label: 'Close', number: '07', accent: '#e9eef5', accentSoft: 'rgba(233,238,245,.10)' },
];

export const SECTION_MAP: Record<SectionId, SectionMeta> = Object.fromEntries(
  SECTIONS.map((s) => [s.id, s]),
) as Record<SectionId, SectionMeta>;
