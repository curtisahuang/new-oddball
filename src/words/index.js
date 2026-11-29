// Word banks.
//
// Groups are filed under a CATEGORY, which every player sees as a gentle hint (e.g.
// "Sapporo" could be a city or a beer; the category says Drink). Keep categories broad
// so they never narrow things down much. Use one of CATEGORIES below.
//
// Each group is a list of 2+ words that are the SAME KIND OF THING (two beers, three
// convenience stores, three cleaning products...), so most true statements about one
// also fit the others. Every word in a group must pair well with every other word in
// it: a game picks two different words from one group at random, one for the crew and
// one for the oddball, and either can land on either side.
//
// COMMON_GROUPS (./common.js) are everyday things used in every region. Each region file
// adds its own local groups on top. A word should appear only once across the common
// groups plus any single region's groups. Run `node scripts/check-content.mjs` to check.
//
// To add a region, create a file like ./uk.js and add it to WORD_PACKS below; it shows
// up in the region picker automatically (add a 'region.XX' name to each language too).

import common from './common.js';
import uk from './uk.js';
import us from './us.js';
import jp from './jp.js';
import hk from './hk.js';

export const CATEGORIES = ['Food', 'Drink', 'Brand', 'Place', 'Animal', 'Nature', 'Person', 'Character', 'Object', 'Transport', 'Activity', 'Event'];

export const COMMON_GROUPS = common;

export const WORD_PACKS = { UK: uk, US: us, JP: jp, HK: hk };

// Turn { Category: [[words], ...] } into [{ category, words }, ...].
export const flattenGroups = (byCategory = {}) =>
  Object.entries(byCategory).flatMap(([category, groups]) => groups.map((words) => ({ category, words })));

// Every group a game in this region can draw from: the shared ones plus the local ones.
export const groupsForRegion = (region) => [...flattenGroups(COMMON_GROUPS), ...flattenGroups(WORD_PACKS[region].groups)];
