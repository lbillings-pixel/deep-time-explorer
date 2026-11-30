// With a mouse, a pointer resting on a plant or animal in a large scene names it: the name from its whitelist entry,
// and under it the kind of organism in plain words. Touch screens are left alone; the picture's description lists the
// same names for everyone.

import type { Group } from './permit';
import { PERMITS } from './whitelist';

/** The kind of organism each group is, in plain words, and words that, already in a part's name, make the line redundant. */
const KIND: Partial<Record<Group, [string, ...string[]]>> = {
  'early-plant': ['Early land plant', 'plant'],
  moss: ['Moss or liverwort', 'moss'],
  lycopsid: ['Lycopsid (clubmoss relative)', 'clubmoss'],
  horsetail: ['Horsetail or relative', 'horsetail'],
  fern: ['Fern', 'fern'],
  'seed-fern': ['Seed fern', 'seed fern'],
  conifer: ['Conifer or relative', 'conifer'],
  cycad: ['Cycad or relative', 'cycad'],
  ginkgo: ['Ginkgo', 'ginkgo'],
  flowering: ['Flowering plant', 'flower'],
  grass: ['Grass', 'grass'],
  alga: ['Alga', 'alga'],
  fungus: ['Thought to be a giant fungus', 'fungus'],
  microbe: ['Built by microbes', 'microbial'],
  ediacaran: ['Ediacaran organism', 'ediacaran'],
  sponge: ['Sponge', 'sponge'],
  coral: ['Coral or relative', 'coral'],
  bryozoan: ['Bryozoan (moss animal)', 'bryozoan'],
  brachiopod: ['Brachiopod (lamp shell)', 'brachiopod'],
  mollusc: ['Mollusc', 'mollusc'],
  ammonoid: ['Ammonoid, a shelled relative of squid', 'ammon'],
  trilobite: ['Trilobite', 'trilobite'],
  arthropod: ['Arthropod', 'arthropod'],
  insect: ['Insect', 'insect'],
  echinoderm: ['Echinoderm', 'echinoderm'],
  graptolite: ['Graptolite', 'graptolite'],
  fish: ['Fish', 'fish', 'shark'],
  amphibian: ['Amphibian or early four-legged animal', 'amphibian', 'four-legged'],
  synapsid: ['Synapsid, on the line to mammals', 'mammal'],
  reptile: ['Reptile', 'reptile'],
  'marine-reptile': ['Sea reptile', 'reptile'],
  dinosaur: ['Dinosaur', 'dinosaur'],
  pterosaur: ['Pterosaur, a flying reptile', 'pterosaur'],
  bird: ['Bird', 'bird'],
  mammal: ['Mammal', 'mammal'],
  monkey: ['Monkey', 'monkey'],
  ape: ['Ape', 'ape'],
  hominin: ['Hominin, an upright ape before our genus', 'hominin'],
  human: ['Our genus, Homo', 'homo'],
  trace: ['Trace fossil: tracks or burrows', 'trace'],
};

/** What the pointer shows over a part: its name, and the kind of organism unless the name already says so. */
export function partLabel(id: string): { name: string; kind: string | null } | null {
  const permit = PERMITS.find((x) => x.id === id);
  if (!permit) return null;
  const kind = KIND[permit.group];
  const said = kind?.slice(1).some((word) => permit.name.toLowerCase().includes(word));
  return { name: permit.name, kind: kind && !said ? kind[0] : null };
}

/**
 * Names whatever part lies under a mouse pointer in `art`, a scene drawn from `composeScene(...).html`.
 * The parts take the pointer only where style.css lets them (in a full-screen scene and an open tile), so a closed
 * tile's small picture names nothing. The topmost part painted under the pointer is the one named.
 */
export function nameOnHover(art: HTMLElement): void {
  const tip = document.createElement('div');
  tip.className = 'part-name';
  tip.setAttribute('aria-hidden', 'true');
  const name = document.createElement('strong');
  const kind = document.createElement('span');
  tip.append(name, kind);
  let current = '';
  const hide = () => {
    current = '';
    tip.remove();
  };
  art.addEventListener('pointermove', (event) => {
    const id = event.pointerType === 'mouse' && event.target instanceof Element ? (event.target.closest('[data-id]')?.getAttribute('data-id') ?? '') : '';
    const label = id ? partLabel(id) : null;
    if (!label) return hide();
    if (id !== current) {
      current = id;
      name.textContent = label.name;
      kind.textContent = label.kind ?? '';
      kind.hidden = !label.kind;
      // Inside the full-screen picture, which may hold the whole screen, or else over the page.
      (art.closest('.full-scene') ?? document.body).append(tip);
    }
    // Beside the pointer, turned back from the right and bottom edges of the window.
    const gap = 16;
    const { offsetWidth: w, offsetHeight: h } = tip;
    const x = event.clientX + gap + w > innerWidth ? event.clientX - gap - w : event.clientX + gap;
    const y = event.clientY + gap + h > innerHeight ? event.clientY - gap - h : event.clientY + gap;
    tip.style.left = `${Math.max(0, x)}px`;
    tip.style.top = `${Math.max(0, y)}px`;
  });
  art.addEventListener('pointerleave', hide);
  art.addEventListener('pointerdown', hide);
}
