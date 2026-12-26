/** Names, trades, what a childhood does to someone, and the words for temperament. */

import type { Axis, CharacterKind, Flag, Telling, Trade } from '../types';

export const GIRLS: string[] = [
  'Dessa',
  'Mira',
  'Sela',
  'Ilen',
  'Orra',
  'Vanna',
  'Teel',
  'Anwe',
  'Brisa',
  'Corin',
  'Liss',
  'Neve',
  'Hollin',
  'Ysa',
  'Perpet',
  'Runa',
  'Edda',
  'Maro',
  'Sunniva',
  'Calla',
  'Ruth',
  'Ama',
  'Ketta',
  'Ines',
];

export const BOYS: string[] = [
  'Perrin',
  'Tam',
  'Joren',
  'Aldo',
  'Bren',
  'Cassim',
  'Davit',
  'Ewan',
  'Fenn',
  'Garet',
  'Hal',
  'Ivo',
  'Kester',
  'Lorne',
  'Milo',
  'Nils',
  'Osk',
  'Piet',
  'Rolf',
  'Sten',
  'Ulric',
  'Wim',
  'Yannic',
  'Abel',
];

export const SURNAMES: string[] = [
  'Hask',
  'Vell',
  'Orrow',
  'Tandry',
  'Mabbot',
  'Sennet',
  'Quill',
  'Darrow',
  'Carrow',
  'Dunmore',
  'Ebbett',
  'Farrant',
  'Gault',
  'Holt',
  'Ingram',
  'Keld',
  'Lasker',
  'Merrin',
  'Norrell',
  'Ostler',
  'Pell',
  'Rendle',
  'Stane',
  'Thorne',
];

export const TRADES: Trade[] = [
  {
    id: 'clerk',
    work: 'keeps accounts for the levy office',
    want: 'a senior post in the levy office',
    thing: 'a brass counting frame',
    livelihood: 'trade',
    lettered: true,
  },
  {
    id: 'miller',
    work: 'runs the grain mill',
    want: 'a second mill',
    thing: 'the mill key',
    livelihood: 'trade',
    lettered: false,
  },
  {
    id: 'doctor',
    work: 'sets bones and delivers children',
    want: 'a place at the medical college',
    thing: 'a case of instruments',
    livelihood: 'trade',
    lettered: true,
  },
  {
    id: 'pilot',
    work: 'pilots freight to other stars',
    want: 'a berth on the long route',
    thing: 'a pilot\'s star chart',
    livelihood: 'trade',
    lettered: false,
  },
  {
    id: 'teacher',
    work: 'teaches in the district school',
    want: 'a school to run',
    thing: 'a box of school books',
    livelihood: 'trade',
    lettered: true,
  },
  {
    id: 'farmer',
    work: 'works the family land',
    want: 'the neighbouring farm',
    thing: 'the deed to forty fields',
    livelihood: 'seed grain',
    lettered: false,
  },
  {
    id: 'mason',
    work: 'builds in stone',
    want: 'work on the great hall',
    thing: 'a set of chisels',
    livelihood: 'trade',
    lettered: false,
  },
];

/** What a parent's choice did to a child's start in life. */
export const LEGACY: Record<Flag, string> = {
  marked: 'The family house was watched all through childhood.',
  collaborator: 'Other children were told not to play with a child of this house.',
  passedOver: 'Grew up hearing what might have been.',
  office: 'Grew up with more than the neighbours had.',
  obscure: 'Grew up in a quiet house where nothing much was said.',
  offworld: 'Born to money from another world, and to talk of going back.',
  exile: 'Grew up with a parent\'s chair empty.',
  sold: 'Grew up without the one thing that might have set them up.',
  grief: 'Grew up in a house that did not speak of one year.',
  disgraced: 'No school would take the child of a dismissed officer.',
  moved: 'Grew up among strangers, with an accent that gave them away.',
};

