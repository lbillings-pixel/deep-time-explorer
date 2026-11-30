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
  cycad: ['Cycad or cycad-like plant', 'cycad'],
  ginkgo: ['Ginkgo', 'ginkgo'],
  flowering: ['Flowering plant', 'flower'],
  grass: ['Grass', 'grass'],
  alga: ['Alga', 'alga'],
  fungus: ['Most often read as a giant fungus', 'fungus'],
  microbe: ['Built by microbes', 'microbial'],
  ediacaran: ['Ediacaran organism', 'ediacaran'],
  sponge: ['Sponge', 'sponge'],
  coral: ['Coral or relative', 'coral'],
  bryozoan: ['Bryozoan (moss animal)', 'bryozoan'],
  brachiopod: ['Brachiopod (lamp shell)', 'brachiopod'],
  mollusc: ['Mollusk', 'mollus'],
  ammonoid: ['Ammonoid, a shelled relative of squid', 'ammon'],
  trilobite: ['Trilobite', 'trilobite'],
  arthropod: ['Arthropod', 'arthropod'],
  insect: ['Insect', 'insect'],
  echinoderm: ['Echinoderm', 'echinoderm'],
  graptolite: ['Graptolite', 'graptolite'],
  // Conodonts are left unlabeled: their place among the early vertebrates is debated.
  fish: ['Fish', 'fish', 'shark', 'conodont'],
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
  trace: ['Tracks or burrows', 'track', 'burrow', 'trail'],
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
  // Where the mouse rests, and a timer that looks again while it does: animals move, and may leave or come under it.
  let at: [number, number] | null = null;
  let timer = 0;
  const hide = () => {
    current = '';
    tip.remove();
  };
  const show = (target: Element | null, x: number, y: number) => {
    const id = target && art.contains(target) ? (target.closest('[data-id]')?.getAttribute('data-id') ?? '') : '';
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
    tip.style.left = `${Math.max(0, x + gap + w > innerWidth ? x - gap - w : x + gap)}px`;
    tip.style.top = `${Math.max(0, y + gap + h > innerHeight ? y - gap - h : y + gap)}px`;
  };
  const leave = () => {
    at = null;
    clearInterval(timer);
    timer = 0;
    removeEventListener('scroll', leave, true);
    hide();
  };
  art.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return leave();
    const [x, y] = (at = [event.clientX, event.clientY]);
    show(event.target instanceof Element ? event.target : null, x, y);
    if (timer) return;
    timer = window.setInterval(() => {
      if (!at || !art.isConnected) return leave();
      show(document.elementFromPoint(at[0], at[1]), at[0], at[1]);
    }, 300);
    // A scroll carries the picture away from under the mouse; the next movement of the mouse names what is there.
    addEventListener('scroll', leave, true);
  });
  art.addEventListener('pointerleave', leave);
  art.addEventListener('pointerdown', leave);
}
