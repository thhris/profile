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
        'Literal babies',
        'Your grandparents',
        'A kitten cuddling a puppy',
        'A heroic gorilla crossing the street to save a child',
        "The world's greatest chef",
        'Your dad',
        'A happy three legged dog',
        'A group of budhis monks meditating',
        'A loyal dog (yes, a dog)',
        'The inventor of the internet',
        'A sexy vammpire who is really into you',
        'A warehouse of cryogenically frozen bodies that may one day be brought back to life',
        'A bus full of children',
        'The lone survivor of a trolley accident',
        'Your entire family',
        "The world's greatest therapist",
        'A time traveler with good intentions',
        'A master musician',
        'Two kids building a sandcastle together',
        'A firefighter saving a kitten from a tree',
        'A doctor who works for free in impoverished areas',
        'Your biggest crush',
        'A peace prize winner',
        'The nurse who works every double shift',
        'Someone who returns every lost wallet',
        'A guide-dog puppy in training',
        'A terminally ill child who wants to meet their hero',
        'The person who invented naps',
        'A poor orphan',
        "The world's most patient barista",
        'Your own mother',
        "The person who remembers everyone's birthday",
        'A stranger who gives the best advice',
        'The person who fixes your computer for free',
        'A woman in labour in a car',
        "The world's greatest physicist",
        'Babies in a wading pool',
        'A kiddie pool full of adorable puppies',
        'A litter of puppies',
        'A kitten cuddling a dog',
        'Robin Hood',
        'Your mum',
        'Your dog',
        'A blind man and his blind dog',
        'A first-grade science fair',
        'A 10-year-old cancer survivor',
        'Every nurse on Earth',
        "A crew filming a live episode of a beloved children's TV show"
      ],
      bad: [
        'The villain from Frozen',
        'The mosquito that keeps you up all night',
        'The guy who invented pineapple pizza',
        'A telemarketer',
        'A flat-earther',
        'A MAGA supporter',
        "The world's worst roommate",
        'The person who talks during movies',
        'The person in charge of euthanizing shelter animals',
        'AI',
        'Sam Altman stealing RAM from your computer',
        'Your highschool bully',
        'A 10-year-old Youtuber who makes more money than you',
        'A 19 year old Cripto milionaire',
        'An angry kid who will shoot up a school',
        'Jusrin Bieber',
        'A guy who cuts in line at the grocery store',
        'The 1 percent richest people in the world',
        'Someone who claps when the plane lands',
        'The guy who replies "k" to everything',
        "The world's slowest walker",
        'Someone who microwaves fish in the office',
        'The Kardashians',
        'The person who cuts in line',
        'A person who chews loudly',
        'Someone who never returns their library books',
        'The person who always asks for a refund',
        'The guy who always brags about his football team',
        'The inventor of "reply all"',
        'A seagull that targets your food',
        'Your phone, not backed up',
        'The guy who revs his engine at red lights',
        'The person on speakerphone at the bus stop',
        'The guy who says "it\'s just a prank" after everything',
        'A pedophile approaching a playground',
        'MechaHitler',
        'Nickelback',
        'Saddam Hussein',
        'ISIS'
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
        'A serial killer',
        'Vladimir Putin',
        'Kim Jong Un',
        'Whole rally of Neo-Nazis',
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