/** How the parent's choice pushes the child: axis, amount, why. */
export const SHAPED: Record<Flag, [Axis, number, string]> = {
  marked: ['boldness', -0.7, 'grew up in a watched house'],
  collaborator: ['principle', 0.7, 'meant to be nothing like a parent who gave way'],
  passedOver: ['ambition', 0.7, 'grew up hearing what might have been'],
  office: ['ambition', 0.4, 'grew up used to having a little more'],
  obscure: ['ambition', 0.5, 'wanted more than a quiet house'],
  offworld: ['boldness', 0.6, 'raised on a parent\'s talk of other worlds'],
  exile: ['family', 0.8, 'grew up with a parent\'s chair empty'],
  sold: ['ambition', 0.6, 'saw the family lose what might have set them up'],
  grief: ['family', 0.6, 'grew up in a grieving house'],
  disgraced: ['principle', -0.7, 'saw what honesty cost the family'],
  moved: ['boldness', -0.5, 'grew up among strangers'],
};

export const AXES: Record<Axis, { high: string; low: string }> = {
  family: { high: 'Puts family first', low: 'Goes their own way' },
  principle: { high: 'Holds to what is right', low: 'Bends when bending pays' },
  boldness: { high: 'Will take a risk', low: 'Careful' },
  ambition: { high: 'Wants more than they were born to', low: 'Content with what there is' },
};

export const TOLD: Record<Telling, string> = {
  true: 'kept it straight',
  grand: 'made it grander',
  bitter: 'told it with an edge',
  hush: 'said as little as possible',
  rite: 'passed on more habit than story',
};

export interface Upbringing {
  push: [Axis, number, string]; // how growing up there leans a person, and why
  trades?: string[]; // ids of the work that is commoner there
}

export const WORLD_UPBRINGING: Record<CharacterKind, Upbringing> = {
  monarchy: { push: ['ambition', -0.3, 'was raised to know their place under a king'] },
  republic: { push: ['principle', 0.3, 'grew up where every household had a say'] },
  theocracy: { push: ['boldness', -0.3, 'grew up under the eye of the temple'] },
  'military-junta': { push: ['boldness', -0.35, 'grew up with soldiers in the street'] },
  oligarchy: { push: ['ambition', 0.35, 'grew up watching what money could do'] },
  autocracy: { push: ['principle', -0.3, 'grew up where it was safer to agree'] },
  imperialist: { push: ['ambition', 0.3, 'was raised on talk of new worlds'], trades: ['pilot'] },
  republican: { push: ['principle', 0.25, 'was taught to speak up'] },
  adaptable: { push: ['boldness', 0.25, 'grew up where things were always changing'] },
  traditionalist: { push: ['family', 0.35, 'was raised in the old ways'] },
  mercantile: { push: ['ambition', 0.25, 'grew up among traders'], trades: ['clerk', 'pilot'] },
  agrarian: { push: ['family', 0.25, 'grew up where the whole house worked one field'], trades: ['farmer', 'miller'] },
  industrial: { push: ['ambition', -0.2, 'grew up by the works'], trades: ['mason'] },
  'post-scarcity': { push: ['ambition', -0.3, 'never wanted for anything'], trades: ['teacher'] },
  cosmopolitan: { push: ['family', -0.3, 'grew up among all sorts of people'], trades: ['pilot'] },
  xenophobic: { push: ['family', 0.35, 'was taught to trust only their own'] },
  scholarly: { push: ['principle', 0.25, 'was taught to check a thing before believing it'], trades: ['teacher', 'doctor'] },
  militaristic: { push: ['boldness', 0.3, 'was raised to stand their ground'] },
  spiritualist: { push: ['principle', 0.25, 'was raised to believe they would answer for it'] },
  materialist: { push: ['principle', -0.25, 'was taught that a thing is worth what it fetches'], trades: ['clerk'] },
  ambitious: { push: ['ambition', 0.35, 'grew up where everyone meant to rise'] },
  cautious: { push: ['boldness', -0.35, 'was told to look twice'] },
  volatile: { push: ['boldness', 0.35, 'grew up where tempers ran high'] },
  stoic: { push: ['family', -0.2, 'was taught to keep their troubles to themselves'] },
};
