import part1 from './part1.json';
import part2 from './part2.json';
import part3 from './part3.json';
import part4 from './part4.json';
import sample from './sample.json';
import type { DeckPart, Slide } from '../types';

const parts = [part1, part2, part3, part4] as DeckPart[];
const realSlides = parts.flatMap((p) => (p.slides ?? []) as Slide[]);
const fallback = (sample as DeckPart).slides as Slide[];

export const DECK: Slide[] = realSlides.length >= 3 ? realSlides : fallback;
export const IS_SAMPLE = realSlides.length < 3;
