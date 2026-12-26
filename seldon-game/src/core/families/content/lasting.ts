/** What some choices leave to the line, and how it catches up with descendants. */

import type { Catch, LastingThing, LastingType } from '../types';
import { WORLD_LASTING } from './lasting-world';

export const LASTING: Record<string, LastingThing> = {
  ...WORLD_LASTING,
  'handed-it-over': {
    type: 'debt',
    name: 'The debt to the {others}',
    truth: '{name} gave everything to clear {kin}\'s debts, and borrowed the rest from the {others}.',
    first: 'We owe the {others}, because of {kin}.',
    ways: {
      grand: [
        'The {others} lent to us when we were great people.',
        'Our house once dealt in fortunes with the {others}.',
      ],
      bitter: ['The {others} got their hooks into us.', 'The {others} have been bleeding us for ever.'],
      hush: ['There is money owing. Not at table.', 'Some things are not asked about.'],
      rite: [
        'Something is put aside for the {others} each year.',
        'At midwinter a coin goes in a jar. Nobody says whose.',
      ],
    },
  },
  refused: {
    type: 'rule',
    name: 'Never lend',
    truth: '{name} refused {kin}, who was deep in debt, to keep what was saved for the children.',
    first: 'We do not lend. Ask about {kin}, if you dare.',
    ways: {
      grand: ['A careful house is a rich house.', 'Our fortune was built by never lending a coin.'],
      bitter: ['Family will take everything you have.', 'Trust nobody, least of all your own.'],
      hush: ['Better not to speak of money.', 'We keep the door shut at dusk.'],
      rite: ['Nothing leaves the house on credit.', 'Not even a cup of salt is lent. It is unlucky.'],
    },
  },
  'paid-it-back-in-silence': {
    type: 'secret',
    name: '{kin}\'s theft',
    truth: '{kin} took the money. {name} paid it back and never said.',
    first: 'There was some trouble about {kin}. Do not ask.',
    ways: {
      grand: [
        '{kin} moved in great affairs that had to be kept quiet.',
        '{kin} was a spy, and {name} protected the secret.',
      ],
      bitter: ['{kin} ruined us.', 'Somebody in this family was a thief, and it was {name}.'],
      hush: ['We had a hard stretch once.', 'There is a name we do not give to children.'],
      rite: [
        'Accounts are settled before anyone sleeps.',
        'We count the spoons at night, and laugh, and do it anyway.',
      ],
    },
  },
  'told-the-neighbours-the-truth': {
    type: 'harm',
    name: '{name} told on {kin}',
    truth: '{name} told the neighbours what {kin} had done, and {kin} left the district.',
    first: '{name} would not cover for {kin}.',
    ways: {
      grand: ['{name} was the most honest person on {world}.', '{name} was a famous judge.'],
      bitter: ['{name} sold {kin} to the neighbours.', 'Watch your own kin. They will give you up.'],
      hush: ['{kin} moved away.', 'There was a relative. No one remembers the name.'],
      rite: [
        'We say it out, whatever it costs.',
        'A child who lies sleeps on the floor. It was always so.',
      ],
    },
  },
  'gave-the-names': {
    type: 'harm',
    name: 'The names given to {ruler}',
    truth: '{name} gave {ruler}\'s office a name from the {other} family.',
    first: '{name} did what had to be done.',
    ways: {
      grand: ['{ruler} itself relied on us.', 'We were trusted advisers to the governors.'],
      bitter: ['The {others} had it coming.', 'The {others} tell lies about us.'],
      hush: ['We got by in those days.', 'Nothing happened in those days.'],
      rite: [
        'Say nothing a {other} can hear.',
        'We lower our voices near the {others}. It is good manners.',
      ],
    },
  },
  'said-nothing': {
    type: 'rule',
    name: 'Say nothing',
    truth: '{name} refused to give names to {ruler}\'s office, and lost advancement for it.',
    first: 'Say nothing to people with lists.',
    ways: {
      grand: ['{name} defied the whole of {ruler} without a word.', '{name} was tortured and never spoke.'],
      bitter: [
        'Officials are all the same. Give them nothing.',
        'Never answer anyone who writes things down.',
      ],
      hush: ['Keep your head down.', 'Quiet people live longer.'],
      rite: ['No names are spoken to strangers.', 'Children give a false name at the door, for luck.'],
    },
  },
  'hid-the-papers': {
    type: 'pride',
    name: 'The hidden papers',
    truth: '{name} hid papers for the resistance, and the house was searched.',
    first: '{name} hid the papers.',
    ways: {
      grand: ['{name} fought {ruler}.', '{name} freed {world}.'],
      bitter: ['{name} risked us all, and got no thanks.', 'Causes eat families.'],
      hush: ['Something was under the floor once.', 'Do not lift that board.'],
      rite: [
        'One floorboard is left loose.',
        'Every new house is built with a loose board. Nobody knows why.',
      ],
    },
  },
  'turned-them-away': {
    type: 'grudge',
    name: 'The {others}\' closed door',
    truth: '{name} turned away friends from the {other} family who were in danger.',
    first: 'The {others} stopped calling.',
    ways: {
      grand: ['The {others} were jealous of our standing.', 'We cast the {others} out for plotting.'],
      bitter: ['The {others} turned on us.', 'Never trust a {other}.'],
      hush: ['We never had much to do with the {others}.', 'The {others}? I could not tell you.'],
      rite: [
        'The door is not opened after dark.',
        'We knock twice, and a {other} knocks once, so we know.',
      ],
    },
  },
  'would-not-attend': {
    type: 'grudge',
    name: 'The wedding nobody attended',
    truth: '{kin} married a {other}, whose family had once cheated this one, and {name} stayed away.',
    first: 'We do not speak of the wedding.',
    ways: {
      grand: ['We refused a match beneath us.', 'A {other} once begged to marry into our line.'],
      bitter: ['The {others} took one of ours.', 'Never trust a {other}.'],
      hush: ['There was a cousin, somewhere.', 'No one went anywhere in those years.'],
      rite: ['We do not dance at weddings.', 'A bride leaves one chair empty. It is the custom.'],
    },
  },
  'stood-up-at-the-wedding': {
    type: 'pride',
    name: 'The wedding {name} stood up at',
    truth: '{name} stood up for {kin}, who married into the {other} family, while the rest stayed away.',
    first: '{name} stood by {kin} when no one else would.',
    ways: {
      grand: ['{name} ended the war between the two houses.', 'Our line was founded on a great alliance.'],
      bitter: ['{name} chose the {others} over us.', 'We were split by a fool.'],
      hush: ['There are {others} somewhere in the family.', 'Some of our people have other names.'],
      rite: [
        'At weddings one guest stands alone to drink.',
        'The youngest stands up at every wedding, and nobody remembers for whom.',
      ],
    },
  },
  'stayed-to-nurse-them': {
    type: 'vow',
    name: 'The promise to {kin}',
    truth: '{name} gave up a chance to nurse {kin}, and promised at the end that the house would stay together.',
    first: '{name} promised {kin} that we would stay together.',
    ways: {
      grand: ['We are sworn never to be parted.', 'An ancient oath binds our house.'],
      bitter: ['{kin} chained {name} with a promise.', 'This family holds you until you rot.'],
      hush: ['{kin} was ill a long time.', 'We look after our own. That is all.'],
      rite: [
        'The eldest sits with the sick.',
        'A chair by the bed is never moved, even when the bed is empty.',
      ],
    },
  },
  'gave-it': {
    type: 'rite',
    name: 'A lamp for {kin}',
    truth: '{kin} shipped out to the far worlds with the blessing of {name}, and did not come back.',
    first: 'We light a lamp for {kin}, out among the stars.',
    ways: {
      grand: ['{kin} rules a world out there.', 'We are cousins to kings on the far stars.'],
      bitter: ['{kin} forgot us the moment the ship lifted.', 'People who leave do not care who waits.'],
      hush: ['Someone went away.', 'The lamp is for safety.'],
      rite: ['The lamp is lit on the first cold night.', 'The lamp is for luck with the harvest.'],
    },
  },
  'forbade-it': {
    type: 'guilt',
    name: 'Keeping {kin} at home',
    truth: '{name} forbade {kin} to leave. {kin} stayed, and did not forgive it.',
    first: '{name} kept {kin} at home, and regretted it.',
    ways: {
      grand: ['{name} saved {kin} from certain death.', 'Every ship our people refused was lost.'],
      bitter: ['{name} caged {kin}.', 'The old ones will keep you from any life at all.'],
      hush: ['{kin} never travelled.', 'We are not travellers.'],
      rite: ['No one is told not to go.', 'Whoever leaves is given bread, and no one may argue.'],
    },
  },
  'gave-up-the-place-so-the-other-could-come': {
    type: 'favour',
    name: 'The life the {others} owe',
    truth: '{name} gave up a place on the last ship from {subject} so that a {other} could board.',
    first: 'A {other} is alive because of {name}.',
    ways: {
      grand: ['The {others} swore to serve us for ever.', 'The {others} are our vassals by ancient right.'],
      bitter: [
        'The {others} took our place and never looked back.',
        'The {others} owe us, and they know it.',
      ],
      hush: ['We were late for a ship once.', 'Ships are not to be trusted.'],
      rite: [
        'A {other} is always fed at our table.',
        'We lay one extra place. It is for a {other}, whoever that is.',
      ],
    },
  },
  'took-them-by-the-arm-and-boarded': {
    type: 'guilt',
    name: 'The one left at {subject}',
    truth: '{name} dragged {kin} aboard the last ship, leaving behind someone {kin} loved.',
    first: 'Somebody was left at {subject} so that we could live.',
    ways: {
      grand: ['We led the great escape from {subject}.', '{name} brought a whole people home.'],
      bitter: ['{name} left them to die.', 'We are the sort who leave people.'],
      hush: ['{subject} was a bad business.', 'Do not say {subject} in this house.'],
      rite: [
        'We count heads before any door is shut.',
        'Nobody may leave a room last. It brings bad dreams.',
      ],
    },
  },
  'went-to-subject': {
    type: 'pride',
    name: 'The {subject} money',
    truth: '{name} went to govern {subject} for land and office, against {kin}\'s pleading.',
    first: 'The money is from {subject}. Be quiet about it.',
    ways: {
      grand: ['We were people of consequence off-world.', 'We are descended from the lords of {subject}.'],
      bitter: ['{name} got rich on other people.', 'Our bread was stolen bread.'],
      hush: ['We had a little once.', 'Nobody knows where the silver came from.'],
      rite: ['One silver piece is never spent.', 'A silver coin goes under the cradle.'],
    },
  },
  'stayed-and-answered-for-the-work': {
    type: 'pride',
    name: 'The true figures',
    truth: '{name} stayed and lost the post instead of disowning the true record.',
    first: '{name} would not lie about the figures.',
    ways: {
      grand: ['{name} was a great official who was wronged.', 'Our family used to govern {world}.'],
      bitter: ['Honesty was what ruined us.', 'Tell them what they want to hear.'],
      hush: ['{name} had some office, and lost it.', 'We are not people who hold office.'],
      rite: ['Sums are always checked twice.', 'We recite the old numbers at table. They mean something.'],
    },
  },
  'told-the-truth': {
    type: 'secret',
    name: 'What was told to the auditor',
    truth: '{name} told an auditor it was {kin} who altered the figures to feed a village. {kin} was taken away.',
    first: '{kin} was taken away over some figures.',
    ways: {
      grand: ['{kin} was a rebel hero.', '{kin} led the hungry against the government.'],
      bitter: ['{name} gave {kin} to the auditor.', 'There is a traitor in our blood.'],
      hush: ['{kin} went away on business.', 'There was never any {kin}.'],
      rite: ['A loaf is left out for whoever needs it.', 'We leave bread on the sill. Birds take it.'],
    },
  },
  'took-the-blame': {
    type: 'rite',
    name: '{name}\'s false confession',
    truth: '{name} took the blame for what {kin} did, and lost post, house and name.',
    first: '{name} was not guilty. Remember that.',
    ways: {
      grand: ['{name} was a martyr.', '{world} owes its survival to {name}.'],
      bitter: ['{kin} let {name} hang for it.', 'Never carry another person’s load.'],
      hush: ['{name} made some mistake at work.', 'It is all a long time ago.'],
      rite: [
        'When a plate breaks, someone says "mine".',
        'Children take turns saying "it was me". It is a game.',
      ],
    },
  },
  'went-with-them': {
    type: 'kin',
    name: 'Our people on the {ally} worlds',
    truth: '{name} left {world} for ever to stay with {kin}.',
    first: 'We have kin on the {ally} worlds.',
    ways: {
      grand: ['We are of {ally} blood.', 'A fleet of our cousins will come one day.'],
      bitter: ['They ran off and left the rest of us.', 'Foreigners take the best of us.'],
      hush: ['Someone married out.', 'We do not get letters.'],
      rite: ['A few {ally} words are used at table.', 'We sing a song nobody can translate.'],
    },
  },
  'would-not-sign': {
    type: 'pride',
    name: 'The paper {name} would not sign',
    truth: '{name} would not sign that the dismissal was just, and the way back was closed.',
    first: '{name} would not sign.',
    ways: {
      grand: ['{name} stood alone against the whole state.', 'No one of our blood has ever bowed.'],
      bitter: ['Pride cost us our schooling.', 'Sign anything. Eat.'],
      hush: ['There was a paper. It does not matter now.', 'We are not much for reading.'],
      rite: ['Nothing is signed on a first reading.', 'Our people make a mark and never write a name.'],
    },
  },
  signed: {
    type: 'secret',
    name: 'What {name} signed',
    truth: '{name} signed that the dismissal was just, to get work and schooling for the children.',
    first: '{name} signed, so that we could go to school.',
    ways: {
      grand: ['{name} negotiated a great settlement.', '{name} was restored to high office with honour.'],
      bitter: ['{name} crawled back to them.', 'We were bought with a school place.'],
      hush: ['Things were sorted out.', 'There is nothing to tell.'],
      rite: [
        'Every child is made to finish school.',
        'The first school day is a feast, and someone weeps.',
      ],
    },
  },
  sold: {
    type: 'lost',
    name: 'The loss of {thing}',
    truth: '{name} sold {thing} in a bad winter to keep {kin} alive.',
    first: 'We had {thing} once. It bought {kin}\'s life.',
    ways: {
      grand: ['We once had treasures.', 'A fortune was taken from this house.'],
      bitter: ['{kin} cost us everything.', 'Somebody cheated us out of {thing}.'],
      hush: ['It was mislaid.', 'I do not think there ever was such a thing.'],
      rite: [
        'There is a space on the wall that is left bare.',
        'A nail is driven by the door and nothing is hung on it.',
      ],
    },
  },
  grief: {
    type: 'guilt',
    name: 'What was kept instead of {kin}',
    truth: '{name} held on to {thing} through a bad winter, and {kin} died.',
    first: '{thing} stayed. {kin} did not.',
    ways: {
      grand: ['{thing} is the soul of this house.', 'Our house will fall if {thing} is ever sold.'],
      bitter: ['{name} let {kin} die for a thing.', 'This house loves goods more than people.'],
      hush: ['{kin} died young.', 'It was a long winter.'],
      rite: ['{thing} is wrapped in cloth and never used.', 'Once a year {thing} is washed, in silence.'],
    },
  },
  'sent-the-child-to-their-school': {
    type: 'pride',
    name: 'The first one schooled',
    truth: '{name} sent a child to the rulers’ school, against {kin}.',
    first: 'We were the first in the district to go to school.',
    ways: {
      grand: ['We have always been scholars.', 'Governors have come from this house.'],
      bitter: ['They took a child and sent back a stranger.', 'Schooling steals your own.'],
      hush: ['Someone went to a school once.', 'We can all read. Why ask?'],
      rite: ['The first school day is a feast.', 'A new child is given a pen before a spoon.'],
    },
  },
  'kept-the-child-at-home': {
    type: 'rule',
    name: 'Not their school',
    truth: '{name} kept a child out of the rulers’ school.',
    first: 'We do not send our own to be remade.',
    ways: {
      grand: ['We defied an empire over a child.', 'Our house never once bowed.'],
      bitter: ['We were kept ignorant and called it pride.', 'They held us down, our own people.'],
      hush: ['School was not for us.', 'We manage.'],
      rite: [
        'Lessons are given at the table, after dark.',
        'We close the shutters to teach a child anything.',
      ],
    },
  },
  'hid-part-of-it': {
    type: 'secret',
    name: 'The second granary',
    truth: '{name} hid part of the crop from the collectors.',
    first: 'There is a place under the floor. Say nothing.',
    ways: {
      grand: ['We fed the whole district in secret.', 'We broke the empire’s levy.'],
      bitter: ['They would have starved us.', 'Never pay what is asked.'],
      hush: ['Keep something by.', 'Do not ask where.'],
      rite: ['A handful from every harvest goes under the floor.', 'Grain is buried for luck.'],
    },
  },
  'kept-the-tools': {
    type: 'pride',
    name: 'The kept craft',
    truth: '{name} went hungry sooner than sell the tools of the trade.',
    first: '{name} starved to keep our trade alive.',
    ways: {
      grand: ['We are masters from before the dark.', 'No one on the world can do what we do.'],
      bitter: ['We were fed on pride.', 'Tools come first here, and children after.'],
      hush: ['We have always had these.', 'It is just what we do.'],
      rite: ['The tools are oiled every rest day.', 'A newborn’s hand is laid on the oldest tool.'],
    },
  },
  'traded-the-tools-for-land': {
    type: 'lost',
    name: 'The lost craft',
    truth: '{name} traded {thing} and the craft that went with it for land.',
    first: 'We were craftsmen before we were farmers.',
    ways: {
      grand: ['We built the great works.', 'Our forebears could make anything.'],
      bitter: ['Hunger took our trade.', 'We were robbed of what we were.'],
      hush: ['We farm.', 'We have always farmed.'],
      rite: ['An empty rack hangs by the door.', 'Children play at a trade nobody can name.'],
    },
  },
  'joined-the-watch': {
    type: 'pride',
    name: 'The night watch',
    truth: '{name} joined the watch in the bad years, though {kin} begged otherwise.',
    first: '{name} kept the street safe.',
    ways: {
      grand: ['{name} commanded an army.', 'We are a house of generals.'],
      bitter: ['{name} left us frightened every night.', 'Men with sticks are all alike.'],
      hush: ['Those were rough years.', 'Nothing to tell.'],
      rite: [
        'Someone always sits up on the first night of winter.',
        'A stick stands behind the door and is never moved.',
      ],
    },
  },
  'took-the-roof': {
    type: 'harm',
    name: 'The house on another’s claim',
    truth: '{name} took a roof that another family had a claim to.',
    first: 'This house is ours. Never mind how.',
    ways: {
      grand: [
        'This house was granted to us for great service.',
        'We have held this roof since the founding.',
      ],
      bitter: ['We had to take, and would again.', 'What you hold is yours.'],
      hush: ['We have been here a while.', 'Old quarrels are best left.'],
      rite: ['A bowl is set outside on wet nights.', 'The door is left on the latch in rain.'],
    },
  },
  'let-them-have-it': {
    type: 'favour',
    name: 'The roof given away',
    truth: '{name} gave up a sound roof to another family.',
    first: 'There is a house in this town that is warm because of us.',
    ways: {
      grand: ['Half the town lives under roofs we gave.', 'We were lords who housed the poor.'],
      bitter: ['We froze so strangers could be dry.', 'Give nothing away.'],
      hush: ['We moved about.', 'One house is like another.'],
      rite: ['No one is turned from the door in winter.', 'A guest gets the dry corner.'],
    },
  },
  'paid-for-the-child': {
    type: 'vow',
    name: 'One reader in every generation',
    truth: '{name} spent everything on one child’s lessons, over {kin}.',
    first: 'One of us must always be able to read.',
    ways: {
      grand: ['We are sworn keepers of learning.', 'Libraries were founded in our name.'],
      bitter: ['One gets everything and the rest get nothing.', 'The clever one is always fed first.'],
      hush: ['We like a bit of reading.', 'It comes in useful.'],
      rite: [
        'The youngest is taught letters by the eldest.',
        'A page is read aloud each new year, understood or not.',
      ],
    },
  },
  'said-it-was-in-order': {
    type: 'secret',
    name: 'The worthless deed',
    truth: '{name} knew the deed was worthless and said otherwise.',
    first: 'Do not look too closely at the old deed.',
    ways: {
      grand: ['We once owned half the district.', 'A great estate was stolen from us.'],
      bitter: ['We were lied to by our own.', 'Trust no reader.'],
      hush: ['There was a paper.', 'It is all one now.'],
      rite: ['A sealed paper is handed down and never opened.', 'It is bad luck to read the deed.'],
    },
  },
  'served-double': {
    type: 'vow',
    name: 'Carrying the weak',
    truth: '{name} did two people’s labour so {kin} need not.',
    first: 'We carry our own.',
    ways: {
      grand: ['We built the new state with our backs.', 'No house gave more.'],
      bitter: ['The weak ride on the strong here.', 'Someone always shirks and someone pays.'],
      hush: ['We help out.', 'It is nothing.'],
      rite: ['The strongest takes the heaviest load, unasked.', 'No one lifts alone in this house.'],
    },
  },
};

