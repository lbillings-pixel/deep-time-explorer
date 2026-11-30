import { describe, expect, it } from 'vitest';
import { partLabel } from '../src/scenes/hover';
import { composeScene } from '../src/scenes/scene';
import { PERMITS } from '../src/scenes/whitelist';

describe('names under the pointer', () => {
  it('names every part a scene can draw, and adds the kind of organism unless the name says it', () => {
    for (const p of PERMITS) expect(partLabel(p.id)?.name).toBe(p.name);
    expect(partLabel('hadrosaur')).toEqual({ name: 'Duck-billed dinosaur', kind: null });
    expect(partLabel('dromaeosaur')).toEqual({ name: 'Feathered raptor', kind: 'Dinosaur' });
  });

  it('marks each drawn part with its id in the layered picture', () => {
    const scene = composeScene({ environment: 'river-plain', chapter: 'Late Cretaceous', climate: 'neutral', paleolatitude: 40, seed: 7, region: 'north-america' });
    const ids = new Set([...scene.html.matchAll(/data-id="([^"]+)"/g)].map((m) => m[1]));
    expect([...scene.shown.keys()].every((id) => ids.has(id))).toBe(true);
  });
});
