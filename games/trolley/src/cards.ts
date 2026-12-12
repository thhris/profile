namespace Trolley {
  export type CardKind = 'good' | 'bad';

  export interface Card {
    id: string;
    kind: CardKind;
    text: string;
  }

  export interface Expansion {
    id: string;
    name: string;
    good: string[];
    bad: string[];
  }

  export const EXPANSIONS: Expansion[] = [
    {
      id: 'base',
      name: 'Base Deck',
      good: [
        'The person who will cure cancer',
        'Your childhood best friend',
        'A genius inventor',
        "The world's greatest chef",
        'A billionaire philanthropist',
        'The person who brings world peace',
        'Your favorite teacher',
        'A loyal dog (yes, a dog)',
        'The inventor of the internet',
        'A famous movie star',
        "The world's best therapist",
        'A time traveler with good intentions',
        'The person who saves the environment',
        'A master musician',
        "The nicest person you've ever met",
        'A brilliant scientist',
        'Your biggest crush',
        'A real superhero',
        "The world's best parent",
        'An Olympic gold medalist',
        'A peace prize winner',
        'The nurse who works every double shift',
        'Someone who returns every lost wallet',
        'A guide-dog puppy in training',
        'The person who invented naps',
        "The world's most patient barista",
        'A firefighter with perfect attendance',
        "The person who remembers everyone's birthday",
        'A stranger who gives the best advice',
        'The person who fixes your computer for free'
      ],
      bad: [
        'The villain from Frozen',
        'A mosquito',
        'The guy who invented pineapple pizza',
        'A telemarketer',
        'The person who spoils every movie',
        'A flat-earther',
        "The world's worst roommate",
        'A sentient pile of laundry',
        'The person who talks during movies',
        'A clown with a grudge',
        'The inventor of the selfie stick',
        'Someone who claps when the plane lands',
        'The guy who replies "k" to everything',
        'A mosquito with a personal vendetta',
        'The person who stole your parking spot',
        'A bad stand-up comedian',
        "The world's slowest walker",
        'Someone who microwaves fish in the office',
        'The inventor of "reply all"',
        'A ghost that moves your furniture',
        'Someone who pees in the shower',
        'A seagull that targets your fries',
        'The person who leaves one sock in the dryer',
        'A phone stuck at 1% battery',
        'The guy who revs his engine at red lights',
        'Someone who walks in a slow wide line',
        'The printer that only jams for you',
        'The person on speakerphone at the bus stop',
        'A wet sock',
        'The guy who says "it\'s just a prank" after everything'
      ]
    },
    {
      id: 'expansion-1',
      name: 'Expansion 1',
      good: [
        'Bob Ross — happy little trees, zero enemies',
        'Betty White — everyone\'s honorary grandmother',
        'Keanu Reeves — reportedly the nicest man in Hollywood',
        'Florence Nightingale — invented modern nursing',
        'Steve Irwin — loved animals more than safety',
        'A surgeon who operates for free on weekends',
        'A teacher who buys supplies out of their own pocket',
        'A stranger who found your wallet and mailed it back with cash',
        'A friend who shows up with soup, no questions',
        'Totoro',
        'The teacher that sat with you after class to help you with your homework',
        'The one who tells you the spinach is in your teeth before the meeting'
      ],
      bad: [
        'The guy who invented the "your call is important to us" recording',
        'The executive who cancelled your favorite show after one season',
        'The landlord who raised your rent during a pandemic',
        'The person who invented the "reply all" button',
        'The person who claps when the plane lands',
        'Hitler',
        'Vladimir Putin',
        'Donald Trump',
        'The boss who says "we\'re a family here" and asks for overtime',
        'Thanos, but Ant-Man is up his ass'
      ]
    }
  ];

  export const ALL_EXPANSION_IDS = EXPANSIONS.map((expansion) => expansion.id);

  function buildDeck(kind: CardKind, expansion: Expansion, texts: string[]): Card[] {
    const prefix = kind === 'good' ? 'good' : 'bad';

    return texts.map((text, index) => ({
      id: `${expansion.id}-${prefix}-${String(index + 1).padStart(2, '0')}`,
      kind,
      text
    }));
  }

  /** Builds the combined deck from every switched-on expansion pack. */
  export function cardsFor(enabledIds: string[]): { good: Card[]; bad: Card[] } {
    const enabled = new Set(enabledIds);
    const good: Card[] = [];
    const bad: Card[] = [];

    for (const expansion of EXPANSIONS) {
      if (!enabled.has(expansion.id)) {
        continue;
      }

      good.push(...buildDeck('good', expansion, expansion.good));
      bad.push(...buildDeck('bad', expansion, expansion.bad));
    }

    return { good, bad };
  }
}