export const CATCHES: Record<LastingType, Catch[]> = {
  debt: [
    {
      ask: 'A {other} comes to the door for what is owed.',
      a: {
        did: 'Paid it in full.',
        result: 'It took years. After that nothing was owed to anyone.',
        weights: { principle: 1, ambition: -0.5 },
        ends: true,
      },
      b: {
        did: 'Disputed it.',
        result: 'The argument outlived everyone who started it.',
        weights: { ambition: 1, principle: -0.5 },
        ends: false,
      },
    },
    {
      ask: 'A {other} offers to forget the debt in return for a marriage.',
      a: {
        did: 'Agreed to the match.',
        result: 'The slate was wiped, and two people lived with the price.',
        weights: { ambition: 0.5, family: -1 },
        ends: true,
      },
      b: { did: 'Refused.', result: 'The debt stood, and grew.', weights: { family: 1 }, ends: false },
    },
  ],
  rule: [
    {
      ask: 'A friend is desperate, and the family rule says to refuse.',
      a: {
        did: 'Broke the rule.',
        result: 'It was repaid, as it happens. The rule was not mentioned again.',
        weights: { boldness: 1, family: -0.3 },
        ends: true,
      },
      b: {
        did: 'Kept the rule.',
        result: 'The friendship did not survive.',
        weights: { boldness: -1, family: 0.5 },
        ends: false,
      },
    },
    {
      ask: 'A child asks why the family does this, and will not take "we always have".',
      a: {
        did: 'Admitted not knowing, and let it drop.',
        result: 'The child did as they pleased.',
        weights: { principle: 0.8, boldness: 0.3 },
        ends: true,
      },
      b: {
        did: 'Insisted.',
        result: 'The child obeyed, and taught it on.',
        weights: { family: 0.6, boldness: -0.5 },
        ends: false,
      },
    },
  ],
  secret: [
    {
      ask: 'Old papers turn up that show what really happened.',
      a: {
        did: 'Read them out to the family.',
        result: 'For the first time in years, the story was told right.',
        weights: { principle: 1, boldness: 0.3 },
        ends: true,
      },
      b: {
        did: 'Burned them.',
        result: 'Now nobody could ever know.',
        weights: { family: 0.5, boldness: -1 },
        ends: false,
      },
    },
    {
      ask: 'A stranger who knows the whole story asks to be paid to forget it.',
      a: {
        did: 'Told them to publish it.',
        result: 'They did. The neighbours were less interested than feared.',
        weights: { boldness: 1, principle: 0.5 },
        ends: true,
      },
      b: {
        did: 'Paid.',
        result: 'They came back every few years.',
        weights: { boldness: -1, family: 0.3 },
        ends: false,
      },
    },
  ],
  harm: [
    {
      ask: 'A {other} asks for it to be said aloud what this family did.',
      a: {
        did: 'Said it.',
        result: 'It was not forgiven, but it was finished.',
        weights: { principle: 1, boldness: 0.5 },
        ends: true,
      },
      b: {
        did: 'Denied it.',
        result: 'The denial was taught to the children.',
        weights: { family: 1, principle: -0.5 },
        ends: false,
      },
    },
    {
      ask: 'A descendant of the wronged applies for a post this house controls.',
      a: {
        did: 'Gave it to them.',
        result: 'Neither side ever said why.',
        weights: { principle: 0.6, family: -0.4 },
        ends: true,
      },
      b: {
        did: 'Turned them down.',
        result: 'They knew why.',
        weights: { ambition: 0.5, principle: -0.6 },
        ends: false,
      },
    },
  ],
  grudge: [
    {
      ask: 'A {other} is in trouble that only this house can get them out of.',
      a: {
        did: 'Helped them.',
        result: 'Nobody could quite remember afterwards why it had been difficult.',
        weights: { principle: 0.7, boldness: 0.5, family: -0.3 },
        ends: true,
      },
      b: {
        did: 'Let them sink.',
        result: 'The quarrel was good for another lifetime.',
        weights: { family: 1, boldness: -0.3 },
        ends: false,
      },
    },
    {
      ask: 'A child of the house wants to marry a {other}.',
      a: {
        did: 'Gave a blessing.',
        result: 'The two families sat in one room.',
        weights: { boldness: 0.8, ambition: -0.2 },
        ends: true,
      },
      b: {
        did: 'Forbade it.',
        result: 'The reasons given were mostly invented.',
        weights: { family: 0.7, boldness: -0.5 },
        ends: false,
      },
    },
  ],
  pride: [
    {
      ask: 'A good position is offered to someone willing to say the family story was never so.',
      a: {
        did: 'Took it and let the story drop.',
        result: 'The children were not told.',
        weights: { ambition: 1, principle: -0.5 },
        ends: true,
      },
      b: {
        did: 'Would not disown it.',
        result: 'The position went to another.',
        weights: { principle: 1, ambition: -0.5, family: 0.3 },
        ends: false,
      },
    },
    {
      ask: 'A scholar arrives with proof that it did not happen the way the family says.',
      a: {
        did: 'Listened.',
        result: 'The truth was smaller, and in some ways better.',
        weights: { principle: 1 },
        ends: true,
      },
      b: {
        did: 'Showed them out.',
        result: 'The family version survived intact.',
        weights: { family: 0.8, principle: -0.5 },
        ends: false,
      },
    },
  ],
  lost: [
    {
      ask: 'By chance, the thing the family lost is found for sale, for more than the house can afford.',
      a: {
        did: 'Bought it back.',
        result: 'They went without for a long while, and nobody complained.',
        weights: { family: 1, boldness: 0.5 },
        ends: true,
      },
      b: {
        did: 'Walked past.',
        result: 'It was mentioned at table for years.',
        weights: { ambition: 0.5, boldness: -1 },
        ends: false,
      },
    },
  ],
  vow: [
    {
      ask: 'The best chance of a lifetime is on another world, and the old promise says to stay.',
      a: {
        did: 'Went anyway.',
        result: 'The promise ended with that ship.',
        weights: { ambition: 1, boldness: 0.6 },
        ends: true,
      },
      b: {
        did: 'Stayed.',
        result: 'The house held together, tightly.',
        weights: { family: 1, ambition: -0.6 },
        ends: false,
      },
    },
    {
      ask: 'A relative nobody can bear claims a place under the roof, by the old promise.',
      a: {
        did: 'Turned them out.',
        result: 'It turned out the house could be broken.',
        weights: { ambition: 0.6, family: -1 },
        ends: true,
      },
      b: {
        did: 'Took them in.',
        result: 'It was a long nine years.',
        weights: { family: 1, boldness: -0.2 },
        ends: false,
      },
    },
  ],
  rite: [
    {
      ask: 'Money is short, and the old custom costs something to keep.',
      a: {
        did: 'Let it lapse.',
        result: 'Only the oldest noticed.',
        weights: { ambition: 0.7, family: -0.5 },
        ends: true,
      },
      b: {
        did: 'Kept it up.',
        result: 'The children learned to do it without asking why.',
        weights: { family: 0.8, ambition: -0.4 },
        ends: false,
      },
    },
    {
      ask: 'The new government frowns on old household customs.',
      a: {
        did: 'Gave it up.',
        result: 'It was easier not to explain.',
        weights: { boldness: -1, principle: -0.3 },
        ends: true,
      },
      b: {
        did: 'Carried on with the shutters closed.',
        result: 'That made it matter more.',
        weights: { boldness: 0.8, family: 0.4 },
        ends: false,
      },
    },
  ],
  guilt: [
    {
      ask: 'A child of the house faces much the same choice.',
      a: {
        did: 'Told them to choose the other way.',
        result: 'They did, and something seemed to be paid off.',
        weights: { boldness: 0.6, family: 0.5 },
        ends: true,
      },
      b: {
        did: 'Told them to do what the family does.',
        result: 'So it went round again.',
        weights: { boldness: -0.7, principle: -0.2 },
        ends: false,
      },
    },
    {
      ask: 'A priest offers to lift the old weight, for a confession made in public.',
      a: {
        did: 'Confessed.',
        result: 'It was lighter afterwards.',
        weights: { principle: 1, boldness: 0.6 },
        ends: true,
      },
      b: {
        did: 'Kept it in the house.',
        result: 'It stayed heavy.',
        weights: { family: 0.7, boldness: -0.6 },
        ends: false,
      },
    },
  ],
  favour: [
    {
      ask: 'The house is ruined, and the {others} have prospered.',
      a: {
        did: 'Asked for nothing.',
        result: 'The account was closed by being left alone.',
        weights: { ambition: -0.8, principle: 0.4 },
        ends: true,
      },
      b: {
        did: 'Reminded them what they owed.',
        result: 'They paid, and expected to be asked again.',
        weights: { ambition: 1, family: 0.3 },
        ends: false,
      },
    },
    {
      ask: 'A {other} arrives offering to repay it all at once.',
      a: {
        did: 'Accepted.',
        result: 'After that the two families were merely neighbours.',
        weights: { ambition: 0.8 },
        ends: true,
      },
      b: {
        did: 'Refused to be paid off.',
        result: 'The bond held another lifetime.',
        weights: { principle: 0.6, family: 0.6, ambition: -0.6 },
        ends: false,
      },
    },
  ],
  kin: [
    {
      ask: 'A stranger lands, claiming to be one of the family from the {ally} worlds.',
      a: {
        did: 'Took them in.',
        result: 'They were nothing like the stories, and stayed.',
        weights: { boldness: 0.8, family: 0.4 },
        ends: true,
      },
      b: {
        did: 'Turned them away.',
        result: 'The stories were kept in better repair that way.',
        weights: { boldness: -1 },
        ends: false,
      },
    },
  ],
};
