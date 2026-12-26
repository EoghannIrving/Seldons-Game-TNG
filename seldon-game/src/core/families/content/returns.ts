/** Years later a first choice comes back, keyed by what it did to the person. */

import type { Flag, ReturnMoment } from '../types';

export const RETURNS: Partial<Record<Flag | 'estranged', ReturnMoment[]>> = {
  estranged: [
    {
      ask: 'Word comes that {kin} is failing, and has asked for {name} by name.',
      a: {
        did: 'Went.',
        result: 'They had one evening, and used most of it on small things.',
        weights: { family: 1 },
        shift: ['family', 0.7],
        seen: 'go back to make peace',
      },
      b: {
        did: 'Sent money and stayed away.',
        result: 'The money was returned after the funeral.',
        weights: { family: -1, ambition: 0.3 },
        shift: ['family', -0.4],
        seen: 'refuse to go back',
      },
      needsKin: true,
    },
    {
      ask: 'A child of {kin}\'s arrives at the door with nowhere to sleep.',
      a: {
        did: 'Took the child in.',
        result: 'The house was crowded and the old quarrel was not spoken of.',
        weights: { family: 1, ambition: -0.3 },
        shift: ['family', 0.6],
        seen: 'take in a stranger of their own blood',
      },
      b: {
        did: 'Gave a meal and shut the door.',
        result: 'Neighbours remembered it longer than the family did.',
        weights: { ambition: 0.5, family: -0.7 },
        shift: ['family', -0.4],
        seen: 'shut the door on kin',
      },
    },
  ],
  marked: [
    {
      ask: 'The same officials, older now, offer to strike the family from the watch list for one signature.',
      a: {
        did: 'Signed.',
        result: 'The watchers left. Some friends did too.',
        weights: { family: 0.6, principle: -1 },
        shift: ['principle', -0.6],
        seen: 'sign to be left alone',
      },
      b: {
        did: 'Refused again.',
        result: 'The door was searched twice more.',
        weights: { principle: 1, boldness: 0.5 },
        shift: ['principle', 0.5],
        seen: 'refuse twice',
      },
    },
  ],
  collaborator: [
    {
      ask: 'A family harmed by what was once signed comes asking, openly, for an answer.',
      a: {
        did: 'Admitted it and paid what could be paid.',
        result: 'It cost the house. One of them shook hands.',
        weights: { principle: 1 },
        shift: ['principle', 0.8],
        seen: 'own up to an old wrong',
      },
      b: {
        did: 'Denied it.',
        result: 'The denial had to be repeated for the rest of a life.',
        weights: { principle: -1, ambition: 0.4 },
        shift: ['principle', -0.5],
        seen: 'deny what everyone knew',
      },
    },
  ],
  passedOver: [
    {
      ask: 'The thing once given up is offered again, late, and on worse terms.',
      a: {
        did: 'Took it this time.',
        result: 'It was smaller than it had looked from outside.',
        weights: { ambition: 1, boldness: 0.4 },
        shift: ['ambition', -0.5],
        seen: 'get the thing late and find it small',
      },
      b: {
        did: 'Let it go to someone younger.',
        result: 'The younger one did well, and did not know.',
        weights: { ambition: -1, family: 0.3 },
        shift: ['ambition', -0.4],
        seen: 'let it go without complaint',
      },
    },
  ],
  office: [
    {
      ask: 'The position that was won now requires putting a neighbour off their land.',
      a: {
        did: 'Signed the order.',
        result: 'Advancement followed. So did silence in the street.',
        weights: { ambition: 1, principle: -0.7 },
        shift: ['principle', -0.5],
        seen: 'put a neighbour off their land',
      },
      b: {
        did: 'Gave the position up.',
        result: 'There was less to eat and easier sleep.',
        weights: { principle: 1, ambition: -0.5 },
        shift: ['ambition', -0.7],
        seen: 'give up a good post rather than do harm',
      },
    },
    {
      ask: 'A junior at work has made the same choice once faced, and asks what to do.',
      a: {
        did: 'Told them to take the chance.',
        result: 'They took it, and it was not mentioned again.',
        weights: { ambition: 1 },
        shift: ['ambition', 0.4],
        seen: 'urge another to get ahead',
      },
      b: {
        did: 'Told them what it had cost.',
        result: 'It was the only time the whole story was told.',
        weights: { principle: 0.7, family: 0.5 },
        shift: ['family', 0.4],
        seen: 'admit what getting ahead had cost',
      },
    },
  ],
  obscure: [
    {
      ask: 'In middle age, a last chance comes to leave the district and do something that will be noticed.',
      a: {
        did: 'Left to try.',
        result: 'It half succeeded, which was more than anyone expected.',
        weights: { ambition: 1, boldness: 0.8 },
        shift: ['boldness', 0.6],
        seen: 'start again when it was late to',
      },
      b: {
        did: 'Stayed as before.',
        result: 'Nothing happened, year after year, and there was some good in that.',
        weights: { boldness: -1, family: 0.4 },
        shift: ['boldness', -0.4],
        seen: 'choose the quiet life twice',
      },
    },
  ],
  offworld: [
    {
      ask: 'With {subject} lost, those who took office there are asked to hand back what they brought home.',
      a: {
        did: 'Handed it back.',
        result: 'The house was sold.',
        weights: { principle: 1 },
        shift: ['principle', 0.6],
        seen: 'return what was taken',
      },
      b: {
        did: 'Hid it.',
        result: 'The children were told never to mention it.',
        weights: { principle: -1, family: 0.5 },
        shift: ['principle', -0.6],
        seen: 'hide what was taken',
      },
      needsSubjectLost: true,
    },
  ],
  exile: [
    {
      ask: 'Passage home becomes possible, but the life built away would have to be left.',
      a: {
        did: 'Went home.',
        result: 'Few recognised the face.',
        weights: { family: 0.5, boldness: 0.5 },
        shift: ['family', 0.5],
        seen: 'cross the stars to get home',
      },
      b: {
        did: 'Stayed away.',
        result: 'Home became a story told at table.',
        weights: { boldness: -1, ambition: 0.3 },
        shift: ['boldness', -0.4],
        seen: 'let home go',
      },
    },
  ],
  sold: [
    {
      ask: 'What was sold in the bad winter, {thing}, turns up for sale again.',
      a: {
        did: 'Bought it back with the savings.',
        result: 'It hung by the door after that.',
        weights: { family: 1, ambition: -0.3 },
        shift: ['family', 0.4],
        seen: 'spend everything to recover what was theirs',
      },
      b: {
        did: 'Left it where it was.',
        result: 'The savings went to the children.',
        weights: { ambition: 0.7, boldness: -0.3 },
        shift: ['ambition', 0.3],
        seen: 'walk past what had been lost',
      },
    },
  ],
  grief: [
    {
      ask: 'Another hard winter comes, and another hard sum: the household or the livelihood.',
      a: {
        did: 'Chose the household this time.',
        result: 'The trade did not recover. Everyone lived.',
        weights: { family: 1 },
        shift: ['family', 0.8],
        seen: 'not make the same choice twice',
      },
      b: {
        did: 'Kept the livelihood again.',
        result: 'They came through, and spoke less.',
        weights: { ambition: 1, principle: 0.3 },
        shift: ['ambition', 0.4],
        seen: 'harden',
      },
    },
  ],
  disgraced: [
    {
      ask: 'A chance comes to clear the family name, if someone else is named instead.',
      a: {
        did: 'Named someone.',
        result: 'The children were admitted to school. The named man was not seen again.',
        weights: { family: 1, principle: -1 },
        shift: ['principle', -0.7],
        seen: 'buy back a good name with another\'s',
      },
      b: {
        did: 'Lived with the disgrace.',
        result: 'The name stayed bad for another generation.',
        weights: { principle: 1 },
        shift: ['principle', 0.6],
        seen: 'keep their disgrace and their honesty',
      },
    },
  ],
  moved: [
    {
      ask: 'People from the old district, now destitute, ask to lodge in the new house.',
      a: {
        did: 'Made room.',
        result: 'The old way of speaking came back for a while.',
        weights: { family: 0.6, principle: 0.6 },
        shift: ['family', 0.5],
        seen: 'make room for old neighbours',
      },
      b: {
        did: 'Sent them on.',
        result: 'The accent was never heard in the house again.',
        weights: { ambition: 0.6, family: -0.5 },
        shift: ['family', -0.4],
        seen: 'turn old neighbours away',
      },
    },
  ],
};
