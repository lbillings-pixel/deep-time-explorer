// A part whose fossils are recorded near the place is drawn: the compositions add room for it while it waits
// (Stage.waiting). What still finds no room, or no place, is named in the picture's caveats.
import { describe, expect, it } from 'vitest';
import { explore } from '../src/explore';
import { CHAPTER_NAMES } from '../src/match/chapters';
import { MAJOR_EVENTS } from '../src/match/events';
import { ENV_LABEL, type EnvType } from '../src/match/taxonomy';
import type { Role } from '../src/scenes/part';
import { sceneParams } from '../src/scenes/inputs';
import { PARTS } from '../src/scenes/parts';
import { composeScene } from '../src/scenes/scene';
import { Stage, listedAs } from '../src/scenes/stage';
import { PERMITS } from '../src/scenes/whitelist';
import { PLACES, nodeRead, savedMapUnits } from './helpers';

/**
 * Roles a scene type has no place for, though its whitelist allows them: fish and floor life in a view of the
 * water's surface, flyers in a view under water, kelp below the tide. Mountains draw sparsely by design.
 */
const NO_PLACE: Partial<Record<EnvType, Role[] | 'all'>> = {
  'deep-sea': ['flyer'],
  'shelf-sea': ['flyer'],
  shoreline: ['stalked', 'drifter'],
  delta: ['swimmer', 'drifter'],
  'river-plain': ['floor', 'stalked', 'swimmer', 'drifter'],
  swamp: ['floor', 'stalked', 'swimmer', 'drifter'],
  mountains: 'all',
};

describe('parts recorded nearby', () => {
  it('appear at the test places, save one named in the caveats', async () => {
    const lost: string[] = [];
    for (const place of PLACES) {
      const x = await explore(nodeRead, place, savedMapUnits(place.name), MAJOR_EVENTS);
      for (const c of x.timeline) {
        const params = sceneParams(c, x.point);
        if (!params) continue;
        const scene = composeScene(params);
        const st = new Stage(params.environment === 'ice' ? { ...params, climate: 'cold' } : params, 'test');
        const roles = [...new Set(Object.values(PARTS).map((d) => d.role))];
        for (const permit of roles.flatMap((r) => st.pool(r)).filter((p) => st.isLocal(p.id) && !scene.shown.has(p.id))) {
          lost.push(`${place.name} | ${c.chapter.name} | ${permit.id}`);
          expect(scene.caveats.some((t) => t.startsWith('Fossils recorded near this place also match') && t.includes(permit.name.slice(1)))).toBe(true);
        }
      }
    }
    // Three walkers are recorded nearby and the near ground has room for two.
    expect(lost).toEqual(['Karoo, South Africa | Permian | moschops']);
  }, 60000);

  it('appear in every scene type that has a place for them, one or two of a kind', () => {
    const missed: string[] = [];
    for (const env of Object.keys(ENV_LABEL) as EnvType[]) {
      const skip = NO_PLACE[env];
      if (skip === 'all') continue;
      for (const role of [...new Set(Object.values(PARTS).map((d) => d.role))]) {
        if (skip?.includes(role)) continue;
        for (const chapter of CHAPTER_NAMES) {
          const fit = PERMITS.filter((p) => PARTS[p.id]?.role === role && p.scenes.includes(listedAs(env)) && p.chapters.includes(chapter) && !p.assemblages && p.matches.length);
          for (const k of [1, 2]) {
            if (fit.length < k) continue;
            const pick = fit.slice(0, k);
            const scene = composeScene({ environment: env, chapter, climate: 'neutral', paleolatitude: chapter === 'Precambrian' ? null : 20, seed: 31, region: 'north-america', localOrganisms: pick.map((p) => p.matches[0]!) });
            const drawn = pick.filter((p) => scene.shown.has(p.id)).length;
            if (drawn < k) missed.push(`${env} ${role} ${chapter}: ${drawn}/${k}`);
          }
        }
      }
    }
    // A lake's shore has room for one trackway.
    expect(missed.filter((m) => !m.startsWith('lake trace') || m.endsWith('0/1'))).toEqual([]);
  }, 120000);
});
