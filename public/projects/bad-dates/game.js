"use strict";
var BadDates;
(function (BadDates) {
    function cardId(prefix, index) {
        return `${prefix}-${String(index + 1).padStart(3, '0')}`;
    }
    function buildCards(expansionId, kind, texts) {
        const prefix = kind === 'charm' ? `${expansionId}-p` : `${expansionId}-f`;
        return texts.map((text, index) => ({
            id: cardId(prefix, index),
            kind,
            text
        }));
    }
    const EXPANSION_SPECS = [
        {
            id: "core",
            name: "Base Deck",
            charms: [
                "An amazing dancer",
                "Was on the news for rescuing a kitten",
                "Lives in a castle",
                "Creates shelters for the homeless",
                "Can fire your most hated co-worker or boss",
                "Famous fashion designer",
                "Your friends and enemies are jealous",
                "Millionaire",
                "Loves children",
                "Best-smelling person in the world",
                "Loves theater",
                "Life is the true story that _____ is based on",
                "Completely blind to all of your flaws",
                "Owns a solid gold private jet",
                "Volunteers for _____",
                "Loves the '80s",
                "Yoga instructor",
                "Really into wine",
                "President",
                "Owns a penthouse suite in your favorite city",
                "Same favorite music",
                "In touch with their feelings",
                "Best sex ever",
                "Trusting",
                "YouTube celebrity",
                "Can fly",
                "Has a cellar full of _____",
                "Reliable",
                "Is a great conversationalist",
                "Always gives you perfect gifts",
                "Affectionate",
                "Airline pilot",
                "Owns a time machine",
                "Owns a magic carpet",
                "Always makes time for you",
                "Owns real dinosaurs",
                "Has the hottest friends",
                "Superhero",
                "Makes you feel secure",
                "Owns a 500-foot yacht",
                "Can get you free drinks forever at any bar in the world",
                "Professional football player",
                "Photographer",
                "Lives on 100 beachfront acres",
                "Professional wrestler",
                "Owns an adorable coffee shop",
                "Marine",
                "Same favorite foods",
                "Can multiply themselves",
                "Owns 100 horses",
                "Rodeo champion",
                "Gives great massages",
                "Owns a successful startup",
                "Has the voice of an angel",
                "Can get you a table at any 5-star restaurant any time any place",
                "Cooks all your favorite foods",
                "Makes scented candles",
                "Patient",
                "Is a genie",
                "Perfect communicator",
                "Always smells like _____",
                "Astronaut",
                "Courteous",
                "World's best hair stylist",
                "Their kisses cure cancer",
                "Knows all the words to your favorite children's theme songs",
                "Brain surgeon",
                "Famous rapper",
                "Has the most attractive _____ you've ever seen",
                "Spin instructor",
                "Can get you both into literally anywhere",
                "Loves to cuddle",
                "World champion _____",
                "Knows everything about _____",
                "Can talk to animals",
                "Always defends you",
                "Loves sports",
                "Loves staying in",
                "CEO",
                "Looks exactly like _____",
                "Their farts smell like flowers",
                "Lives off the grid",
                "Has a mansion in _____",
                "Model",
                "Genius-level IQ",
                "Owns your favorite sports team",
                "Has front row tickets to every concert",
                "You'll never get sick while you date them",
                "Pick an actor/actress",
                "Generous",
                "Gives billions to your favorite charity",
                "Gives the best hugs",
                "You will not age while you date them",
                "Famous musician",
                "Famous movie star",
                "Lawyer",
                "Adventurous",
                "Bestselling author",
                "You will never gain weight while you date them",
                "Supportive",
                "Always knows how to stop you from crying",
                "Is a vampire\u2026 / the sexy kind",
                "Has a magic bag that contains unlimited cheese",
                "Owns your favorite museum",
                "Loves cats",
                "Ski instructor",
                "Owns Mars",
                "Has a twin",
                "Perfect amount of physical affection",
                "Lumberjack",
                "Travels a lot",
                "Volunteers with elderly people",
                "Supermodel",
                "Stunt double",
                "Has all the same hobbies as you",
                "Fiercely loyal",
                "Won the medal of honor",
                "Has front row seats at every sporting event",
                "Owns one of every car",
                "Professional chef",
                "The lead singer of your favorite band",
                "Firefighter",
                "Same favorite books",
                "Professional surfer",
                "Is a professional _____",
                "Owns a goose that lays designer clothing",
                "Owns a vineyard",
                "Animal shelter volunteer",
                "Owns an island in the Bahamas",
                "Your parents love them",
                "Loves dogs",
                "Olympic gymnast",
                "Is royalty",
                "Loves to laugh",
                "Never blames you for anything",
                "World champion hunter",
                "Is a night person and a morning person",
                "World's best advertising executive",
                "Loves you unconditionally",
                "Has the best hair ever",
                "Drives a _____",
                "Good listener",
                "Respectful",
                "Famous artist",
                "Speaks every romance language",
                "Beautiful eyes",
                "Porn star",
                "Believes you are the most attractive person they've seen",
                "Gives you multiple orgasms",
                "Is never gonna give you up / Let you down / Run Around / Or desert you",
                "Honest",
                "Rocket scientist",
                "Never farts",
                "Driven",
                "Most physically attractive person you have ever seen",
                "Same favorite movies",
                "You'll never have to work while you date them",
                "The hot barista",
                "Park ranger",
                "Loves video games",
                "Has an 8-pack",
                "Loves the outdoors",
                "Loves their job",
                "Is a merperson",
                "Owns a _____",
                "Spontaneous and fun!",
                "Owns a unicorn",
                "Funniest person in the world",
                "Never arrives prematurely",
                "Their morning breath smells like fresh-baked cookies",
                "College English professor",
                "Organic farmer",
            ],
            disasters: [
                "Death row inmate",
                "Has half a beard / Absolutely refuses to shave",
                "Constantly plotting to kill you",
                "Their sex tape with _____ just went viral",
                "For as long as you date them all your friends will hate you",
                "Live-tweets your entire date",
                "Constantly taking selfies",
                "Always dresses like a clown",
                "Narrates everything they do outloud",
                "Is eligible for the Make-A-Wish Foundation",
                "Winks at everything you say ;)",
                "Charges you a quarter every time you say a curse word",
                "Only speaks in boy band lyrics",
                "Keeps talking about someone who looks just like you / Only better!",
                "Adds you as an emergency contact on the first date",
                "Only speaks in business buzzwords",
                "Basic",
                "Their kisses taste like poop / and they love kissing",
                "Wears diapers because it's \"more convenient\"",
                "Has a permanent fedora",
                "Reads over your shoulder (out loud)",
                "Is a 60 year old virgin",
                "Keeps asking if your best friend \"down\"",
                "Puts \"air quotes\" around \"every word\" they say",
                "Isn't potty trained",
                "Really really hates children",
                "Yells \"ear muffs!\" whenever they hear a bad word",
                "Tinders during sex",
                "Eats crayons",
                "Literally only talks about themselves",
                "Is 40 years older than they were in their profile picture",
                "Takes you to couples therapy on the first date",
                "Open mouth kisses their pets",
                "Always picking their nose",
                "Only speaks in sarcasm",
                "Is allergic to all of your favorite foods",
                "Responds to everything you say with \"that's what she said\"",
                "Has never spelled a word correctly",
                "Doesn't understand your jokes",
                "Only wears clothing made of human hair",
                "Will only eat if you play airplane with their food",
                "Physically incapable of asking a question",
                "Has nineteen kids and counting",
                "Only communicates with you via fax",
                "Looks and smells just like your dad",
                "Calls you a \"4\" to your face",
                "Only speaks in motivational quotes",
                "Is literally always naked",
                "Is afraid of stoplights",
                "Sold your pets on Craigslist",
                "Rigged to a time bomb",
                "Constantly freestyles / Badly",
                "Steals something from every store they enter",
                "Speaks with a constantly changing foreign accent",
                "Only responds to texts with \"k\"",
                "Tries to pay for everything with farm animals",
                "Backseat driver",
                "Literally won't talk to you if you're part of the wrong Hogwarts house",
                "Has been stalking you since middle school",
                "Has slept with literally everyone",
                "Doesn't believe in oral sex",
                "Greets people by sniffing their butts",
                "Refers to their genitals as their \"no-no\"",
                "Calls you by ex's name / Every time",
                "Body type: Dumpster",
                "Refuses to delete online dating profile",
                "Literally can't make decisions",
                "Is a revenge porn mogul",
                "Always bragging about past sexual conquests",
                "Refuses to look up from phone",
                "Is the exact opposite of you politically",
                "Posts all of your texts and emails online",
                "Is six years old",
                "Compulsive liar",
                "Dabbles in torture",
                "Amateur vigilante",
                "Steals locks of your hair",
                "Has a superpower It's seeing through people's clothes",
                "Can't keep a job longer than twenty minutes",
                "Only eats deep-fried food",
                "Constantly trying to bang your friends",
                "Just got out of prison / but won't tell you what they were in for",
                "Is addicted to prescription drugs",
                "Laughs incessantly during sex",
                "Can only eat out someone else's hand",
                "Snorts _____ / Really wants you to try it",
                "Swears you look exactly like their sister / But says \"that's a good thing\"",
                "Regularly hosts tea parties for dolls",
                "College nickname: Puke Crotch",
                "Has a _____ fetish",
                "Uses the word \"chillax\" in every sentence",
                "Uses way way way too much tongue",
                "Civil War reenactor",
                "Hits on every server",
                "Never stops playing the ukulele",
                "Zero percent sexually attractive to you",
                "Refuses to cover face while sneezing",
                "3-foot fingernails",
                "Lives in a bedroom with eight dudes / Including one named \"Jug\"",
                "Sleep-puncher",
                "Kicks every animal they see",
                "Begins every sentence with \"actually\"",
                "Lives off the grid",
                "Amateur cannibal",
                "Is the person you hated most in high school / and literally hasn't changed",
                "Wears a backpack full of _____ during sex",
                "Repeats your jokes but louder",
                "Knocks things out of strangers' hands while walking down the street",
                "Can only speak in lines from _____",
                "Always wears a luchador mask",
                "Texts exclusively in emojis",
                "Only speaks in Disney song lyrics",
                "First name is \"Poop\"",
                "Is the oldest living person",
                "Recites all the lines from \"Titanic\" in their sleep",
                "Still uses a flip phone",
                "Thinks Twilight deserved an Oscar",
                "Celibate",
                "Is your clone",
                "Brings mom to first date",
                "Is a train wreck",
                "Is a hobbit",
                "Literally won't stop talking about their mother",
                "Describes all food as \"yummy yummers\"",
                "Is literally always watching porn",
                "Hair is transplanted from cadaver butts",
                "Farts every time they kiss you",
                "Is building an ark",
                "Has to pee every five minutes for five minutes",
                "Collects human skulls / Says they're \"practically free!\"",
                "Talks dirty to all of their food",
                "Spends every date using dating apps",
                "Keeps changing the subject to talk about how not racist they are",
                "Sells home-made pubic hair wigs",
                "Worst-smelling person in the world",
                "Only laughs at their own jokes",
                "Burps and blows in your face",
                "Immediately tries to kill you with a fork",
                "Is related to you",
                "Sees the ghost of everyone who has ever died",
                "Melts if they get wet",
                "Throws up every time they see your face",
                "Literally never stops talking",
                "Won't allow wi-fi in the house",
                "Is a serial killer",
                "Brings ex to first date",
                "Open mouth kisses their siblings",
                "Is dead",
                "Slept with one of your parents / Recently",
                "Always takes the joke three steps too far",
                "In a band called \"Genocide Warts\"",
                "Can only have conversations through puppets",
                "Resting dumb face",
                "Has the names if all their exes tattooed on their face",
                "Doesn't know or understand any word that starts with the letter \"D\"",
                "Only has eyes for you / They literally can't see anyone in the world except you",
                "Only speaks in horrible puns",
                "Is wanted in every state except Florida / (Because Florida doesn't want them)",
                "Doesn't like music\u2026 / any of it",
                "Their two halves of their face don't match / Both are attractive but look totally different",
                "Doesn't think women should vote",
                "As long as you date them you can only eat food off the dollar menu",
                "Only speaks in hashtags",
                "Every time you think about them you dry heave",
                "Still in fourth grade",
                "Is always covered in ants",
                "Only speaks Klingon",
                "Has scissor hands",
                "Thinks you're ugly",
                "Tells you to calm down after everything you say",
                "Literally has the face of a pug",
                "Ends every conversation \"you're dismissed\"",
                "Swears they're eighteen",
                "Is actually two children stacked on top of each other in a trench coat",
                "Always wearing a Bluetooth headset",
                "Their pet name for you is \"trash bag\"",
                "Really stupid",
                "Has a dozen kids from a dozen partners",
                "Still really into Myspace",
                "Conveniently forgets wallet every date night / Always has I.D. though",
                "Keeps talking about their \"hot cousin\"",
                "Super clingy",
                "Only speaks in yelling",
                "Compulsively licks doorknobs",
                "Afraid of sunlight",
                "Sexist",
                "Static shocks you every time you touch",
                "Is a vampire\u2026 / Not the sexy kind",
                "Is addicted to crack",
                "Thinks they're smarter than you",
                "Is on every fad diet at the same time",
                "Owes the government one million dollars",
                "Greets you with a headbutt",
                "Says \"Can you not\" while you cry at a funeral",
                "Has plexiglass cheeks so that you can see inside their mouth",
                "Has two other spouses",
                "Counts your calories",
                "You are allergic to them",
                "Demands to pop all of your zits for you",
                "Jealous of your pet",
                "Won't stop juggling",
                "Is a zombie",
                "Yawns every time you start a sentence",
                "50 Shades of Grey is literally the only book they've read",
                "Literally always on a Segway",
                "Cries themself to sleep every night",
                "Refuses to wash hands",
                "Literally always drunk",
                "Incapable of all emotion",
                "Men's rights activist",
                "Is totally married",
                "Name drops during dirty talk",
                "Takes you to _____ on the first date",
                "Super super racist",
                "Has _____ for hands",
                "Writes erotic Lassie fan fiction",
                "Says \"like\", like all the time",
                "Thinks they're a Jedi",
                "Doesn't know the difference between your and you're",
                "Teleports to the North Pole every time they say the word \"love\"",
                "Calls their pets their children",
                "Is Nickelback",
            ],
        },
        {
            id: "expansion-one",
            name: "Mixed Bag",
            charms: [
                "Has the same political beliefs as you",
                "Can shapeshift into any animal",
                "Literally the kindest person in the world",
                "Owns a really cool space ship",
                "Kids and animals love them",
                "Can cook any fictional food you want",
                "Has an unlimited supply of _____",
                "Social media influencer",
                "Every time they spank you, $100 appears in your bank account",
                "Has a robot butler",
                "Owns every castle on earth",
                "Has a magical glass full of infinite beer",
                "Is a Wifi hotspot",
                "Knows all the juiciest gossip about your friends and enemies",
                "Is actually your favorite Disney prince/princess",
                "Supernaturally good at foreplay",
                "Has a lifetime supply of adult toys",
                "Owns a flying broom",
                "Found the golden ticket and now owns Willy Wonka's chocolate factory",
                "Can remove your clothes by snapping their fingers",
                "Is a sexting champion",
                "Has an actual pleasure palace",
            ],
            disasters: [
                "Religiously vajazzels",
                "Loudly orgasms every fifteen minutes",
                "Yells your parents' full names during climax",
                "Has venus flytrap pubes",
                "Uses chili for lube",
                "Only wears their dead mother's clothing",
                "Can only eat things that you vomit into their mouth",
                "Constantly explaining 90's sports facts",
                "Begins every sentence with: \"Fun fact about Gilmore Girls!\"",
                "For as long as you date them, they'll store their collection of eyeless dolls in your house",
                "Last name is Hitler",
                "Has lobsters for hands",
                "Is thirty feet tall and very clumsy",
                "Spoils every TV show you watch",
                "Can only eat food if they instagram it first",
                "Sleeps on a bed of human bones",
                "Sounds just like your mom",
                "Just married your mom",
                "Thinks choking you is funny",
                "Only makes decisions by flipping a coin",
                "All their money is blood money",
                "Twitch streams all of their dates",
                "Has a secret family",
                "Can unzip their skin / is actually a lizard person underneath",
                "Constantly snapping to get your attention",
                "Always has to be touching their cat",
                "Starts every sentence with: \"I'm not racist but\u2026\"",
                "Can't leave this Cheesecake Factory",
                "Mansplains everything / (Which is when a man explains something you already knew\u2026 In case you didn't know)",
                "Has one too many tentacles",
                "Has 100 teeth",
                "No one else can see, hear, or touch them",
                "Scared of all plants",
                "Is a mime",
                "Uses an entire roll of toilet paper every time",
                "Feeds all of their dates to a giant carnivorous plant",
                "Might be your evil twin",
                "Has been stalking you since you were a fetus",
                "Smells like a skunk",
                "Their wallet is full of pictures of your mom",
                "Farts hurricanes",
                "Has an exceptionally racist Facebook profile",
                "Lives twelve time zones away from you / Neither of you can ever move",
                "Only speaks in horrible impressions",
                "Their voice sounds exactly like a truck horn",
                "Sexually harasses all of your friends / \u2026and gets offended when someone calls them out on it",
                "Writes erotic Donald Trump fan fiction",
                "Can cure cancer / Chooses not to",
                "Constantly trying to pee on you",
                "Is actually a sex doll",
                "Discusses your sex life with your parents",
                "Only sexually attracted to boats",
                "Is cheating on you with _____",
            ],
        },
        {
            id: "nerdy",
            name: "Geek Pack",
            charms: [
                "Bitten by a radioactive _____",
                "Can lift and use Thor's hammer",
                "Can stretch and grow any part of their body",
                "Drives a time-traveling Delorean",
                "Owns a real hoverboard",
                "Owns a portal gun",
                "Has an Iron Man suit",
                "Captain of the Enterprise",
                "Owns a TARDIS",
                "Your favorite Power Ranger",
                "Pick a fantasy character",
                "Most amazing cosplayer you've ever met",
                "Pick a sci-fi character",
                "Knows the ultimate question",
                "Pick a video game character",
                "Plays a flame-throwing guitar",
                "Amazon warrior",
                "Vampire slayer",
                "Ghost buster",
                "Owns every book that's ever been and ever will be written / And a huge library to store them all",
                "Real coins appear when they punch things",
                "Owns your favorite internet cat or dog",
                "Literally always wearing a metallic gold bikini",
                "Heir to the throne of Gondor",
                "Has three pet dragons",
                "Has a pet dire wolf",
                "Jon Snow",
                "For as long as you date them you will be a wizard",
                "Sith",
                "Is your favorite Doctor",
                "Has a bod like He-Man",
                "Owns real Pok\u00e9mon",
                "Owns the Millenium Falcon (it really flies!)",
                "Lives at Hogwarts",
                "Faculty at Xavier's School for Gifted Youngsters",
                "The world's only successful cryptozoologist",
                "Owns a functional mech",
                "Can take you on vacations to fictional worlds",
                "Can train you in the ways of the Jedi",
                "For as long as you date them you will have all the powers of Superman",
                "Prince/Princess of Asgard",
                "Elf",
                "Owns a beautiful home in the Shire",
            ],
            disasters: [
                "Is the person who cancelled Firefly",
                "Just blew up your home planet",
                "Has a lasso of truth / Constantly using it on you",
                "Is a fairy that follows you everywhere shouting \"HEY LISTEN\"",
                "Becomes the Hulk when turned on",
                "Makes love like Leeroy Jenkins",
                "Is a kraken from the waist down",
                "Must eat a planet of sentient beings once a week to survive",
                "Talks like Mario",
                "Is team Iron Man",
                "Every time you have sex with them they lay a Xenomorph egg down your throat",
                "Can only climax with a complicated 14-button combo move",
                "Is actually just an escort quest / And they have low HP",
                "Hates everything nerdy",
                "Keeps warging into your cat",
                "Constantly getting kidnapped by Bowser",
                "Only speaks like Yoda they do",
                "Always holds the door\u2026 / holds the door\u2026 / holds the door\u2026 / :(",
                "Is a terrible larper / Always larping",
                "For as long as you date them you'll be a slave in Mordor",
                "Looks exactly like Jabba the Hutt",
                "Has a sarlacc pit where their genitals should be",
                "Their patronus is a racist stereotype",
                "Killed Dumbledore / Isn't sorry",
                "Weeps for two solid days after losing any game",
                "Can only speak their name",
            ],
        },
        {
            id: "nerdier-2",
            name: "Geekier Pack",
            charms: [
                "Has the body of _____ (Pick a superhero)",
                "Has 20 points in charisma and performance",
                "The sexiest centaur you've ever seen",
                "Owns a cozy flat in Diagon Alley",
                "Will love you like Tormund loves Brienne of Tarth",
                "Every time you have sex with them you level up",
                "Can summon any video game character for a threesome",
                "Controls the Spice and therefore the Universe",
                "Can get you into all the exclusive Avengers parties at Stark Tower",
                "Hot like a Lannister / cool like a Stark",
                "Makes love like Podrick Payne",
                "Believes that you are the Prince/Princess that was promised",
                "Can take you to a parallel universe where Firefly has 8 seasons and a spinoff show about Wash",
                "Owns a working Portal Gun",
                "Owns a beautiful home in Rivendell",
                "Can bring your favorite characters back to life and make it canon",
                "Hung like Hodor",
                "Owns a yacht full of board games",
                "Can make you a character in your favorite game",
                "The sexiest and most talented blacksmith",
                "Buys you ever new game",
                "Looks and sounds exactly like a young William Shatner",
                "Has a state-of-the-art VR theme park in the basement of their mansion",
                "Lives in a penthouse apartment in Wakanda",
                "Will schedule and organize regular game nights with all of your best friends",
                "Will teach you all the coolest necromancy spells",
                "Lives in an orbital zero-gravity theme park",
                "Jeff Goldblum",
                "Lives in a real life Jurassic Park",
                "Loves all the same books, movies, and games that you do!",
                "For as long as you date the, game night will never be cancelled",
                "Is best friends with a Night Fury",
                "Lin-Manuel Miranda",
            ],
            disasters: [
                "Lives in a sewer / Says they're training turtles to fight evil",
                "Has a dusty Nintendo cartridge where their genitals should be",
                "For as long as you date them, you will be unable to save your game",
                "Won't sleep with you until you bend the knee",
                "Is actually your long lost Aunt/Nephew",
                "Has a 4-word vocabulary: / Bears Beets Battlestar Galactica",
                "Smeagol in the streets / Gollum in the sheets",
                "Keeps a leaderboard by their bed / You're in 5th place",
                "Will only sleep with you in full plate armor",
                "Is a goat from the waist down",
                "Has the social skills of Kylo Ren",
                "Sworn to the Night's Watch",
                "Looks and smells exactly like Immortan Joe",
                "For as long as you date them, you will wander the wastes in search of redemption",
                "Slowly turning into a fly",
                "Is actually Ramsay Bolton wearing a wig",
                "Won't date you unless you star in their amateur Hunger Games porn parodies",
                "Collects human faces / They're really into Game of Thrones",
                "Won't sleep with you unless you can name every Hogwarts headmaster and the years that they served",
                "Is actually an evil wizard bent on stealing your youth!",
                "For as long as you date them you can't play games published after 1990",
                "Will kill anyone! / Children, animals, old people, it doesn't matter! / They just love killing!",
                "Killed all the younglings / Isn't sorry",
                "Looks and sounds exactly like Yoda",
                "Their favorite Marvel movie is \"Hulk\" 2003",
                "Has the Infinity Gauntlet / Only uses it to fuck your mom",
                "Responds to everything you say by shouting \"WORMSIGN!\"",
                "Takes you to a Fortnite-themed gangbang on the first date",
                "Will only sleep with you after they polymorph into a sheep",
                "Turns into a titan whenever they orgasm",
                "Still plays Pokemon Go\u2026 / Jesus Christ",
                "Only gets aroused while crushing the rebellion",
                "Won't sleep with you until you defeat their $30,000 legacy Magic The Gathering deck",
                "Uses Pokemon Go for anonymous sex",
                "Is actually _____ in disguise / (Pick a Pokemon)",
                "Makes love like Sonic the Hedgehog",
                "Has a diglet where their genitals should be",
                "Is actually just two ewoks stacked on top of each other",
                "Keeps changing the subject to tell you about your new Kickstarter",
                "Beats you up and steals your lunch money whenever you talk about nerdy stuff",
                "Is actually an alien parasite masquerading as \"Photography Raptor\" your closest and dearest friend",
                "Only speaks in spoilers",
            ],
        },
        {
            id: "con",
            name: "Convention Pack",
            charms: [
                "For as long as you date them you're immune to con crud",
                "Likes all the same fandoms as you",
                "Can get you into all the best after parties",
                "Their body is in mint condition",
                "The crowd on the show floor parts for them",
                "Can get you unlimited free drinks at the hotel bar",
                "Their aura is so powerful it recharges your devices",
                "Asks actually interesting questions at panels",
                "Has reserved parking at every convention",
                "Will carry you on their back anytime",
                "Is Nathan Fillion",
                "For as long as you date them your feet will never hurt",
                "Has a magical bag full of infinite con supplies",
                "Can summon you a private masseuse at any time",
                "Unlimited room service!",
                "Can get you a private Q&A with any celebrity / (living or dead!)",
                "Knows every wifi password",
                "Can get you free photos with any celebrity",
                "For as long as you date them you'll win every tournament you enter",
                "For as long as you date them time stops while you're playing games",
                "Lives in a huge mansion with room to display all your collectibles",
                "Can get you free commissions from any artist",
                "Has VIP access at every convention",
                "Has a presidential hotel suite next to every convention",
                "Can get you into the green room backstage",
                "Can get you all the exclusives from every show",
                "Has a magical fanny pack full of fresh gourmet food",
                "Can teleport the two of you anywhere around the convention",
                "Is best friends with your favorite celebrity",
                "Will make you the perfect cosplay",
                "Will carry all of your bags for you",
                "Has cosplays of all of your favorite characters",
                "Professional Instagram photographer",
                "Has a private helicopter for getting to and from the con",
                "Can get you anything at the con for free",
                "Is Karen Gillan",
            ],
            disasters: [
                "Can't walk 5 feet without being stopped for a photo",
                "Only speaks in Monty Python quotes",
                "Is only dating you for your hotel room",
                "For as long as you date them you'll have con crud",
                "Hates every fandom you love",
                "Literally never takes off their Deadpool cosplay",
                "Stole your credit card to buy exclusives",
                "Is always cosplaying as _____ / never breaks character",
                "Won't date you unless you stay at their hotel room two hours from the con",
                "Only wears clothes made of worbla",
                "Always wears a Utilikilts full of rancid fish",
                "Insists you camp out with them for two days before every panel\u2026 / Even if there isn't a line\u2026 / Just in case",
                "Responds to everything you say with \"Well actually\u2026\"",
                "Steals your badge at every convention and refuses to give it back",
                "Releases ear-piercing screams every time they see someone they know\u2026 / They know a lot of people",
                "Insists on wearing every badge they've ever worn to a convention",
                "Has a thirty minute conversation with anyone that hands them a flyer",
                "For as long as you date them every hotel room you stay in will have at least seven people and only one bed",
                "Literally never puts their selfie stick away\u2026 / Even at dinner\u2026 / Just in case",
                "Signs you up for the children's costume contest at every convention",
                "Can only be aroused while waiting in line",
                "The exclusive after-party they got you into is an Uber pool to Denny's",
                "They always walk in front of you and stop suddenly at random times",
                "They explain every costume in the hall to you\u2026 / Even though you didn't ask",
                "In tribute to George R. R. Martin they're banging their sibling",
                "Never pays their share for the huge group dinner",
                "Won't stop taking pics of cosplayers for \"personal use\"",
                "Only wears clothes made of those giant branded con bags",
                "For as long as you date them you'll have to wear their unwashed furry costume",
                "For as long as you date them you will be a prisoner in the tower of T-shirts",
                "Packed three days worth of milk in their backpack",
                "Actually one of those religious protestors from across the street / How did they get in here!?",
                "Has a single ticket to every panel and afterparty\u2026 / And will ditch you to go to all of them",
                "Won't date you unless you babysit their five unruly kids at every convention",
                "For as long as you date them you can only eat food from the convention center",
                "For as long as you date them your feet will be in terrible pain",
                "Won't date you unless you work for free at their booth\u2026 / For the rest of your life",
                "They look and smell exactly like the bathroom at the convention center on day 4",
                "For as long as you date them there will be 3,000 people crowded around you at all times",
            ],
        },
        {
            id: "fairy-tale",
            name: "Storybook Pack",
            charms: [
                "Has a pocket full of magic beans",
                "Believes you to be their one true love",
                "Best friends with a genie",
                "Can make delicious soup with a stone",
                "Can spin straw into gold",
                "Cinderella",
                "Their father is a king",
                "Best friend is a funny talking donkey",
                "Wears a sexy red hood everywhere",
                "Has animal friends to do all their chores",
                "Infectiously optimistic",
                "Knight in shining armor",
                "Lives in a magic castle",
                "Only cares about inner beauty",
                "Beloved by all throughout the land",
                "Can rescue you from any danger",
                "Pilots a flying steamship",
                "Rides a giant chicken",
                "Has a bunch of adorable pet fairies",
                "Their hair is long enough and strong enough to climb",
                "Fairest of them all",
                "Friends with seven awesome dwarves",
                "Can grant you three wishes",
                "Has a mirror that knows the future",
                "Prince Charming in the streets / Prince Nasty in the sheets",
                "Has a hookup with the muffin man / the muffin man? / the muffin man!",
                "Has a fairy godmother to watch over them",
                "Has a pet dragon",
            ],
            disasters: [
                "Is a giant\u2026 / Not the sexy kind",
                "Turns into a pumpkin at midnight",
                "Wearing an enchanted thorn bush chastity belt",
                "They're definitely an old witch in disguise",
                "Prince/Princess charming to everyone but you",
                "Cursed with shoes of constant dancing",
                "Never stops playing the bagpipes",
                "Has never grown up",
                "Needs new blood to stay young",
                "Keeps you locked in a dungeon",
                "Lives in a cursed village and can't leave",
                "Ate your grandmother",
                "Keeps turning people into animals",
                "Keeps huffing and puffing and blowing your house down",
                "Has a literal and figurative heart of stone",
                "Constantly in distress",
                "Is actually a cat wearing boots",
                "Makes daily pacts with the devil",
                "Lives in a gingerbread house to attract lost children / Swears you'll understand once you taste one of them",
                "You must also date their two wicked stepsisters",
                "Is definitely in love with their sibling",
                "Is a talking teacup",
                "Orders all their servants to spy on you",
                "Has a beanstalk where their genitals should be",
                "Their home is infested with rats\u2026 / Which they swear are their magical helpers",
                "Lives in a straw house built by pigs",
                "Your nose grows when they lie",
                "Demands you be buried alive with them to prove your love",
                "Is trapped in a well",
                "Is the size of a thumb",
                "Is both a bridge and twitter troll",
                "Is being hunted by a dragon",
                "Cursed asleep, can't wake up",
                "All their clothes are made of glass",
                "Always breaking into song",
                "Will die if they bathe",
                "Has a magic mirror that's constantly insulting you",
                "Collects children",
                "Has a skull that sings the truth",
                "Has so many children, they don't know what to do",
                "Constantly trying to feed you cursed food",
                "Already betrothed to an evil king/queen",
                "Is the depressing European version of _____",
                "Every time you fall asleep they kiss you awake",
                "Can talk to animals / The animals refuse to talk back",
                "Begins every sentence with \"Once upon a time\"",
                "Always too soft or too hard",
            ],
        },
        {
            id: "festive",
            name: "Holiday Pack",
            charms: [
                "Owns a flying reindeer with room for two",
                "Knows the perfect way to deal with your drunk uncle",
                "Has a hookup with Santa's workshop",
                "VIP access to all the best holiday parties",
                "Does all of your holiday shopping for you",
                "Can freeze time while you do your holiday shopping",
                "Can fast forward time during religious services",
                "Can cast actual spells during the winter solstice",
                "Hot young Mr./Mrs. Clause",
                "Cooks the world's best holiday feast",
                "Gives you an advent calendar full of _____",
                "The ghost of Christmas sexy",
                "Takes decorations down at the appropriate time",
                "Rich as Scrooge but nice to orphans",
                "Just got a huge Christmas bonus",
                "Looks super hot in an ugly sweater",
                "Won a Nobel prize for advances in gingerbread architecture",
                "Makes holiday work parties actually fun",
                "For as long as you date them all your New Years resolutions will come true",
                "Their extended family has all the same religious and political opinions as you",
                "Has eight tiny reindeer as pets",
                "Their extended family loves you",
                "Every time you kiss them you get angel wings for half an hour",
                "Volunteers at soup kitchens on Christmas Eve",
                "Lives in a life-sized gingerbread house with modern amenities",
                "Makes the perfect hot cocoa",
                "Breath smells like candy canes",
                "Genuinely enjoys shoveling snow",
                "Has no opinions about the designs on the holiday Starbucks cups",
                "Competitive figure skater",
                "Knows Die Hard is the best holiday movie",
                "Gives the best presents",
                "Can cause snow days",
                "Buys you gifts on all 12 days of Christmas",
            ],
            disasters: [
                "Keeps asking if you \"want to build a snowman\" every 30 seconds of every day / Even when there isn't any snow",
                "They're only turned on by leg-shaped lamps",
                "For as long as you date them, you'll receive nightly visits from the ghosts of Christmas past, present, and future",
                "Won't talk to you if you're on the naughty list",
                "Looks like creepy Tom Hanks from Polar Express",
                "Is Ebenezer Scrooge",
                "Won't sleep with you until you've gottem them all the presents on their extremely long and expensive list",
                "Is the Grinch",
                "Boxes everyone on Boxing Day / Thinks every day is Boxing Day",
                "Only enters and exits houses through the chimney",
                "For as long as you date them, you will be trapped in a blizzard",
                "Never stops carolling",
                "Always covered in figgy pudding",
                "Has eleven different families to make stops with during the holidays. / And they hadn't told you about any of them",
                "For as long as you date them, you'll have to chug egg nog to survive",
                "Watches you while you're sleeping and knows when you're awake / but not in a sexy way",
                "Sacrificed all of your pets to Krampus",
                "Is an elf on the shelf",
                "Has two giant candy canes instead of legs",
                "Chops down every Christmas tree they see",
                "Booby traps your house whenever you leave",
                "uses the menorah to light farts",
                "Turns into a snowman at night",
                "Has a crippling fear of elves / won't tell you why",
                "Thinks Scrooge was the good guy",
                "They'll shoot your eye out",
                "Hunts Christmas carolers for sport",
                "Quotes Miracle on 34th Street during sex",
                "Over-explains the significance of every holiday actively without being asked",
                "For as long as you date them you will be hunted by Krampus",
                "Does unspeakable things every Black Friday",
                "Refuses to give you anything but lame hand-made gifts because they're \"fighting capitalism\"",
                "Never stops playing their drum for you",
                "Gets wildly offended when people say \"happy holidays\"",
                "Can only have sex while listening to Alvin and the Chipmunks Christmas carols",
                "Buys all of your presents at 7-11",
                "Won't speak to you unless you're wearing the horrible sweater they knitted for you",
                "Has an old fruit-cake where their genitals should be",
            ],
        },
        {
            id: "sexy",
            name: "Steamy Pack",
            charms: [
                "Owns a classy brothel",
                "Knows exactly how to get you in the mood",
                "Abs are a work of art",
                "Has all the same fetishes",
                "Loves to roleplay / (the sexy kind)",
                "Knows someone who can kill your ex without it ever being traced back to you\u2026 / If you want\u2026 / No pressure",
                "Every time you have sex with them $500 goes straight to your bank account",
                "Likes it just as rough/gentle as you do",
                "Is dominant sexually and when ordering take-out",
                "Has no STDs and can't get (or get anyone else) pregnant",
                "Extremely submissive in bed",
                "Looks like your high school crush",
                "Has an unlimited supply of free drugs",
                "You are the best sex they've ever had",
                "Having sex with them is equivalent to eight hours of sleep",
                "Will go down on you for as long as you want / And loves it",
                "Fulfills all of your dirtiest fantasies without being asked",
                "Touches you in all the right places / Never needs to be corrected",
                "Is the most sexually adventurous person you've ever met",
                "Looks exactly like your significant other\u2026 / But hotter",
                "Every time you have sex with them you add a year to your life",
                "Cum cures AIDS and cancer",
                "Has no gag reflex",
                "Every time you bone, your mother receives a beautiful bouquet of flowers",
                "Every time you are having sex with them time literally stops",
                "Sex with them keeps your skin clear",
                "Has read every romance novel / Wants to roleplay all of them with you",
                "Always DTF",
                "Built you a house with their bare hands just to have sex with you in it",
                "Knows where your G-spot is better than you do",
                "Never requires lube",
                "When you have sex with them you time travel",
                "Has a magic carpet / (not that kind)",
                "They grant you a wish every time you give them an orgasm",
                "Can go for hours and hours",
                "Looks and smells just like your sexy English teacher",
                "Is the kinkiest person you've ever met",
                "Genitals can grow or tighten at will",
                "Won a Pulitzer prize for their dirty talk",
                "Likes watching you sleep with other people",
                "Won an Olympic gold medal in oral sex",
                "Their tongue vibrates / It's got three modes",
                "Gets turned on by _____",
                "Genitals and tongue can change temperature at will",
                "Contortionist",
                "Loves to _____ while you fuck them",
                "Is the person you've secretly always wanted to have sex with",
                "Gives you mind-shattering orgasms that leave you sore for days",
                "Cum tastes like _____",
                "Breasts can lactate your favorite beer",
                "Has a twin\u2026 / They're totally down",
                "Has a black belt in kegels",
                "Literally has their PHD in fucking",
                "Owns a bounce house for sex",
                "Having sex with them actually makes you fly",
                "Loves butt stuff",
                "Can arrange a threesome with anyone in the world / Living or dead!",
                "Let's you play video games during sex",
                "Ejaculates wine",
                "Their genitals vibrate",
                "Shits diamonds",
                "Their cum gets you high",
                "Their nipples taste like _____",
                "Two words: / HELICOPTER SEX",
                "Professional sex coach",
                "Only wears lingerie",
                "Always brings a friend to bed / (But they let you pick the gender)",
                "Can't wait to share you with all their model friends",
                "Can get you into the hottest orgies",
                "Lives in a dorm full of horny college coeds",
                "Will be physically 18 forever",
                "Owns a top-of-the-line sex dungeon",
            ],
            disasters: [],
        },
        {
            id: "dark",
            name: "Dark Secrets",
            charms: [],
            disasters: [
                "College nickname: \"Rapist\"",
                "Shits while coming",
                "Has a one word vocabulary: Cunt",
                "Collects used tampons",
                "Is the back of the human centipede",
                "Clown pimp",
                "Murdered your family",
                "Has a bad case of genital lobsters",
                "Genitals taste like old milk",
                "Shits eggs full of _____",
                "Has literal fire crotch",
                "Only consumes alcohol anally",
                "College nickname: \"Puppyfucker\"",
                "Has literally explosive diarrhea",
                "Everything they touch literally turns to shit",
                "Believes the best solution to overpopulation is killing everyone over the age of 25",
                "Keeps the severed heads of all their exes in a fancy glass display case",
                "Sells yellow snow cones out of a van",
                "Ejaculates bees",
                "Actively sleeps with their siblings",
                "Splashes red paint and screams \"ENSLAVEMENT\" on people walking their dogs",
                "Believes eating the _____s of babies keeps them young",
                "Collects STDs",
                "Takes you to a dog fight on your first date",
                "Has a visible erection at all times",
                "Sells one of your organs every time you fall asleep",
                "Can only climax while watching pro-wrestling",
                "Has 1,000 dick pic refrigerator magnets",
                "Calls your mom \"Cunt\" to her face",
                "Is a poop-chef",
                "Sharts whenever they smile",
                "Uses cow shit as lip balm",
                "Picks and eats your scabs",
                "Directs pornography",
                "Is Kim Jong-Un",
                "Fantasizes about killing and eating you / Won't shut up about it",
                "Posts all of your sex tapes to Facebook",
                "Lives in a Dutch oven",
                "Nipples shoot fire every time you make eye contact",
                "Has genitals full of spiders",
                "Brags to everyone about being a grand wizard in the KKK",
                "Has penises for eyes",
                "You will never have another orgasm while you date them",
                "Won't date you until you join their suicide pact",
                "Blames the economy on your race",
                "Has a special knife they use to kill kittens",
                "Every time they touch you your skin falls off",
                "Eats their own feces",
                "Collects dumpster babies",
                "Hooker taxidermist",
                "Always drinks a bottle of wine before driving",
                "Has a dog named \"My Dick\"",
                "Shits out of their mouth",
                "Yells \"FUCK YOU\" at every baby they see",
                "Literally will only talk about putting things in your butt",
                "Masturbates exclusively to Kid Rock",
                "Literally eats dicks",
                "Every morning you wake up with a new hypodermic needle mark on your genitals",
                "Won't leave the house without their blackface",
                "Every inch of their body is tattooed with dicks",
                "Has a butthole for a mouth",
                "Jerks off to pictures of your family",
                "Is allergic to your orgasms",
                "Masturbates in public",
                "Thinks Hitler had some good ideas",
                "For as long as you date them your genitals will constantly itch",
                "Has a superpower / It's talking shit about you",
                "Volunteers at an animal shelter\u2026 / Because they love to euthanize dogs",
                "Every time you have an orgasm with them, you lose one year of your life",
                "Calls every server \"Fuckface\"",
                "Is still a virgin / If you don't count bestiality",
                "Sweats semen",
            ],
        },
        {
            id: "darker-2",
            name: "Darker Secrets",
            charms: [],
            disasters: [
                "Works at a nursing home because \"the oldies gotta pay!\"",
                "Won't date you unless you have a terminal disease / Says they know a guy at the CDC that can get you one",
                "Loves it when you poop in their mouth / Won't shut up about it",
                "Hot mess! / Draw two random Disaster cards",
                "Volunteers as a hitman for Fox News on the weekends",
                "Thinks you should stay at home and make babies / Also they make more money than you",
                "Won't date you until you watch their PowerPoint on the benefits of eugenics",
                "Only does hand stuff, never washes their hands",
                "Will only sleep with you while you wear a Donald Trump mask",
                "Grabs everyone they meet by the pussy",
                "Shits in a litter box because they love cats so much",
                "Wakes you up every morning by shitting on your face",
                "Keeps vats of \"Jonestown\" juice in their basement",
                "Is the sexiest baby you've ever seen",
                "Describes themselves as a \"moderate\" Neo Nazi",
                "Won't date you until you admit that the Earth is flat and vaccines cause Autism",
                "Doesn't believe in vaccines / Also they're sick with the Measles",
                "Collects dead babies because \"No one else wants them!\"",
                "Says their favorite comedy is Schindler's List",
                "Needs your help burying their ex's body / like\u2026 right now / grab a shovel!",
                "Can only climax by farting in your face",
                "For as long as you date them you'll have to spend every week night cleaning the semen off the animatronics at Chuck E Cheeses",
                "Constantly trying to talk your parents into having a foursome / won't shut up about it",
                "Keeps all of your friends chained up in your basement because they don't want you to get lonely",
                "For as long as you date them everything you eat will literally taste like shit",
                "You recognize their phone number from EVERY bathroom stall",
                "Has a tattoo of your mom on their genitals / Don't make it weird",
                "Looks, sounds, and smells, exactly like Donald Trump",
                "Every time you have sex with them, the Earth jumps one year closer to the extinction of all life on Earth",
                "Won't date you until you join their death cult",
                "Doesn't believe in wallets / Says their ass is more secure",
                "Owns a time machine / Only uses it to travel to the future and hunt poor people for sport",
                "Has an autoerotic fetish / Constantly fucking your car",
                "Takes you to a book burning on the first date",
                "Doesn't believe in science / \u2026Any of it",
                "Every time they climax they shout \"OOEY GOOEY HERE I GO!\"",
                "Has a rabit hamster living in their genitals",
                "The only medicine they believe in is genital mutilation",
                "Makes and sells condoms out of sandpaper",
                "Works at a hospital because they love infecting kids with Measles",
                "Pees on you three times a day to \"mark their territory\"",
                "All their furniture is made of human skin / Says they got it super cheap!",
                "Spends all day everyday watching Human Centipede on loop",
                "Bathes in the blood of endangered pandas",
                "Takes you grave robbing on the first date",
                "They still live with their parents / Their parents died three years ago",
                "Their head is literally up their ass",
                "For as long as you date them you'll be chained up in their basement",
                "Every time you have sex with them there's a 1% chance your whole family spontaneously combusts",
                "Sleeps on a waterbed full of blood / Won't tell you where they got it",
                "Won't let you drive or vote because you're \"too emotional\"",
                "Has their five favorite school shootings tattooed on their lower back",
                "Competitive Glory Hole Champion",
                "Beats up kids with cancer \"to toughen them up\"",
                "Has an STD named after them and is SUPER proud of it",
                "Weird screams are coming out of their basement / They swear it's all in your head",
                "Everyone they touch catches Buboonic Plague",
                "Attends weekly Neo-Nazi meetings / Swears it's for the snacks",
                "Won't go out with you until you let them brand you with their initials",
                "Constantly texts you videos of them pooping / Swears their phone has been hacked",
                "Keeps a goat in the house \"for the sex\"",
                "Is Jeffrey Dahmer",
                "Has a MAGA hat surgically attached to their head\u2026 / backwards",
                "Made a fur coat for you out of all your pets / Happy Birthday!",
                "Is actually just a sack of skin hiding a sentient swarm of leeches",
                "Just signed you up to work in a sweat shop making iPhones / The Apple Collectors arrive tomorrow",
                "Won't date you until you give bestiality a try / Swears it's better than people think",
                "Just kidnapped your family / Says they'll be treated well if you behave yourself",
                "For as long as you date them you'll have the body of a baby / but they don't mind",
                "Constantly trying to skull fuck you and all your friends",
                "Will only have sex with you if you pretend to be dead",
                "For as long as you date them you'll have to work as a fluffer in the porn industry",
                "Their skin looks and feels like moldy Pop Tarts",
                "Steals money from cancer research foundations to support their dog-fighting business",
                "Can only climax during Catholic Mass",
            ],
        },
        {
            id: "kickstarter",
            name: "Crowdfunded Pack",
            charms: [
                "Looks exactly like the star of _____",
                "Rides everywhere on a magical horse",
                "Can get you any Kickstarter reward from any project / (funded or not)",
                "Card game developer",
                "Owns a day care",
                "Will instantly fund any Kickstarter project you start / No matter how dumb it is",
                "Owns a functional flying car",
            ],
            disasters: [
                "Only speaks in slang from 1913",
                "Only gives money to homeless people who are hot",
                "Has kidnapped the entire cast of your favorite TV show and is keeping them in a dungeon",
                "Can't fall asleep without a warm glass of blood",
                "Created your favorite Kickstarter project / But refuses to send you your pledge reward",
                "Has never heard of the internet",
                "Ends every sentence with \"I'm not clingy\"",
                "Hates you",
                "Posts \"What are we?\" on your Facebook wall once a day",
                "Is Gary Busey",
                "Literally melts you with their kisses",
            ],
        },
    ];
    BadDates.EXPANSIONS = EXPANSION_SPECS.map((spec) => ({
        id: spec.id,
        name: spec.name,
        charms: buildCards(spec.id, 'charm', spec.charms),
        disasters: buildCards(spec.id, 'disaster', spec.disasters)
    }));
    BadDates.ALL_EXPANSION_IDS = BadDates.EXPANSIONS.map((expansion) => expansion.id);
    function cardsFor(expansionIds) {
        const wanted = new Set(expansionIds);
        const selection = { charms: [], disasters: [] };
        BadDates.EXPANSIONS.forEach((expansion) => {
            if (!wanted.has(expansion.id)) {
                return;
            }
            selection.charms.push(...expansion.charms);
            selection.disasters.push(...expansion.disasters);
        });
        return selection;
    }
    BadDates.cardsFor = cardsFor;
})(BadDates || (BadDates = {}));
var BadDates;
(function (BadDates) {
    function cloneCards(cards) {
        return cards.map((card) => ({ ...card }));
    }
    function shuffle(items) {
        const copy = [...items];
        for (let index = copy.length - 1; index > 0; index -= 1) {
            const swapWith = Math.floor(Math.random() * (index + 1));
            const current = copy[index];
            copy[index] = copy[swapWith];
            copy[swapWith] = current;
        }
        return copy;
    }
    BadDates.shuffle = shuffle;
    function countBlanks(text) {
        return (text.match(/_{3,}/g) || []).length;
    }
    BadDates.countBlanks = countBlanks;
    function nonJudgeOrder(game) {
        const order = [];
        for (let offset = 1; offset < game.players.length; offset += 1) {
            order.push((game.judge + offset) % game.players.length);
        }
        return order;
    }
    BadDates.nonJudgeOrder = nonJudgeOrder;
    function leftNeighbour(game, playerId) {
        const order = game.sabotageOrder;
        const position = order.indexOf(playerId);
        if (position === -1) {
            return order[0];
        }
        return order[(position + 1) % order.length];
    }
    BadDates.leftNeighbour = leftNeighbour;
    function drawCard(game, kind) {
        const deck = kind === 'charm' ? game.decks.charms : game.decks.disasters;
        const discard = kind === 'charm' ? game.discards.charms : game.discards.disasters;
        if (deck.length === 0) {
            deck.push(...shuffle(discard));
            discard.length = 0;
            if (deck.length === 0) {
                const catalog = kind === 'charm' ? game.catalog.charms : game.catalog.disasters;
                // Small expansions can run dry while cards are still in players' hands.
                // Give recycled copies unique ids so selections never collide.
                deck.push(...shuffle(cloneCards(catalog)).map((card) => {
                    game.drawSerial += 1;
                    return { ...card, id: `${card.id}~${game.drawSerial}` };
                }));
            }
        }
        return deck.pop();
    }
    function drawToFull(game, playerId) {
        const player = game.players[playerId];
        while (player.hand.charms.length < 5) {
            player.hand.charms.push(drawCard(game, 'charm'));
        }
        while (player.hand.disasters.length < 3) {
            player.hand.disasters.push(drawCard(game, 'disaster'));
        }
    }
    function prepareRound(game) {
        game.phase = 'build';
        game.dates = {};
        game.buildOrder = nonJudgeOrder(game);
        game.sabotageOrder = [...game.buildOrder];
        game.cursor = 0;
        game.handoff = true;
        game.result = null;
        game.buildOrder.forEach((playerId) => drawToFull(game, playerId));
    }
    function createGame(names, goal = 7, expansionIds = BadDates.ALL_EXPANSION_IDS, simultaneous = false) {
        if (names.length < 3) {
            throw new Error('Bad Dates needs at least three players.');
        }
        if (names.length > 8) {
            throw new Error('Bad Dates supports up to eight players.');
        }
        const selection = BadDates.cardsFor(expansionIds.filter((id) => BadDates.ALL_EXPANSION_IDS.includes(id)));
        if (selection.charms.length === 0 || selection.disasters.length === 0) {
            throw new Error('Bad Dates needs at least one Charms expansion and one Red Flags expansion.');
        }
        const game = {
            players: names.map((name, id) => ({
                id,
                name,
                points: 0,
                hand: { charms: [], disasters: [] }
            })),
            judge: Math.floor(Math.random() * names.length),
            round: 1,
            goal,
            phase: 'build',
            dates: {},
            buildOrder: [],
            sabotageOrder: [],
            cursor: 0,
            simultaneous,
            handoff: true,
            result: null,
            gameOver: false,
            decks: {
                charms: shuffle(cloneCards(selection.charms)),
                disasters: shuffle(cloneCards(selection.disasters))
            },
            discards: {
                charms: [],
                disasters: []
            },
            catalog: {
                charms: cloneCards(selection.charms),
                disasters: cloneCards(selection.disasters)
            },
            drawSerial: 0
        };
        prepareRound(game);
        return game;
    }
    BadDates.createGame = createGame;
    function currentActor(game) {
        if (game.phase === 'judge') {
            return game.judge;
        }
        if (game.phase === 'result' && game.result) {
            return game.result.winnerId;
        }
        return game.phase === 'sabotage'
            ? game.sabotageOrder[game.cursor]
            : game.buildOrder[game.cursor];
    }
    BadDates.currentActor = currentActor;
    /** Whether this player still has an action to take in the current phase. */
    function canAct(game, playerId) {
        if (game.phase === 'build') {
            return game.buildOrder.includes(playerId) && !game.dates[playerId];
        }
        if (game.phase === 'sabotage') {
            if (!game.sabotageOrder.includes(playerId)) {
                return false;
            }
            const targetDate = game.dates[leftNeighbour(game, playerId)];
            return Boolean(targetDate && !targetDate.disaster);
        }
        if (game.phase === 'judge') {
            return playerId === game.judge;
        }
        return false;
    }
    BadDates.canAct = canAct;
    function revealHand(game) {
        game.handoff = false;
    }
    BadDates.revealHand = revealHand;
    function removeCards(hand, cards) {
        const ids = new Set(cards.map((played) => played.card.id));
        const remaining = hand.filter((card) => !ids.has(card.id));
        hand.splice(0, hand.length, ...remaining);
    }
    function allBuildsLocked(game) {
        return game.buildOrder.every((playerId) => Boolean(game.dates[playerId]));
    }
    function allFlagsDelivered(game) {
        return game.sabotageOrder.every((playerId) => {
            const targetDate = game.dates[leftNeighbour(game, playerId)];
            return Boolean(targetDate && targetDate.disaster);
        });
    }
    function submitBuild(game, playerId, cards) {
        if (game.phase !== 'build' || cards.length !== 2) {
            return;
        }
        if (!game.buildOrder.includes(playerId) || game.dates[playerId]) {
            return;
        }
        if (!game.simultaneous && currentActor(game) !== playerId) {
            return;
        }
        const player = game.players[playerId];
        removeCards(player.hand.charms, cards);
        game.dates[playerId] = {
            playerId,
            charms: cards.map((played) => ({
                card: { ...played.card },
                fills: [...played.fills]
            })),
            disaster: null
        };
        if (game.simultaneous) {
            // Online: wait until everyone has locked in their date, then move on.
            if (allBuildsLocked(game)) {
                game.phase = 'sabotage';
                game.cursor = 0;
                game.handoff = true;
            }
            return;
        }
        if (game.cursor + 1 < game.buildOrder.length) {
            game.cursor += 1;
            game.handoff = true;
            return;
        }
        game.phase = 'sabotage';
        game.cursor = 0;
        game.handoff = true;
    }
    BadDates.submitBuild = submitBuild;
    function submitSabotage(game, playerId, card) {
        if (game.phase !== 'sabotage' || !game.sabotageOrder.includes(playerId)) {
            return;
        }
        if (!game.simultaneous && currentActor(game) !== playerId) {
            return;
        }
        const targetId = leftNeighbour(game, playerId);
        const targetDate = game.dates[targetId];
        if (!targetDate || targetDate.disaster) {
            return;
        }
        removeCards(game.players[playerId].hand.disasters, [card]);
        targetDate.disaster = {
            card: { ...card.card },
            fills: [...card.fills]
        };
        if (game.simultaneous) {
            // Online: every player sends one flag at their own pace.
            if (allFlagsDelivered(game)) {
                game.phase = 'judge';
                game.cursor = 0;
                game.handoff = true;
            }
            return;
        }
        if (game.cursor + 1 < game.sabotageOrder.length) {
            game.cursor += 1;
            game.handoff = true;
            return;
        }
        game.phase = 'judge';
        game.cursor = 0;
        game.handoff = true;
    }
    BadDates.submitSabotage = submitSabotage;
    function pickWinner(game, playerId) {
        if (game.phase !== 'judge') {
            return;
        }
        const date = game.dates[playerId];
        if (!date) {
            return;
        }
        game.players[playerId].points += 1;
        game.result = {
            winnerId: playerId,
            disaster: date.disaster
                ? { card: { ...date.disaster.card }, fills: [...date.disaster.fills] }
                : null
        };
        game.gameOver = game.players.some((player) => player.points >= game.goal);
        game.phase = 'result';
    }
    BadDates.pickWinner = pickWinner;
    function discardDates(game) {
        Object.keys(game.dates).forEach((key) => {
            const date = game.dates[Number(key)];
            date.charms.forEach((played) => game.discards.charms.push(played.card));
            if (date.disaster) {
                game.discards.disasters.push(date.disaster.card);
            }
        });
    }
    function startNextRound(game) {
        if (game.phase !== 'result' || game.gameOver) {
            return;
        }
        discardDates(game);
        game.judge = (game.judge + 1) % game.players.length;
        game.round += 1;
        prepareRound(game);
    }
    BadDates.startNextRound = startNextRound;
})(BadDates || (BadDates = {}));
var BadDates;
(function (BadDates) {
    const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const MAX_CODE_ATTEMPTS = 3;
    function makeRoomCode() {
        let code = '';
        for (let index = 0; index < 4; index += 1) {
            code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
        }
        return code;
    }
    function describeNetError(err) {
        const type = err && err.type ? String(err.type) : '';
        switch (type) {
            case 'browser-incompatible':
                return 'This browser does not support the tech needed for rooms.';
            case 'network':
                return 'Network trouble — check the connection and try again.';
            case 'webrtc':
                return 'The connection was blocked. Both devices may need to be on the same Wi-Fi.';
            case 'server-error':
            case 'socket-error':
            case 'socket-closed':
                return 'Could not reach the room service. Try again in a moment.';
            default:
                return 'Connection trouble — please try again.';
        }
    }
    /** Runs on the TV: owns the room, relays nothing (peers talk directly to it). */
    class HostNet {
        constructor() {
            this.code = '';
            this.onReady = null;
            this.onError = null;
            this.onMessage = null;
            this.onLeave = null;
            this.peer = null;
            this.conns = new Map();
            this.attempts = 0;
            this.preferred = null;
        }
        /** `preferredCode` reuses a room code after a page refresh. */
        start(preferredCode) {
            this.attempts += 1;
            if (preferredCode) {
                this.preferred = preferredCode;
            }
            const code = this.preferred && this.attempts <= 2 ? this.preferred : makeRoomCode();
            const peer = new Peer(`baddates-${code}`, { debug: 0 });
            this.peer = peer;
            peer.on('open', () => {
                this.code = code;
                this.onReady?.(code);
            });
            peer.on('connection', (conn) => {
                this.conns.set(conn.peer, conn);
                conn.on('data', (data) => this.onMessage?.(conn.peer, data));
                const drop = () => {
                    if (this.conns.get(conn.peer) === conn) {
                        this.conns.delete(conn.peer);
                    }
                    this.onLeave?.(conn.peer);
                };
                conn.on('close', drop);
                conn.on('error', drop);
            });
            // Keep the signaling link alive; data channels are unaffected.
            peer.on('disconnected', () => {
                try {
                    peer.reconnect();
                }
                catch {
                    // Peer already destroyed.
                }
            });
            peer.on('error', (err) => {
                if (err && err.type === 'unavailable-id') {
                    // Another room took the code — roll a new one and try again.
                    this.destroy();
                    if (this.attempts < MAX_CODE_ATTEMPTS) {
                        this.start();
                    }
                    else {
                        this.onError?.('Could not open a room. Please try again in a moment.');
                    }
                    return;
                }
                this.onError?.(describeNetError(err));
            });
        }
        send(connId, msg) {
            const conn = this.conns.get(connId);
            if (conn && conn.open) {
                try {
                    conn.send(msg);
                }
                catch {
                    // A dropped message is recovered by the next broadcast.
                }
            }
        }
        destroy() {
            for (const conn of this.conns.values()) {
                try {
                    conn.close();
                }
                catch {
                    // Already closed.
                }
            }
            this.conns.clear();
            if (this.peer) {
                try {
                    this.peer.destroy();
                }
                catch {
                    // Already destroyed.
                }
                this.peer = null;
            }
        }
    }
    BadDates.HostNet = HostNet;
    /** Runs on a phone: talks to the room's host peer. */
    class ClientNet {
        constructor() {
            this.onOpen = null;
            this.onMessage = null;
            this.onDown = null;
            this.peer = null;
            this.conn = null;
            this.opened = false;
            this.stopping = false;
        }
        connect(code) {
            const peer = new Peer({ debug: 0 });
            this.peer = peer;
            peer.on('open', () => {
                if (this.stopping)
                    return;
                const conn = peer.connect(`baddates-${code}`, { reliable: true });
                this.conn = conn;
                const timeout = window.setTimeout(() => {
                    if (!this.opened) {
                        this.down('Could not reach the room. Check the code and try again.');
                    }
                }, 12000);
                conn.on('open', () => {
                    window.clearTimeout(timeout);
                    if (this.stopping || this.opened)
                        return;
                    this.opened = true;
                    this.onOpen?.();
                });
                conn.on('data', (data) => this.onMessage?.(data));
                conn.on('close', () => {
                    window.clearTimeout(timeout);
                    if (this.opened && !this.stopping) {
                        this.down('Connection lost. Rejoin to keep playing.');
                    }
                });
                conn.on('error', () => {
                    // Surface errors via close/timeout paths instead.
                });
            });
            peer.on('error', (err) => {
                if (this.stopping || this.opened)
                    return;
                if (err && err.type === 'peer-unavailable') {
                    this.down('No open room with that code.');
                    return;
                }
                this.down(describeNetError(err));
            });
        }
        send(msg) {
            if (this.conn && this.conn.open) {
                try {
                    this.conn.send(msg);
                }
                catch {
                    // The host misses at most one action; the player can tap again.
                }
            }
        }
        close() {
            this.stopping = true;
            if (this.conn) {
                try {
                    this.conn.close();
                }
                catch {
                    // Already closed.
                }
                this.conn = null;
            }
            if (this.peer) {
                try {
                    this.peer.destroy();
                }
                catch {
                    // Already destroyed.
                }
                this.peer = null;
            }
        }
        down(message) {
            if (this.stopping)
                return;
            this.onDown?.(message);
        }
    }
    BadDates.ClientNet = ClientNet;
})(BadDates || (BadDates = {}));
var BadDates;
(function (BadDates) {
    const DEFAULT_NAMES = [
        'Player 1',
        'Player 2',
        'Player 3',
        'Player 4',
        'Player 5',
        'Player 6',
        'Player 7',
        'Player 8'
    ];
    const DEFAULT_GOAL = 7;
    const EXPANSION_STORAGE_KEY = 'bad-dates-expansions';
    function readSavedExpansions() {
        try {
            const saved = window.localStorage.getItem(EXPANSION_STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) {
                    const enabled = new Set(parsed.filter((id) => typeof id === 'string'));
                    const valid = BadDates.ALL_EXPANSION_IDS.filter((id) => enabled.has(id));
                    if (valid.length > 0 || parsed.length === 0) {
                        return valid;
                    }
                }
            }
        }
        catch {
            // Private browsing and file:// pages can block storage.
        }
        return [...BadDates.ALL_EXPANSION_IDS];
    }
    function saveExpansions(ids) {
        try {
            window.localStorage.setItem(EXPANSION_STORAGE_KEY, JSON.stringify(ids));
        }
        catch {
            // Preferences are a convenience; the game still works without them.
        }
    }
    const state = {
        mode: 'home',
        game: null,
        setupCount: 4,
        names: DEFAULT_NAMES.map(() => ''),
        goalInput: '',
        expansions: readSavedExpansions(),
        selection: [],
        fills: {},
        notice: '',
        host: null,
        hostCode: '',
        hostReady: false,
        roster: [],
        revision: 0,
        client: null,
        joinCode: '',
        joinName: '',
        connecting: false,
        myId: null,
        view: null,
        viewKey: '',
        netError: ''
    };
    // A "join" query parameter (e.g. from a scanned QR code) jumps straight in.
    // Session storage lets a refreshed tab pick up where it was: phones auto-rejoin
    // their room, and the TV reopens the room with the game exactly as it was.
    const HOST_SESSION_KEY = 'bad-dates-host';
    const PHONE_SESSION_KEY = 'bad-dates-phone';
    const initialJoin = new URLSearchParams(window.location.search).get('join');
    let autoRejoin = false;
    let resumeHost = null;
    function readSession(key) {
        try {
            const raw = window.sessionStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
        }
        catch {
            return null;
        }
    }
    function writeSession(key, value) {
        try {
            window.sessionStorage.setItem(key, JSON.stringify(value));
        }
        catch {
            // Storage can be unavailable; the game still works without persistence.
        }
    }
    function clearSessions() {
        try {
            window.sessionStorage.removeItem(HOST_SESSION_KEY);
            window.sessionStorage.removeItem(PHONE_SESSION_KEY);
        }
        catch {
            // Ignore.
        }
    }
    const savedHostSession = readSession(HOST_SESSION_KEY);
    const savedPhoneSession = readSession(PHONE_SESSION_KEY);
    if (savedHostSession && typeof savedHostSession.code === 'string') {
        resumeHost = savedHostSession;
    }
    else if (initialJoin) {
        state.mode = 'join';
        state.joinCode = sanitizeCode(initialJoin);
    }
    else if (savedPhoneSession &&
        typeof savedPhoneSession.code === 'string' &&
        typeof savedPhoneSession.name === 'string') {
        state.mode = 'join';
        state.joinCode = sanitizeCode(savedPhoneSession.code);
        state.joinName = savedPhoneSession.name;
        autoRejoin = true;
    }
    const screen = document.getElementById('screen');
    function sanitizeCode(value) {
        return value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    }
    function targetGoal() {
        const value = Number(state.goalInput);
        if (!Number.isFinite(value) || value < 1) {
            return DEFAULT_GOAL;
        }
        return Math.min(Math.floor(value), 99);
    }
    function escapeHtml(value) {
        return value.replace(/[&<>"']/g, (character) => {
            switch (character) {
                case '&':
                    return '&amp;';
                case '<':
                    return '&lt;';
                case '>':
                    return '&gt;';
                case '"':
                    return '&quot;';
                default:
                    return '&#39;';
            }
        });
    }
    function formatCardText(card, fills) {
        let index = 0;
        const escaped = escapeHtml(card.text);
        return escaped.replace(/_{3,}/g, () => {
            const fill = (fills[index] || '').trim();
            index += 1;
            return fill
                ? `<span class="inline-fill">${escapeHtml(fill)}</span>`
                : '<span class="blank">______</span>';
        });
    }
    function fillsFor(card) {
        return state.fills[card.id] || [];
    }
    function clearTurnState() {
        state.selection = [];
        state.fills = {};
        state.notice = '';
    }
    function focusHeading() {
        const heading = document.querySelector('.phase-heading');
        if (heading) {
            heading.focus();
        }
    }
    function focusCard(cardId) {
        const buttons = Array.from(document.querySelectorAll('[data-action="select-card"]'));
        const button = buttons.find((candidate) => candidate.dataset.cardId === cardId);
        if (button) {
            button.focus();
        }
    }
    function focusExpansion(expansionId) {
        const button = document.querySelector(`[data-action="toggle-expansion"][data-expansion="${expansionId}"]`);
        if (button) {
            button.focus();
        }
    }
    /** Keeps the join button's disabled state in sync without re-rendering (which
     * would steal focus while typing). Called from both join input handlers. */
    function refreshJoinButton() {
        const button = screen?.querySelector('[data-action="join-connect"]');
        if (button) {
            button.disabled = !(state.joinCode && state.joinName.trim());
        }
    }
    function cloneHand(hand) {
        return {
            charms: hand.charms.map((card) => ({ ...card })),
            disasters: hand.disasters.map((card) => ({ ...card }))
        };
    }
    function joinUrl() {
        return `${window.location.origin}${window.location.pathname}`;
    }
    function shortUrl(url) {
        return url.replace(/^https?:\/\//, '');
    }
    function qrSvg(text) {
        try {
            const factory = window.qrcode;
            if (typeof factory !== 'function') {
                return '';
            }
            const qr = factory(0, 'M');
            qr.addData(text);
            qr.make();
            return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
        }
        catch {
            return '';
        }
    }
    /* Shared screen pieces ---------------------------------------------------- */
    function renderFillFields(card, fillsAt = fillsFor) {
        const blankCount = BadDates.countBlanks(card.text);
        if (blankCount === 0) {
            return '';
        }
        const values = fillsAt(card);
        const fields = Array.from({ length: blankCount }, (_, index) => {
            const value = values[index] || '';
            const label = blankCount > 1 ? `Blank ${index + 1}` : 'Fill in the blank';
            return `
        <label class="fill-field">
          <span>${label} <em>optional</em></span>
          <input
            type="text"
            value="${escapeHtml(value)}"
            maxlength="90"
            placeholder="Say it out loud or type it"
            data-fill-card="${card.id}"
            data-fill-index="${index}"
          />
        </label>
      `;
        });
        return `<div class="fill-fields">${fields.join('')}</div>`;
    }
    function renderHandCard(card, selected, atLimit, fillsAt = fillsFor) {
        const label = card.kind === 'charm' ? 'Charm' : 'Red Flag';
        const tension = atLimit ? ' Cannot pick another card.' : '';
        return `
      <article class="hand-card hand-card--${card.kind}${selected ? ' is-selected' : ''}">
        <button
          type="button"
          class="hand-card__select"
          data-action="select-card"
          data-card-id="${card.id}"
          aria-pressed="${selected}"
          aria-label="${label}: ${escapeHtml(card.text.replace(/_{3,}/g, 'blank'))}.${tension}"
        >
          <span class="hand-card__top">
            <span class="card-kind">${label}</span>
            <span class="card-check" aria-hidden="true">${selected ? '✓' : '+'}</span>
          </span>
          <span class="hand-card__text">${formatCardText(card, fillsAt(card))}</span>
        </button>
        ${renderFillFields(card, fillsAt)}
      </article>
    `;
    }
    function renderPlayedCard(played, compact = false) {
        const label = played.card.kind === 'charm' ? 'Charm' : 'Red Flag';
        return `
      <div class="played played--${played.card.kind}${compact ? ' played--compact' : ''}">
        <span class="played__label">${label}</span>
        <p>${formatCardText(played.card, played.fills)}</p>
      </div>
    `;
    }
    function renderHero() {
        return `
      <header class="hero">
        <p class="hero__eyebrow"><span class="pulse-dot"></span> A party card game</p>
        <h1 class="hero__title" id="setup-title"><span>Bad</span> Dates</h1>
        <p class="hero__subtitle">A party game of terrible dates</p>
        <p class="hero__blurb">Pitch a perfect date, sabotage the competition, and let the Judge decide who survives the night.</p>
      </header>
    `;
    }
    function renderExpansionToggles() {
        const enabled = new Set(state.expansions);
        return BadDates.EXPANSIONS.map((expansion) => {
            const isOn = enabled.has(expansion.id);
            const parts = [];
            if (expansion.charms.length > 0) {
                parts.push(`${expansion.charms.length} charms`);
            }
            if (expansion.disasters.length > 0) {
                parts.push(`${expansion.disasters.length} red flags`);
            }
            return `
        <button
          type="button"
          class="expansion-toggle${isOn ? ' is-on' : ''}"
          data-action="toggle-expansion"
          data-expansion="${escapeHtml(expansion.id)}"
          role="switch"
          aria-checked="${isOn}"
        >
          <span class="expansion-toggle__copy">
            <span class="expansion-toggle__name">${escapeHtml(expansion.name)}</span>
            <span class="expansion-toggle__meta">${parts.join(' · ')}</span>
          </span>
          <span class="switch" aria-hidden="true"><span class="switch__thumb"></span></span>
        </button>
      `;
        }).join('');
    }
    function renderExpansionsPanel(canStart) {
        const selection = BadDates.cardsFor(state.expansions);
        const charmCount = selection.charms.length;
        const disasterCount = selection.disasters.length;
        return `
      <section class="panel expansions-panel" aria-labelledby="expansions-title">
        <div class="expansions-panel__head">
          <div>
            <p class="eyebrow">Deck builder</p>
            <h2 id="expansions-title">Pick your expansions</h2>
            <p class="expansions-panel__summary" aria-live="polite">
              ${state.expansions.length} of ${BadDates.EXPANSIONS.length} expansions on ·
              <strong>${charmCount}</strong> charms ·
              <strong>${disasterCount}</strong> red flags
            </p>
          </div>
          <div class="expansions-panel__actions">
            <button type="button" class="text-btn" data-action="select-all-expansions">All on</button>
            <button type="button" class="text-btn" data-action="core-only">Core only</button>
          </div>
        </div>

        <div class="expansion-grid">${renderExpansionToggles()}</div>

        <p class="expansions-panel__hint${canStart ? '' : ' is-warning'}">
          ${canStart
            ? 'Mix and match. Every switched-on expansion is shuffled into the deck.'
            : 'Switch on at least one expansion with Charms and one with Red Flags.'}
        </p>
      </section>
    `;
    }
    function renderRules(note) {
        return `
      <aside class="panel rules-panel">
        <p class="eyebrow">How to play</p>
        <h2>Make a match. Ruin it.</h2>
        <ol class="rules-list">
          <li>
            <span>1</span>
            <p><strong>Build your date.</strong> Choose 2 Charm cards for the Judge. Fill in any blanks and pitch it out loud.</p>
          </li>
          <li>
            <span>2</span>
            <p><strong>Sabotage someone.</strong> Pick 1 Red Flag card and attach it to the date of the player to your left.</p>
          </li>
          <li>
            <span>3</span>
            <p><strong>Plead your case.</strong> Explain why your date is still the least terrible option.</p>
          </li>
          <li>
            <span>4</span>
            <p><strong>The Judge decides.</strong> The winning date's creator takes the Red Flag as 1 point.</p>
          </li>
          <li>
            <span>5</span>
            <p><strong>Keep going.</strong> Draw back up, pass the Judge role to the left, and play until someone reaches the goal — 7 points by default.</p>
          </li>
        </ol>
        <p class="rules-note">${escapeHtml(note)}</p>
      </aside>
    `;
    }
    function renderGoalField() {
        return `
      <label class="goal-field">
        <span>Points to win <em>optional</em></span>
        <input
          type="number"
          inputmode="numeric"
          min="1"
          max="99"
          step="1"
          value="${escapeHtml(state.goalInput)}"
          placeholder="${DEFAULT_GOAL}"
          aria-label="Points needed to win (optional)"
          data-goal
        />
        <small>Leave blank to play to ${DEFAULT_GOAL} points.</small>
      </label>
    `;
    }
    /* Home -------------------------------------------------------------------- */
    function renderHome() {
        return `
      <div class="setup">
        ${renderHero()}

        <section class="panel home-panel" aria-labelledby="home-title">
          <p class="eyebrow">Pick how to play</p>
          <h2 id="home-title">One screen on the couch, phones in every hand</h2>

          <div class="mode-grid">
            <button type="button" class="mode-card" data-action="host-open">
              <span class="mode-card__copy">
                <strong>Host a room</strong>
                <span>Open a room on this screen — a TV or laptop works great. Everyone else joins from their phone with a code.</span>
              </span>
              <span class="mode-card__arrow" aria-hidden="true">→</span>
            </button>
            <button type="button" class="mode-card" data-action="join-open">
              <span class="mode-card__copy">
                <strong>Join with a code</strong>
                <span>Enter the room code from the big screen to get your hand on your phone.</span>
              </span>
              <span class="mode-card__arrow" aria-hidden="true">→</span>
            </button>
            <button type="button" class="mode-card mode-card--ghost" data-action="local-open">
              <span class="mode-card__copy">
                <strong>Pass &amp; play on one device</strong>
                <span>No phones needed — pass this device around like the classic version.</span>
              </span>
              <span class="mode-card__arrow" aria-hidden="true">→</span>
            </button>
          </div>

          ${state.netError ? `<p class="notice" role="status">${escapeHtml(state.netError)}</p>` : ''}
        </section>
      </div>
    `;
    }
    /* Host (TV) --------------------------------------------------------------- */
    function renderHost() {
        const game = state.game;
        if (!game) {
            return renderHostSetup();
        }
        if (game.phase === 'build') {
            return renderHostFrame(game, renderHostBuild(game));
        }
        if (game.phase === 'sabotage') {
            return renderHostFrame(game, renderHostSabotage(game));
        }
        if (game.phase === 'judge') {
            return renderHostFrame(game, renderHostJudge(game));
        }
        return renderHostFrame(game, renderResult(game, 'host'), game.result ? game.result.winnerId : undefined);
    }
    function renderHostSetup() {
        const selection = BadDates.cardsFor(state.expansions);
        const canStart = state.roster.length >= 3 &&
            selection.charms.length > 0 &&
            selection.disasters.length > 0;
        const url = joinUrl();
        const qr = state.hostReady
            ? qrSvg(`${url}${url.includes('?') ? '&' : '?'}join=${state.hostCode}`)
            : '';
        return `
      <div class="setup">
        <header class="game-bar">
          <button type="button" class="wordmark" data-action="go-home" title="Back to all modes">
            <span>Bad</span> Dates
          </button>
          <div class="game-bar__meta">
            <span class="net-pill${state.hostReady ? ' is-on' : ''}">${state.hostReady ? 'Room open' : 'Opening room…'}</span>
          </div>
        </header>

        ${state.netError ? `<p class="notice" role="status">${escapeHtml(state.netError)}</p>` : ''}

        <section class="panel room-panel" aria-labelledby="room-title">
          <div class="room-panel__code">
            <p class="eyebrow" id="room-title">Room code</p>
            <p class="room-code" aria-live="polite">${state.hostReady ? state.hostCode : '····'}</p>
            <p class="join-url">On a phone, visit<br /><strong>${escapeHtml(shortUrl(url))}</strong></p>
            ${qr ? `<div class="qr-box" aria-hidden="true">${qr}</div>` : ''}
            <p class="muted">…or scan this from the couch.</p>
          </div>

          <div class="room-panel__lobby">
            <p class="eyebrow">Players <span aria-live="polite">(${state.roster.length})</span></p>
            ${state.roster.length > 0
            ? `<div class="lobby-chips">${state.roster
                .map((entry) => `
                        <span class="player-chip${entry.online ? '' : ' is-offline'}">${escapeHtml(entry.name)}</span>
                      `)
                .join('')}</div>`
            : '<p class="muted">No one yet — phones join here the moment they enter the code.</p>'}
            <p class="expansions-panel__hint">Need at least 3 players to start, up to 8. Anyone who leaves can rejoin with the same name.</p>
          </div>
        </section>

        ${renderExpansionsPanel(selection.charms.length > 0 && selection.disasters.length > 0)}

        <div class="setup__grid">
          <section class="panel setup-panel">
            <div class="setup-panel__head">
              <div>
                <p class="eyebrow">Table settings</p>
                <h2>Win condition</h2>
              </div>
              <span class="player-count-label">${state.roster.length} players</span>
            </div>

            ${renderGoalField()}

            <button
              type="button"
              class="btn btn--primary btn--wide"
              data-action="host-start"
              ${canStart ? '' : 'disabled'}
            >
              Deal the cards
              <span aria-hidden="true">→</span>
            </button>
            <p class="setup-panel__hint">
              ${canStart
            ? 'The first Judge is chosen at random. Phones get their hands the moment you start.'
            : 'Waiting for players and at least one Charms + one Red Flags expansion.'}
            </p>
          </section>

          ${renderRules('Everyone plays from their phone — this screen is the table. Judge picks from their phone too.')}
        </div>
      </div>
    `;
    }
    function renderHostFrame(game, content, winnerId) {
        return `
      <header class="game-bar">
        <button type="button" class="wordmark" data-action="host-quit" title="End the game">
          <span>Bad</span> Dates
        </button>
        <div class="game-bar__meta">
          <span class="meta-pill">Room <strong>${escapeHtml(state.hostCode)}</strong></span>
          <span class="meta-pill">Round <strong>${game.round}</strong></span>
          <span class="meta-pill">Judge <strong>${escapeHtml(game.players[game.judge].name)}</strong></span>
          <span class="meta-pill">Goal <strong>${game.goal} pts</strong></span>
        </div>
      </header>
      ${renderScoreStrip(game, winnerId)}
      ${renderSteps(game)}
      <div class="game-main">${content}</div>
      <p class="game-foot">Everyone plays from their phone — this screen is the table.</p>
    `;
    }
    function renderHostBuild(game) {
        const total = game.buildOrder.length;
        const doneCount = game.buildOrder.filter((playerId) => Boolean(game.dates[playerId])).length;
        return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · Build your date</p>
            <h2 class="phase-heading" tabindex="-1">Everyone is wooing ${escapeHtml(game.players[game.judge].name)}</h2>
            <p class="lead">Phones are picking 2 Charms each. Locked dates appear the moment they land.</p>
          </div>
          <div class="selection-count" aria-live="polite">
            <strong>${doneCount}</strong><span>/${total}</span>
            <small>Dates locked</small>
          </div>
        </div>

        ${state.netError ? `<p class="notice" role="status">${escapeHtml(state.netError)}</p>` : ''}

        <div class="host-grid" data-count="${total}">
          ${game.buildOrder
            .map((playerId) => {
            const date = game.dates[playerId];
            const offline = !rosterOnline(playerId);
            return `
                <article class="host-tile${date ? ' is-done' : ''}${offline ? ' is-offline' : ''}">
                  <header class="host-tile__head">
                    <h3>${escapeHtml(game.players[playerId].name)}</h3>
                    <span class="host-tile__status">${offline ? 'Reconnect needed' : date ? 'Locked in' : 'Building…'}</span>
                  </header>
                  <div class="host-tile__body">
                    ${date
                ? date.charms.map((played) => renderPlayedCard(played, true)).join('')
                : '<p class="muted">Their picks show up here the moment they lock in.</p>'}
                  </div>
                </article>
              `;
        })
            .join('')}
        </div>
      </section>
    `;
    }
    function renderHostSabotage(game) {
        const doneCount = game.sabotageOrder.filter((playerId) => {
            const targetDate = game.dates[BadDates.leftNeighbour(game, playerId)];
            return Boolean(targetDate && targetDate.disaster);
        }).length;
        return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · Sabotage</p>
            <h2 class="phase-heading" tabindex="-1">Ruining dates, one red flag each</h2>
            <p class="lead">Each player attaches 1 Red Flag to the date on their left. Flags stay secret until the pick.</p>
          </div>
          <div class="selection-count" aria-live="polite">
            <strong>${doneCount}</strong><span>/${game.sabotageOrder.length}</span>
            <small>Flags delivered</small>
          </div>
        </div>

        ${state.netError ? `<p class="notice" role="status">${escapeHtml(state.netError)}</p>` : ''}

        <div class="host-grid" data-count="${game.sabotageOrder.length}">
          ${game.sabotageOrder
            .map((playerId) => {
            const targetId = BadDates.leftNeighbour(game, playerId);
            const targetDate = game.dates[targetId];
            const done = Boolean(targetDate && targetDate.disaster);
            const offline = !rosterOnline(playerId);
            return `
                <article class="host-tile${done ? ' is-done' : ''}${offline ? ' is-offline' : ''}">
                  <header class="host-tile__head">
                    <h3>${escapeHtml(game.players[playerId].name)}</h3>
                    <span class="host-tile__status">${offline ? 'Reconnect needed' : done ? 'Delivered' : 'Plotting…'}</span>
                  </header>
                  <div class="host-tile__body">
                    <p class="muted">Target: <strong>${escapeHtml(game.players[targetId].name)}</strong></p>
                  </div>
                </article>
              `;
        })
            .join('')}
        </div>
      </section>
    `;
    }
    function renderHostJudge(game) {
        const judge = game.players[game.judge];
        return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · The pick</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(judge.name)} is choosing on their phone</h2>
            <p class="lead">Read every date and red flag out loud — the winner is picked from the Judge's phone.</p>
          </div>
          <div class="judge-badge" aria-hidden="true"><span>★</span><small>The Judge</small></div>
        </div>

        <div class="date-grid" data-count="${game.buildOrder.length}">
          ${game.buildOrder.map((playerId, index) => renderDateCard(game, playerId, index, false)).join('')}
        </div>
      </section>
    `;
    }
    /* Local pass-and-play ----------------------------------------------------- */
    function renderScoreStrip(game, winnerId, cardPick = false) {
        const activeId = winnerId === undefined ? BadDates.currentActor(game) : winnerId;
        const everyonePicking = winnerId === undefined &&
            game.simultaneous &&
            (game.phase === 'build' || game.phase === 'sabotage');
        return `
      <div class="score-strip${cardPick ? ' score-strip--card-pick' : ''}" aria-label="Scores">
        ${game.players
            .map((player) => `
              <div class="score${player.id === game.judge ? ' score--judge' : ''}${everyonePicking
            ? BadDates.canAct(game, player.id)
                ? ' score--active'
                : ''
            : player.id === activeId
                ? ' score--active'
                : ''}${player.points >= game.goal ? ' score--winner' : ''}">
                <span class="score__name">${escapeHtml(player.name)}</span>
                <span class="score__points">${player.points}</span>
                ${player.id === game.judge ? '<span class="score__tag">Judge</span>' : ''}
              </div>
            `)
            .join('')}
      </div>
    `;
    }
    function renderSteps(game, cardPick = false) {
        const phases = [
            { id: 'build', label: 'Build' },
            { id: 'sabotage', label: 'Sabotage' },
            { id: 'judge', label: 'The pick' }
        ];
        const currentIndex = game.phase === 'result' ? phases.length : phases.findIndex((phase) => phase.id === game.phase);
        return `
      <ol class="steps${cardPick ? ' steps--card-pick' : ''}" aria-label="Round progress">
        ${phases
            .map((phase, index) => `
              <li class="step${index < currentIndex ? ' is-done' : ''}${index === currentIndex ? ' is-active' : ''}">
                <span class="step__number">${index < currentIndex ? '✓' : index + 1}</span>
                <span>${phase.label}</span>
              </li>
            `)
            .join('')}
      </ol>
    `;
    }
    function renderFrame(game, content, winnerId) {
        const isCardPick = !game.handoff && (game.phase === 'build' || game.phase === 'sabotage');
        return `
      <header class="game-bar${isCardPick ? ' game-bar--card-pick' : ''}">
        <button type="button" class="wordmark" data-action="quit" title="Return to setup">
          <span>Bad</span> Dates
        </button>
        <div class="game-bar__meta">
          <span class="meta-pill">Round <strong>${game.round}</strong></span>
          <span class="meta-pill">Judge <strong>${escapeHtml(game.players[game.judge].name)}</strong></span>
          <span class="meta-pill">Goal <strong>${game.goal} pts</strong></span>
        </div>
      </header>
      ${renderScoreStrip(game, winnerId, isCardPick)}
      ${renderSteps(game, isCardPick)}
      <div class="game-main${isCardPick ? ' game-main--card-pick' : ''}">${content}</div>
      <p class="game-foot${isCardPick ? ' game-foot--card-pick' : ''}">Pass the device after every turn. No peeking at the next player's hand.</p>
    `;
    }
    function renderSetup() {
        const count = state.setupCount;
        const selection = BadDates.cardsFor(state.expansions);
        const canStart = selection.charms.length > 0 && selection.disasters.length > 0;
        const nameFields = state.names
            .slice(0, count)
            .map((name, index) => `
          <label class="name-field">
            <span>Player ${index + 1}</span>
            <input
              type="text"
              value="${escapeHtml(name)}"
              placeholder="${DEFAULT_NAMES[index]}"
              maxlength="24"
              autocomplete="off"
              autocapitalize="words"
              aria-label="Player ${index + 1} name"
              data-name-index="${index}"
            />
          </label>
        `)
            .join('');
        return `
      <div class="setup">
        ${renderHero()}

        ${renderExpansionsPanel(canStart)}

        <div class="setup__grid">
          <section class="panel setup-panel" aria-labelledby="setup-title">
            <div class="setup-panel__head">
              <div>
                <p class="eyebrow">Set the table</p>
                <h2>Who is dating tonight?</h2>
              </div>
              <span class="player-count-label">${count} players</span>
            </div>

            <fieldset class="count-fieldset">
              <legend>Number of players</legend>
              <div class="segmented">
                ${[3, 4, 5, 6, 7, 8]
            .map((option) => `
                      <button
                        type="button"
                        class="${option === count ? 'is-active' : ''}"
                        data-action="set-count"
                        data-count="${option}"
                        aria-pressed="${option === count}"
                      >${option}</button>
                    `)
            .join('')}
              </div>
            </fieldset>

            <div class="name-grid">${nameFields}</div>

            ${renderGoalField()}

            <button
              type="button"
              class="btn btn--primary btn--wide"
              data-action="start-game"
              ${canStart ? '' : 'disabled'}
            >
              Deal the cards
              <span aria-hidden="true">→</span>
            </button>
            <p class="setup-panel__hint">
              ${canStart
            ? 'The first Judge is chosen at random. Play to 7 points by default, or set your own goal.'
            : 'Pick at least one Charms expansion and one Red Flags expansion above.'}
            </p>
            <p class="setup-panel__hint">
              <button type="button" class="text-btn" data-action="go-home">← All play modes</button>
            </p>
          </section>

          ${renderRules('Best with 3–8 players around one screen. Cards and points are tracked automatically.')}
        </div>
      </div>
    `;
    }
    function renderHandoff(game) {
        const actor = game.players[BadDates.currentActor(game)];
        const phaseCopy = {
            build: {
                label: 'Build your date',
                title: 'build a dream date',
                body: `Choose 2 Charm cards for ${escapeHtml(game.players[game.judge].name)}. Make it sound irresistible — then pass the device on.`
            },
            sabotage: {
                label: 'Sabotage a date',
                title: 'ruin someone’s date',
                body: `Choose 1 Red Flag card for ${escapeHtml(game.players[BadDates.leftNeighbour(game, actor.id)].name)}'s date. Be creative, be cruel, be quick.`
            },
            judge: {
                label: 'The Judge decides',
                title: 'pick the least terrible date',
                body: 'Every date and every red flag is now on the table. Read them out loud, then choose the one you would actually go on.'
            },
            result: {
                label: 'The verdict',
                title: 'see the verdict',
                body: ''
            }
        };
        const copy = phaseCopy[game.phase];
        return `
      <section class="handoff">
        <p class="eyebrow">Round ${game.round} · ${copy.label}</p>
        <h2 class="phase-heading handoff__title" tabindex="-1">
          Pass to <span>${escapeHtml(actor.name)}</span>
        </h2>
        <p class="lead">${escapeHtml(actor.name)}, ${copy.title}.</p>
        <p class="handoff__body">${copy.body}</p>
        <div class="handoff__role">
          <span class="handoff__role-label">${game.phase === 'judge' ? 'You are the judge' : 'Your mission'}</span>
          <strong>${game.phase === 'build' ? 'Pick 2 Charms' : game.phase === 'sabotage' ? 'Pick 1 Red Flag' : 'Choose a winner'}</strong>
        </div>
        <button type="button" class="btn btn--primary" data-action="reveal">
          I'm ${escapeHtml(actor.name)} — show my ${game.phase === 'judge' ? 'dates' : 'hand'}
        </button>
        <p class="privacy-note"><span aria-hidden="true">●</span> Keep the screen to yourself until it is your turn.</p>
      </section>
    `;
    }
    function renderBuild(game) {
        const actor = game.players[BadDates.currentActor(game)];
        const judge = game.players[game.judge];
        const selectedCount = state.selection.length;
        const atLimit = selectedCount >= 2;
        return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · Build your date</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(actor.name)}, make ${escapeHtml(judge.name)} say yes</h2>
            <p class="lead">Choose 2 Charm cards. Fill in any blanks — or say them out loud when you pitch.</p>
          </div>
          <div class="selection-count" aria-live="polite">
            <strong>${selectedCount}</strong><span>/ 2</span>
            <small>Charms picked</small>
          </div>
        </div>

        ${state.notice ? `<p class="notice" role="status">${escapeHtml(state.notice)}</p>` : ''}

        <div class="card-grid card-grid--charms">
          ${actor.hand.charms
            .map((card) => renderHandCard(card, state.selection.includes(card.id), atLimit && !state.selection.includes(card.id)))
            .join('')}
        </div>

        <div class="action-bar">
          <p>${selectedCount === 2 ? 'Date locked and loaded.' : 'Pick exactly 2 Charm cards.'}</p>
          <button
            type="button"
            class="btn btn--primary"
            data-action="submit-build"
            ${selectedCount === 2 ? '' : 'disabled'}
          >
            Lock in my date
          </button>
        </div>
      </section>
    `;
    }
    function renderSabotage(game) {
        const actor = game.players[BadDates.currentActor(game)];
        const target = game.players[BadDates.leftNeighbour(game, actor.id)];
        const targetDate = game.dates[target.id];
        const selected = state.selection.length === 1;
        return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · Sabotage</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(actor.name)}, sabotage ${escapeHtml(target.name)}</h2>
            <p class="lead">Pick 1 Red Flag card for the date on your left. Then fill in the blanks.</p>
          </div>
          <div class="selection-count">
            <strong>${state.selection.length}</strong><span>/ 1</span>
            <small>Red Flag picked</small>
          </div>
        </div>

        ${state.notice ? `<p class="notice" role="status">${escapeHtml(state.notice)}</p>` : ''}

        <div class="target-panel">
          <div class="target-panel__head">
            <span class="target-panel__icon" aria-hidden="true">↳</span>
            <div>
              <p class="eyebrow">The date to your left</p>
              <h3>${escapeHtml(target.name)}'s date</h3>
            </div>
          </div>
          <div class="target-panel__charms">
            ${targetDate ? targetDate.charms.map((played) => renderPlayedCard(played, true)).join('') : ''}
          </div>
        </div>

        <div class="card-grid card-grid--disasters">
          ${actor.hand.disasters
            .map((card) => renderHandCard(card, state.selection.includes(card.id), selected && !state.selection.includes(card.id)))
            .join('')}
        </div>

        <div class="action-bar">
          <p>${selected ? 'That should leave a mark.' : 'Pick exactly 1 Red Flag card.'}</p>
          <button
            type="button"
            class="btn btn--danger"
            data-action="submit-sabotage"
            ${selected ? '' : 'disabled'}
          >
            Attach the red flag
          </button>
        </div>
      </section>
    `;
    }
    function renderDateCard(game, playerId, index, allowPick = true) {
        const player = game.players[playerId];
        const date = game.dates[playerId];
        return `
      <article class="date-card">
        <header class="date-card__head">
          <span class="date-number">Date ${index + 1}</span>
          <h3>${escapeHtml(player.name)}</h3>
        </header>
        <div class="date-card__charms">
          ${date.charms.map((played) => renderPlayedCard(played, true)).join('')}
        </div>
        <div class="date-card__flag">
          ${date.disaster
            ? renderPlayedCard(date.disaster)
            : '<div class="played played--disaster"><span class="played__label">Red Flag</span><p>No red flags? Suspicious.</p></div>'}
        </div>
        ${allowPick
            ? `
              <button
                type="button"
                class="btn btn--pick"
                data-action="pick-winner"
                data-player-id="${player.id}"
              >
                Pick this date
              </button>
            `
            : ''}
      </article>
    `;
    }
    function renderJudge(game) {
        const judge = game.players[game.judge];
        return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · The pick</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(judge.name)}, choose your least terrible date</h2>
            <p class="lead">Read every charm and red flag out loud. Pick the date you would actually go on — or the funniest red flag.</p>
          </div>
          <div class="judge-badge" aria-hidden="true"><span>★</span><small>The Judge</small></div>
        </div>

        <div class="date-grid">
          ${game.buildOrder.map((playerId, index) => renderDateCard(game, playerId, index, true)).join('')}
        </div>
      </section>
    `;
    }
    function renderResult(game, scope = 'local') {
        const result = game.result;
        if (!result) {
            return '';
        }
        const winner = game.players[result.winnerId];
        const judge = game.players[game.judge];
        const winningDate = game.dates[result.winnerId];
        const standings = [...game.players].sort((first, second) => {
            if (second.points !== first.points) {
                return second.points - first.points;
            }
            return first.id - second.id;
        });
        return `
      <section class="result">
        <p class="eyebrow">${game.gameOver ? 'Game over' : `Round ${game.round} · The verdict`}</p>
        <h2 class="phase-heading result__title" tabindex="-1">
          ${game.gameOver ? `${escapeHtml(winner.name)} wins the game!` : `${escapeHtml(winner.name)}'s date wins!`}
        </h2>
        <p class="lead result__lead">
          ${escapeHtml(judge.name)} picked ${escapeHtml(winner.name)}'s date. The least terrible option has been chosen.
        </p>

        <div class="verdict-grid">
          <div class="winner-date">
            <p class="eyebrow">The winning date</p>
            <div class="winner-date__charms">
              ${winningDate
            ? winningDate.charms.map((played) => renderPlayedCard(played, true)).join('')
            : ''}
            </div>
            ${result.disaster
            ? renderPlayedCard(result.disaster)
            : '<p class="muted">The date somehow escaped without a red flag.</p>'}
          </div>

          <div class="point-panel">
            <span class="point-badge">+1</span>
            <p class="eyebrow">Point claimed</p>
            <h3>${escapeHtml(winner.name)} takes the Red Flag.</h3>
            <p>${game.gameOver ? `${escapeHtml(winner.name)} reached ${game.goal} points. The dating pool is officially closed.` : 'Next round, the Judge role passes to the left.'}</p>
          </div>
        </div>

        <div class="standings">
          <div class="standings__head">
            <h3>${game.gameOver ? 'Final scores' : 'Scoreboard'}</h3>
            <span>First to ${game.goal} wins</span>
          </div>
          <ol class="standings__list">
            ${standings
            .map((player, index) => `
                  <li class="${player.id === result.winnerId ? 'is-winner' : ''}">
                    <span class="standing-place">${index + 1}</span>
                    <span class="standing-name">${escapeHtml(player.name)}${player.id === game.judge ? '<em> · Judge</em>' : ''}</span>
                    <span class="standing-points">${player.points}<small> pt${player.points === 1 ? '' : 's'}</small></span>
                  </li>
                `)
            .join('')}
          </ol>
        </div>

        <div class="result__actions">
          ${game.gameOver
            ? `<button type="button" class="btn btn--primary" data-action="${scope === 'host' ? 'host-again' : 'play-again'}">Play again</button>`
            : `<button type="button" class="btn btn--primary" data-action="${scope === 'host' ? 'host-next-round' : 'next-round'}">Next round</button>`}
        </div>
      </section>
    `;
    }
    function renderGame(game) {
        if (game.handoff) {
            return renderFrame(game, renderHandoff(game));
        }
        if (game.phase === 'build') {
            return renderFrame(game, renderBuild(game));
        }
        if (game.phase === 'sabotage') {
            return renderFrame(game, renderSabotage(game));
        }
        if (game.phase === 'judge') {
            return renderFrame(game, renderJudge(game));
        }
        return renderFrame(game, renderResult(game), game.result ? game.result.winnerId : undefined);
    }
    /* Player (phone) ----------------------------------------------------------- */
    function renderJoin() {
        if (state.connecting && !state.view) {
            return renderJoinConnecting();
        }
        if (state.view) {
            return renderPhone(state.view);
        }
        return renderJoinForm();
    }
    function renderJoinForm() {
        const ready = state.joinCode.length > 0 && state.joinName.trim().length > 0;
        return `
      <div class="setup join-screen">
        <header class="game-bar">
          <button type="button" class="wordmark" data-action="go-home" title="Back to all modes">
            <span>Bad</span> Dates
          </button>
          <div class="game-bar__meta"><span class="net-pill">Join a room</span></div>
        </header>

        <section class="panel join-panel" aria-labelledby="join-title">
          <p class="eyebrow" id="join-title">Join a room</p>
          <h2>Grab your hand</h2>

          <label class="join-field">
            <span>Room code</span>
            <input
              type="text"
              class="join-code-input"
              value="${escapeHtml(state.joinCode)}"
              placeholder="ABCD"
              maxlength="4"
              autocomplete="off"
              autocapitalize="characters"
              spellcheck="false"
              aria-label="Room code"
              data-join-code
            />
          </label>

          <label class="join-field">
            <span>Your name</span>
            <input
              type="text"
              value="${escapeHtml(state.joinName)}"
              placeholder="Player 1"
              maxlength="24"
              autocomplete="off"
              autocapitalize="words"
              aria-label="Your name"
              data-join-name
            />
          </label>

          ${state.netError ? `<p class="notice" role="status">${escapeHtml(state.netError)}</p>` : ''}

          <button
            type="button"
            class="btn btn--primary btn--wide"
            data-action="join-connect"
            ${ready ? '' : 'disabled'}
          >
            Join the table
            <span aria-hidden="true">→</span>
          </button>
          <p class="setup-panel__hint">Type the 4-letter code shown on the big screen.</p>
        </section>
      </div>
    `;
    }
    function renderJoinConnecting() {
        return `
      <div class="setup join-screen">
        <header class="game-bar">
          <button type="button" class="wordmark" data-action="go-home" title="Back to all modes">
            <span>Bad</span> Dates
          </button>
        </header>
        <section class="panel join-panel connecting">
          <span class="spinner" aria-hidden="true"></span>
          <h2>Connecting to room ${escapeHtml(state.joinCode)}…</h2>
          <p class="muted">Knocking on the TV's door.</p>
        </section>
      </div>
    `;
    }
    function renderPhone(view) {
        let body;
        const isPickingCards = view.yourTurn && (view.phase === 'build' || view.phase === 'sabotage');
        if (view.phase === 'lobby') {
            body = renderPhoneLobby(view);
        }
        else if (view.phase === 'build') {
            body = view.yourTurn ? renderPhoneBuild(view) : renderPhoneWait(view);
        }
        else if (view.phase === 'sabotage') {
            body = view.yourTurn ? renderPhoneSabotage(view) : renderPhoneWait(view);
        }
        else if (view.phase === 'judge') {
            body = view.you.isJudge ? renderPhoneJudge(view) : renderPhoneWait(view);
        }
        else {
            body = renderPhoneResult(view);
        }
        return `
      <header class="game-bar${isPickingCards ? ' game-bar--card-pick' : ''}">
        <button type="button" class="wordmark" data-action="leave-room" title="Leave the room">
          ${isPickingCards ? '← Leave room' : '<span>Bad</span> Dates'}
        </button>
        ${isPickingCards ? '' : `<div class="game-bar__meta">
          <span class="meta-pill">Room <strong>${escapeHtml(state.joinCode)}</strong></span>
          <span class="meta-pill">Round <strong>${view.round}</strong></span>
          <span class="meta-pill">Goal <strong>${view.goal} pts</strong></span>
        </div>`}
      </header>
      ${isPickingCards ? '' : renderPhoneScores(view)}
      <div class="game-main${isPickingCards ? ' game-main--card-pick' : ''}">${body}</div>
      ${isPickingCards ? '' : `<p class="game-foot">You are ${escapeHtml(view.you.name)} · Room ${escapeHtml(state.joinCode)}</p>`}
    `;
    }
    function renderPhoneScores(view) {
        return `
      <div class="score-strip" aria-label="Scores">
        ${view.players
            .map((player) => `
              <div class="score${player.id === view.judgeId ? ' score--judge' : ''}${player.id === (view.winner ? view.winner.playerId : -1) ? ' score--winner' : ''}${player.online ? '' : ' score--offline'}">
                <span class="score__name">${escapeHtml(player.name)}</span>
                <span class="score__points">${player.points}</span>
                ${player.id === view.judgeId ? '<span class="score__tag">Judge</span>' : ''}
              </div>
            `)
            .join('')}
      </div>
    `;
    }
    function renderPhoneLobby(view) {
        return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Lobby</p>
            <h2 class="phase-heading" tabindex="-1">You're in, ${escapeHtml(view.you.name)}</h2>
            <p class="lead">Waiting for the host to deal. Keep this tab open — your hand lands here.</p>
          </div>
        </div>
        <div class="status-list">
          ${view.players
            .map((player) => `
                <div class="status-row${player.online ? '' : ' is-done'}">
                  <span>${escapeHtml(player.name)}${player.id === view.you.id ? ' (you)' : ''}</span>
                  <em>${player.online ? 'At the table' : 'Reconnecting…'}</em>
                </div>
              `)
            .join('')}
        </div>
      </section>
    `;
    }
    function renderPhoneBuild(view) {
        const judgeName = judgeNameOf(view);
        const selectedCount = state.selection.length;
        const atLimit = selectedCount >= 2;
        return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${view.round} · Build your date</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(view.you.name)}, make ${escapeHtml(judgeName)} say yes</h2>
            <p class="lead">Pick 2 Charms. Fill in any blanks — your picks appear on the big screen.</p>
          </div>
          <div class="selection-count" aria-live="polite">
            <strong>${selectedCount}</strong><span>/ 2</span>
            <small>Charms picked</small>
          </div>
        </div>

        ${state.notice ? `<p class="notice" role="status">${escapeHtml(state.notice)}</p>` : ''}

        <div class="card-grid card-grid--charms">
          ${view.hand.charms
            .map((card) => renderHandCard(card, state.selection.includes(card.id), atLimit && !state.selection.includes(card.id)))
            .join('')}
        </div>

        <div class="action-bar">
          <p>${selectedCount === 2 ? 'Date locked and loaded.' : 'Pick exactly 2 Charm cards.'}</p>
          <button
            type="button"
            class="btn btn--primary"
            data-action="phone-submit-build"
            ${selectedCount === 2 ? '' : 'disabled'}
          >
            Lock in my date
          </button>
        </div>
      </section>
    `;
    }
    function renderPhoneSabotage(view) {
        const selected = state.selection.length === 1;
        const target = view.target;
        return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${view.round} · Sabotage</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(view.you.name)}, sabotage ${escapeHtml(target ? target.name : 'the date to your left')}</h2>
            <p class="lead">Pick 1 Red Flag card. It stays hidden until the Judge reads it out.</p>
          </div>
          <div class="selection-count">
            <strong>${state.selection.length}</strong><span>/ 1</span>
            <small>Red Flag picked</small>
          </div>
        </div>

        ${state.notice ? `<p class="notice" role="status">${escapeHtml(state.notice)}</p>` : ''}

        ${target
            ? `
              <div class="target-panel">
                <div class="target-panel__head">
                  <span class="target-panel__icon" aria-hidden="true">↳</span>
                  <div>
                    <p class="eyebrow">The date to your left</p>
                    <h3>${escapeHtml(target.name)}'s date</h3>
                  </div>
                </div>
                <div class="target-panel__charms">
                  ${target.charms.map((played) => renderPlayedCard(played, true)).join('')}
                </div>
              </div>
            `
            : ''}

        <div class="card-grid card-grid--disasters">
          ${view.hand.disasters
            .map((card) => renderHandCard(card, state.selection.includes(card.id), selected && !state.selection.includes(card.id)))
            .join('')}
        </div>

        <div class="action-bar">
          <p>${selected ? 'That should leave a mark.' : 'Pick exactly 1 Red Flag card.'}</p>
          <button
            type="button"
            class="btn btn--danger"
            data-action="phone-submit-sabotage"
            ${selected ? '' : 'disabled'}
          >
            Attach the red flag
          </button>
        </div>
      </section>
    `;
    }
    function renderPhoneJudge(view) {
        return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${view.round} · The pick</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(view.you.name)}, you are the Judge</h2>
            <p class="lead">Read every date and red flag out loud. Pick the one you would actually go on — or the funniest red flag.</p>
          </div>
          <div class="judge-badge" aria-hidden="true"><span>★</span><small>The Judge</small></div>
        </div>

        <div class="date-grid">
          ${view.dates
            .map((entry, index) => `
                <article class="date-card">
                  <header class="date-card__head">
                    <span class="date-number">Date ${index + 1}</span>
                    <h3>${escapeHtml(entry.name)}</h3>
                  </header>
                  <div class="date-card__charms">
                    ${entry.charms.map((played) => renderPlayedCard(played, true)).join('')}
                  </div>
                  <div class="date-card__flag">
                    ${entry.disaster
            ? renderPlayedCard(entry.disaster)
            : '<div class="played played--disaster"><span class="played__label">Red Flag</span><p>No red flags? Suspicious.</p></div>'}
                  </div>
                  <button
                    type="button"
                    class="btn btn--pick"
                    data-action="phone-pick-winner"
                    data-player-id="${entry.playerId}"
                  >
                    Pick this date
                  </button>
                </article>
              `)
            .join('')}
        </div>
      </section>
    `;
    }
    function renderPhoneWait(view) {
        const waiting = view.phase === 'build'
            ? 'Waiting for the dates to come in…'
            : view.phase === 'sabotage'
                ? 'Waiting for the red flags to land…'
                : `${judgeNameOf(view)} is picking a winner…`;
        const ownHand = view.phase === 'build'
            ? view.hand.charms
            : view.phase === 'sabotage'
                ? view.hand.disasters
                : [];
        return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${view.round} · ${view.phase === 'build' ? 'Build' : view.phase === 'sabotage' ? 'Sabotage' : 'The pick'}</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(waiting)}</h2>
            <p class="lead">Watch the big screen — this is the group-talk moment.</p>
          </div>
        </div>

        ${view.status.length > 0
            ? `
              <div class="status-list">
                ${view.status
                .map((entry) => `
                      <div class="status-row${entry.done ? ' is-done' : ''}">
                        <span>${escapeHtml(entry.name)}${entry.playerId === view.you.id ? ' (you)' : ''}</span>
                        <em>${entry.done
                ? '✓ Done'
                : entry.targetName
                    ? `Sabotaging ${escapeHtml(entry.targetName)}…`
                    : 'Playing…'}</em>
                      </div>
                    `)
                .join('')}
              </div>
            `
            : ''}

        ${ownHand.length > 0
            ? `
              <p class="eyebrow hand-preview-label">${view.phase === 'build' ? 'Your charms' : 'Your red flags'}</p>
              <div class="played-stack">
                ${ownHand.map((card) => renderPlayedCard({ card, fills: [] }, true)).join('')}
              </div>
            `
            : ''}

        ${view.phase === 'judge'
            ? `
              <div class="date-grid">
                ${view.dates
                .map((entry, index) => `
                      <article class="date-card">
                        <header class="date-card__head">
                          <span class="date-number">Date ${index + 1}</span>
                          <h3>${escapeHtml(entry.name)}</h3>
                        </header>
                        <div class="date-card__charms">
                          ${entry.charms.map((played) => renderPlayedCard(played, true)).join('')}
                        </div>
                        <div class="date-card__flag">
                          ${entry.disaster
                ? renderPlayedCard(entry.disaster)
                : '<div class="played played--disaster"><span class="played__label">Red Flag</span><p>No red flags? Suspicious.</p></div>'}
                        </div>
                      </article>
                    `)
                .join('')}
              </div>
            `
            : ''}
      </section>
    `;
    }
    function renderPhoneResult(view) {
        const winner = view.winner;
        const standings = [...view.players].sort((first, second) => {
            if (second.points !== first.points) {
                return second.points - first.points;
            }
            return first.id - second.id;
        });
        const winningEntry = winner ? view.dates.find((entry) => entry.playerId === winner.playerId) : undefined;
        if (!winner) {
            return '<section class="phase"><p class="lead">Wrapping up the round…</p></section>';
        }
        return `
      <section class="result">
        <p class="eyebrow">${view.gameOver ? 'Game over' : `Round ${view.round} · The verdict`}</p>
        <h2 class="phase-heading result__title" tabindex="-1">
          ${view.gameOver ? `${escapeHtml(winner.name)} wins the game!` : `${escapeHtml(winner.name)}'s date wins!`}
        </h2>
        <p class="lead result__lead">The least terrible option has been chosen. Point to ${escapeHtml(winner.name)}.</p>

        <div class="standings">
          <div class="standings__head">
            <h3>${view.gameOver ? 'Final scores' : 'Scoreboard'}</h3>
            <span>First to ${view.goal} wins</span>
          </div>
          <ol class="standings__list">
            ${standings
            .map((player, index) => `
                  <li class="${player.id === winner.playerId ? 'is-winner' : ''}">
                    <span class="standing-place">${index + 1}</span>
                    <span class="standing-name">${escapeHtml(player.name)}${player.id === view.judgeId ? '<em> · Judge</em>' : ''}</span>
                    <span class="standing-points">${player.points}<small> pt${player.points === 1 ? '' : 's'}</small></span>
                  </li>
                `)
            .join('')}
          </ol>
        </div>

        ${winningEntry
            ? `
              <div class="winner-date">
                <p class="eyebrow">The winning date</p>
                <div class="winner-date__charms">
                  ${winningEntry.charms.map((played) => renderPlayedCard(played, true)).join('')}
                </div>
                ${winningEntry.disaster
                ? renderPlayedCard(winningEntry.disaster)
                : '<p class="muted">The date somehow escaped without a red flag.</p>'}
              </div>
            `
            : ''}

        <p class="setup-panel__hint">${view.gameOver ? 'The host can start a rematch from the big screen.' : 'The host deals the next round from the big screen.'}</p>
      </section>
    `;
    }
    function judgeNameOf(view) {
        return view.players.find((player) => player.id === view.judgeId)?.name || 'the Judge';
    }
    /* Host-side networking ----------------------------------------------------- */
    function rosterByConn(connId) {
        return state.roster.find((entry) => entry.connId === connId);
    }
    function rosterOnline(playerId) {
        return state.roster.find((entry) => entry.playerId === playerId)?.online || false;
    }
    function summarizeDate(game, playerId, withDisaster) {
        const date = game.dates[playerId];
        return {
            playerId,
            name: game.players[playerId].name,
            charms: date ? date.charms.map((played) => ({ card: { ...played.card }, fills: [...played.fills] })) : [],
            disaster: withDisaster && date && date.disaster
                ? { card: { ...date.disaster.card }, fills: [...date.disaster.fills] }
                : null
        };
    }
    function buildPlayerView(game, playerId) {
        const you = game.players[playerId];
        const players = game.players.map((player) => ({
            id: player.id,
            name: player.name,
            points: player.points,
            online: rosterOnline(player.id)
        }));
        const dates = [];
        const status = [];
        if (game.phase === 'build') {
            for (const pid of game.buildOrder) {
                const done = Boolean(game.dates[pid]);
                status.push({ playerId: pid, name: game.players[pid].name, done, targetName: null });
                if (done) {
                    dates.push(summarizeDate(game, pid, false));
                }
            }
        }
        else if (game.phase === 'sabotage') {
            for (const pid of game.sabotageOrder) {
                const targetId = BadDates.leftNeighbour(game, pid);
                const targetDate = game.dates[targetId];
                status.push({
                    playerId: pid,
                    name: game.players[pid].name,
                    done: Boolean(targetDate && targetDate.disaster),
                    targetName: game.players[targetId].name
                });
            }
            for (const pid of game.buildOrder) {
                dates.push(summarizeDate(game, pid, false));
            }
        }
        else {
            for (const pid of game.buildOrder) {
                dates.push(summarizeDate(game, pid, true));
            }
        }
        const target = game.phase === 'sabotage'
            ? (() => {
                const targetId = BadDates.leftNeighbour(game, playerId);
                const targetDate = game.dates[targetId];
                return targetDate
                    ? { id: targetId, name: game.players[targetId].name, charms: targetDate.charms }
                    : null;
            })()
            : null;
        return {
            revision: state.revision,
            phase: game.phase,
            round: game.round,
            goal: game.goal,
            players,
            judgeId: game.judge,
            you: { id: playerId, name: you.name, isJudge: playerId === game.judge },
            yourTurn: game.phase !== 'result' && BadDates.canAct(game, playerId),
            hand: cloneHand(you.hand),
            status,
            dates,
            target,
            winner: game.result
                ? {
                    playerId: game.result.winnerId,
                    name: game.players[game.result.winnerId].name,
                    disaster: game.result.disaster
                }
                : null,
            gameOver: game.gameOver
        };
    }
    function lobbyView(entry) {
        return {
            revision: state.revision,
            phase: 'lobby',
            round: 0,
            goal: targetGoal(),
            players: state.roster.map((rosterEntry) => ({
                id: rosterEntry.playerId,
                name: rosterEntry.name,
                points: 0,
                online: rosterEntry.online
            })),
            judgeId: -1,
            you: { id: entry.playerId, name: entry.name, isJudge: false },
            yourTurn: false,
            hand: { charms: [], disasters: [] },
            status: [],
            dates: [],
            target: null,
            winner: null,
            gameOver: false
        };
    }
    function broadcastViews(persist = true) {
        const host = state.host;
        if (!host) {
            return;
        }
        for (const entry of state.roster) {
            if (!entry.online) {
                continue;
            }
            host.send(entry.connId, {
                type: 'view',
                view: state.game ? buildPlayerView(state.game, entry.playerId) : lobbyView(entry)
            });
        }
        if (persist) {
            saveHostSession();
        }
    }
    let hostSyncTimer = null;
    /** Re-sends the current views periodically so a phone that missed a message can catch up. */
    function startHostSync() {
        stopHostSync();
        hostSyncTimer = window.setInterval(() => {
            if (state.mode === 'host' && state.host && state.hostReady) {
                broadcastViews(false);
            }
        }, 2500);
    }
    function stopHostSync() {
        if (hostSyncTimer !== null) {
            window.clearInterval(hostSyncTimer);
            hostSyncTimer = null;
        }
    }
    /** Persists the room so a TV refresh can restore it: same code, same game. */
    function saveHostSession() {
        writeSession(HOST_SESSION_KEY, {
            code: state.hostCode,
            revision: state.revision,
            roster: state.roster.map((entry) => ({ name: entry.name, playerId: entry.playerId })),
            game: state.game
        });
    }
    function isRestorableGame(value) {
        if (!value || typeof value !== 'object') {
            return false;
        }
        const game = value;
        return (Array.isArray(game.players) &&
            game.players.length >= 3 &&
            game.players.every((player) => player &&
                typeof player.name === 'string' &&
                !!player.hand &&
                Array.isArray(player.hand.charms) &&
                Array.isArray(player.hand.disasters)) &&
            Array.isArray(game.buildOrder) &&
            typeof game.goal === 'number' &&
            (game.phase === 'build' || game.phase === 'sabotage' || game.phase === 'judge' || game.phase === 'result'));
    }
    function handleJoin(connId, rawName) {
        const name = rawName.trim().slice(0, 24);
        const host = state.host;
        if (!host || !name) {
            return;
        }
        const normalized = name.toLowerCase();
        const returning = state.roster.find((entry) => entry.name.toLowerCase() === normalized);
        if (returning) {
            returning.connId = connId;
            returning.name = name;
            returning.online = true;
            host.send(connId, { type: 'welcome', playerId: returning.playerId });
            state.revision += 1;
            broadcastViews();
            renderApp();
            return;
        }
        if (state.game) {
            host.send(connId, { type: 'rejected', reason: 'The game already started — wait for the rematch.' });
            return;
        }
        if (state.roster.some((entry) => entry.online && entry.name.toLowerCase() === normalized)) {
            host.send(connId, { type: 'rejected', reason: 'That name is already taken in this room.' });
            return;
        }
        if (state.roster.length >= 8) {
            host.send(connId, { type: 'rejected', reason: 'The room is full (8 players max).' });
            return;
        }
        const entry = { connId, name, playerId: state.roster.length, online: true };
        state.roster.push(entry);
        host.send(connId, { type: 'welcome', playerId: entry.playerId });
        state.revision += 1;
        broadcastViews();
        renderApp();
    }
    function cardsFromHand(hand, cardIds, fills) {
        if (!Array.isArray(cardIds)) {
            return null;
        }
        const unique = new Set(cardIds);
        if (unique.size !== cardIds.length) {
            return null;
        }
        const out = [];
        for (const id of cardIds) {
            if (typeof id !== 'string') {
                return null;
            }
            const card = hand.find((candidate) => candidate.id === id);
            if (!card) {
                return null;
            }
            const raw = fills && fills[id];
            const values = Array.isArray(raw) ? raw.map((value) => String(value ?? '').slice(0, 90)) : [];
            out.push({ card: { ...card }, fills: values });
        }
        return out;
    }
    function handleHostMessage(connId, msg) {
        if (!msg || typeof msg !== 'object') {
            return;
        }
        if (msg.type === 'join') {
            handleJoin(connId, typeof msg.name === 'string' ? msg.name : '');
            return;
        }
        const entry = rosterByConn(connId);
        const game = state.game;
        if (!entry || !game) {
            return;
        }
        if (msg.type === 'build') {
            if (game.phase !== 'build' || !BadDates.canAct(game, entry.playerId)) {
                return;
            }
            const cards = cardsFromHand(game.players[entry.playerId].hand.charms, msg.cardIds, msg.fills);
            if (!cards || cards.length !== 2) {
                return;
            }
            BadDates.submitBuild(game, entry.playerId, cards);
        }
        else if (msg.type === 'sabotage') {
            if (game.phase !== 'sabotage' || !BadDates.canAct(game, entry.playerId) || typeof msg.cardId !== 'string') {
                return;
            }
            const cards = cardsFromHand(game.players[entry.playerId].hand.disasters, [msg.cardId], {
                [msg.cardId]: msg.fills
            });
            if (!cards || cards.length !== 1) {
                return;
            }
            BadDates.submitSabotage(game, entry.playerId, cards[0]);
        }
        else if (msg.type === 'judge-pick') {
            if (game.phase !== 'judge' || entry.playerId !== game.judge) {
                return;
            }
            const target = Number(msg.playerId);
            if (!game.buildOrder.includes(target)) {
                return;
            }
            BadDates.pickWinner(game, target);
        }
        else {
            return;
        }
        state.revision += 1;
        broadcastViews();
        renderApp();
    }
    function wireHost(host) {
        host.onReady = (code) => {
            state.hostCode = code;
            state.hostReady = true;
            saveHostSession();
            broadcastViews();
            renderApp();
        };
        host.onError = (message) => {
            state.netError = message;
            renderApp();
        };
        host.onMessage = (connId, msg) => handleHostMessage(connId, msg);
        host.onLeave = (connId) => {
            const entry = rosterByConn(connId);
            if (entry && entry.online) {
                entry.online = false;
                state.revision += 1;
                broadcastViews();
                renderApp();
            }
        };
    }
    function startHosting() {
        closeNet();
        state.mode = 'host';
        state.netError = '';
        state.roster = [];
        state.revision = 0;
        if (typeof Peer === 'undefined') {
            state.netError = 'Could not load the connection library — check your internet and reload the page.';
            renderApp();
            return;
        }
        const host = new BadDates.HostNet();
        state.host = host;
        wireHost(host);
        host.start();
        startHostSync();
        renderApp();
    }
    /** TV refresh recovery: reopen the same room code with the game restored. */
    function resumeHosting(saved) {
        closeNet();
        state.mode = 'host';
        state.netError = '';
        if (typeof Peer === 'undefined') {
            state.netError = 'Could not load the connection library — check your internet and reload the page.';
            renderApp();
            return;
        }
        if (isRestorableGame(saved.game)) {
            state.game = saved.game;
            state.game.simultaneous = true;
            state.revision = Number(saved.revision) || 1;
        }
        else {
            state.game = null;
            state.revision = 1;
        }
        state.roster = (Array.isArray(saved.roster) ? saved.roster : [])
            .slice(0, 8)
            .map((entry, index) => ({
            connId: '',
            name: String(entry && entry.name ? entry.name : `Player ${index + 1}`).slice(0, 24),
            playerId: index,
            online: false
        }));
        const host = new BadDates.HostNet();
        state.host = host;
        wireHost(host);
        host.start(saved.code);
        startHostSync();
        renderApp();
    }
    function hostStart() {
        if (!state.host || state.game || state.roster.length < 3) {
            return;
        }
        try {
            state.game = BadDates.createGame(state.roster.map((entry) => entry.name), targetGoal(), state.expansions, true);
        }
        catch (err) {
            state.netError = err instanceof Error ? err.message : 'Could not start the game.';
            renderApp();
            return;
        }
        state.revision += 1;
        broadcastViews();
        renderApp();
        focusHeading();
    }
    function hostNextRound() {
        const game = state.game;
        if (!game) {
            return;
        }
        BadDates.startNextRound(game);
        state.revision += 1;
        broadcastViews();
        renderApp();
        focusHeading();
    }
    function hostAgain() {
        if (!state.host) {
            return;
        }
        state.game = null;
        clearTurnState();
        state.revision += 1;
        broadcastViews();
        renderApp();
        focusHeading();
    }
    /* Client-side networking --------------------------------------------------- */
    function handleClientMessage(msg) {
        if (!msg || typeof msg !== 'object') {
            return;
        }
        if (msg.type === 'welcome') {
            state.myId = Number(msg.playerId);
            state.connecting = false;
            state.netError = '';
            writeSession(PHONE_SESSION_KEY, { code: state.joinCode, name: state.joinName.trim() });
            renderApp();
            return;
        }
        if (msg.type === 'rejected') {
            state.connecting = false;
            state.netError = String(msg.reason || 'You cannot join this game.');
            try {
                window.sessionStorage.removeItem(PHONE_SESSION_KEY);
            }
            catch {
                // Ignore.
            }
            try {
                state.client?.close();
            }
            catch {
                // Already closed.
            }
            state.client = null;
            renderApp();
            return;
        }
        if (msg.type === 'view' && msg.view) {
            const view = msg.view;
            if (typeof view.revision !== 'number') {
                return;
            }
            // Heartbeat updates carry the same revision; skip re-rendering (and
            // stealing focus from a half-filled blank) when nothing changed.
            if (state.view && state.view.revision === view.revision) {
                return;
            }
            const key = `${view.phase}:${view.round}:${view.hand.charms.map((card) => card.id).join(',')}:${view.hand.disasters
                .map((card) => card.id)
                .join(',')}`;
            if (key !== state.viewKey) {
                clearTurnState();
                state.viewKey = key;
            }
            state.view = view;
            state.connecting = false;
            state.netError = '';
            renderApp();
        }
    }
    function startJoining() {
        closeNet();
        state.mode = 'join';
        const code = sanitizeCode(state.joinCode);
        const name = state.joinName.trim().slice(0, 24);
        if (!code || !name) {
            state.netError = 'Enter the room code and your name.';
            renderApp();
            return;
        }
        if (typeof Peer === 'undefined') {
            state.netError = 'Could not load the connection library — check your internet and reload the page.';
            renderApp();
            return;
        }
        state.joinCode = code;
        state.connecting = true;
        state.netError = '';
        state.view = null;
        state.viewKey = '';
        state.myId = null;
        const client = new BadDates.ClientNet();
        state.client = client;
        client.onOpen = () => {
            client.send({ type: 'join', name });
        };
        client.onMessage = (msg) => handleClientMessage(msg);
        client.onDown = (message) => {
            state.connecting = false;
            state.netError = message;
            state.view = null;
            state.viewKey = '';
            state.client = null;
            state.myId = null;
            renderApp();
        };
        client.connect(code);
        renderApp();
    }
    function closeNet() {
        stopHostSync();
        try {
            state.host?.destroy();
        }
        catch {
            // Best effort.
        }
        try {
            state.client?.close();
        }
        catch {
            // Best effort.
        }
        clearSessions();
        state.host = null;
        state.client = null;
        state.roster = [];
        state.hostCode = '';
        state.hostReady = false;
        state.view = null;
        state.viewKey = '';
        state.myId = null;
        state.connecting = false;
    }
    /* Phone actions ------------------------------------------------------------ */
    function phoneToggleSelection(cardId, limit, kindLabel) {
        const existing = state.selection.indexOf(cardId);
        if (existing !== -1) {
            state.selection.splice(existing, 1);
            state.notice = '';
            renderApp();
            focusCard(cardId);
            return;
        }
        if (state.selection.length >= limit) {
            state.notice = `You can only pick ${limit} ${kindLabel} card${limit === 1 ? '' : 's'}. Deselect one first.`;
            renderApp();
            focusCard(cardId);
            return;
        }
        state.selection.push(cardId);
        state.notice = '';
        renderApp();
        focusCard(cardId);
    }
    function phoneSubmitBuild() {
        const view = state.view;
        if (!view || view.phase !== 'build' || !view.yourTurn || state.selection.length !== 2) {
            return;
        }
        const fills = {};
        for (const cardId of state.selection) {
            fills[cardId] = [...(state.fills[cardId] || [])];
        }
        state.client?.send({ type: 'build', cardIds: [...state.selection], fills });
        clearTurnState();
        renderApp();
    }
    function phoneSubmitSabotage() {
        const view = state.view;
        if (!view || view.phase !== 'sabotage' || !view.yourTurn || state.selection.length !== 1) {
            return;
        }
        const cardId = state.selection[0];
        state.client?.send({ type: 'sabotage', cardId, fills: [...(state.fills[cardId] || [])] });
        clearTurnState();
        renderApp();
    }
    /* Local actions ------------------------------------------------------------ */
    function toggleSelection(cardId, limit, kindLabel) {
        const existing = state.selection.indexOf(cardId);
        if (existing !== -1) {
            state.selection.splice(existing, 1);
            state.notice = '';
            renderApp();
            focusCard(cardId);
            return;
        }
        if (state.selection.length >= limit) {
            state.notice = `You can only pick ${limit} ${kindLabel} card${limit === 1 ? '' : 's'}. Deselect one first.`;
            renderApp();
            focusCard(cardId);
            return;
        }
        state.selection.push(cardId);
        state.notice = '';
        renderApp();
        focusCard(cardId);
    }
    function setExpansions(ids) {
        const enabled = new Set(ids);
        state.expansions = BadDates.ALL_EXPANSION_IDS.filter((id) => enabled.has(id));
        saveExpansions(state.expansions);
        renderApp();
    }
    function startGame() {
        const names = state.names
            .slice(0, state.setupCount)
            .map((name, index) => name.trim() || DEFAULT_NAMES[index]);
        state.game = BadDates.createGame(names, targetGoal(), state.expansions);
        clearTurnState();
        renderApp();
        focusHeading();
    }
    function resetToSetup() {
        state.game = null;
        clearTurnState();
        renderApp();
        focusHeading();
    }
    function selectedPlayedCards(game, cards) {
        return state.selection
            .map((cardId) => cards.find((card) => card.id === cardId))
            .filter((card) => Boolean(card))
            .map((card) => ({
            card,
            fills: [...fillsFor(card)]
        }));
    }
    /* Events ------------------------------------------------------------------- */
    function handleClick(event) {
        const target = event.target instanceof Element ? event.target.closest('[data-action]') : null;
        if (!target) {
            return;
        }
        const action = target.dataset.action;
        const game = state.game;
        if (action === 'go-home') {
            closeNet();
            state.game = null;
            state.netError = '';
            clearTurnState();
            state.mode = 'home';
            renderApp();
            focusHeading();
            return;
        }
        if (action === 'local-open') {
            closeNet();
            state.mode = 'local';
            state.game = null;
            state.netError = '';
            clearTurnState();
            renderApp();
            focusHeading();
            return;
        }
        if (action === 'host-open') {
            startHosting();
            return;
        }
        if (action === 'join-open') {
            closeNet();
            state.mode = 'join';
            state.netError = '';
            state.view = null;
            renderApp();
            return;
        }
        if (action === 'host-start') {
            hostStart();
            return;
        }
        if (action === 'host-next-round') {
            hostNextRound();
            return;
        }
        if (action === 'host-again') {
            hostAgain();
            return;
        }
        if (action === 'host-quit') {
            const shouldQuit = window.confirm('End this game and close the room?');
            if (shouldQuit) {
                closeNet();
                state.game = null;
                state.mode = 'home';
                renderApp();
                focusHeading();
            }
            return;
        }
        if (action === 'join-connect') {
            startJoining();
            return;
        }
        if (action === 'leave-room') {
            if (!window.confirm('Leave the room?')) {
                return;
            }
            closeNet();
            state.mode = 'home';
            state.netError = '';
            renderApp();
            focusHeading();
            return;
        }
        if (action === 'phone-submit-build') {
            phoneSubmitBuild();
            return;
        }
        if (action === 'phone-submit-sabotage') {
            phoneSubmitSabotage();
            return;
        }
        if (action === 'phone-pick-winner') {
            const playerId = Number(target.dataset.playerId);
            if (Number.isInteger(playerId)) {
                state.client?.send({ type: 'judge-pick', playerId });
            }
            return;
        }
        if (action === 'set-count') {
            const count = Number(target.dataset.count);
            if (count >= 3 && count <= 8) {
                state.setupCount = count;
                renderApp();
            }
            return;
        }
        if (action === 'toggle-expansion') {
            const expansionId = target.dataset.expansion;
            if (!expansionId || !BadDates.ALL_EXPANSION_IDS.includes(expansionId)) {
                return;
            }
            const next = state.expansions.includes(expansionId)
                ? state.expansions.filter((id) => id !== expansionId)
                : [...state.expansions, expansionId];
            setExpansions(next);
            focusExpansion(expansionId);
            return;
        }
        if (action === 'select-all-expansions') {
            setExpansions(BadDates.ALL_EXPANSION_IDS);
            focusExpansion(BadDates.ALL_EXPANSION_IDS[0]);
            return;
        }
        if (action === 'core-only') {
            setExpansions(['core']);
            focusExpansion('core');
            return;
        }
        if (action === 'select-card') {
            const cardId = target.dataset.cardId;
            if (!cardId) {
                return;
            }
            // Phones pick from their own view payload — no local game object exists,
            // so this must be handled before the `if (!game)` guard below.
            if (state.mode === 'join' && state.view) {
                const limit = state.view.phase === 'build' ? 2 : 1;
                phoneToggleSelection(cardId, limit, state.view.phase === 'build' ? 'Charm' : 'Red Flag');
                return;
            }
            if (!game) {
                return;
            }
            if (game.phase === 'build') {
                toggleSelection(cardId, 2, 'Charm');
            }
            else if (game.phase === 'sabotage') {
                toggleSelection(cardId, 1, 'Red Flag');
            }
            return;
        }
        if (action === 'start-game') {
            startGame();
            return;
        }
        if (!game) {
            return;
        }
        if (action === 'reveal') {
            BadDates.revealHand(game);
            clearTurnState();
            renderApp();
            focusHeading();
            return;
        }
        if (action === 'submit-build') {
            const playerId = BadDates.currentActor(game);
            const player = game.players[playerId];
            const cards = selectedPlayedCards(game, player.hand.charms);
            if (cards.length === 2) {
                BadDates.submitBuild(game, playerId, cards);
                clearTurnState();
                renderApp();
                focusHeading();
            }
            return;
        }
        if (action === 'submit-sabotage') {
            const playerId = BadDates.currentActor(game);
            const player = game.players[playerId];
            const cards = selectedPlayedCards(game, player.hand.disasters);
            if (cards.length === 1) {
                BadDates.submitSabotage(game, playerId, cards[0]);
                clearTurnState();
                renderApp();
                focusHeading();
            }
            return;
        }
        if (action === 'pick-winner') {
            const playerId = Number(target.dataset.playerId);
            if (Number.isInteger(playerId)) {
                BadDates.pickWinner(game, playerId);
                clearTurnState();
                renderApp();
                focusHeading();
            }
            return;
        }
        if (action === 'next-round') {
            BadDates.startNextRound(game);
            clearTurnState();
            renderApp();
            focusHeading();
            return;
        }
        if (action === 'play-again') {
            resetToSetup();
            return;
        }
        if (action === 'quit') {
            const shouldQuit = window.confirm('End this game and return to setup?');
            if (shouldQuit) {
                resetToSetup();
            }
        }
    }
    function handleInput(event) {
        const target = event.target;
        if (!(target instanceof HTMLInputElement)) {
            return;
        }
        const joinCode = target.dataset.joinCode;
        if (joinCode !== undefined) {
            const next = sanitizeCode(target.value);
            if (next !== target.value) {
                target.value = next;
            }
            state.joinCode = next;
            refreshJoinButton();
            return;
        }
        if (target.dataset.joinName !== undefined) {
            state.joinName = target.value;
            refreshJoinButton();
            return;
        }
        const nameIndex = target.dataset.nameIndex;
        if (nameIndex !== undefined) {
            state.names[Number(nameIndex)] = target.value;
            return;
        }
        if (target.dataset.goal !== undefined) {
            state.goalInput = target.value;
            return;
        }
        const cardId = target.dataset.fillCard;
        const fillIndex = Number(target.dataset.fillIndex);
        if (cardId && Number.isInteger(fillIndex)) {
            const fills = state.fills[cardId] || [];
            fills[fillIndex] = target.value;
            state.fills[cardId] = fills;
        }
    }
    function renderApp() {
        if (!screen) {
            return;
        }
        screen.classList.toggle('screen--host', state.mode === 'host');
        screen.classList.toggle('screen--local', state.mode === 'local');
        if (state.mode === 'home') {
            screen.innerHTML = renderHome();
            return;
        }
        if (state.mode === 'local') {
            screen.innerHTML = state.game ? renderGame(state.game) : renderSetup();
            return;
        }
        if (state.mode === 'host') {
            screen.innerHTML = renderHost();
            return;
        }
        screen.innerHTML = renderJoin();
    }
    if (screen) {
        screen.addEventListener('click', handleClick);
        screen.addEventListener('input', handleInput);
        renderApp();
        // Refresh recovery: a phone jumps straight back into its room; the TV
        // reopens the same room with the game exactly where it was.
        if (resumeHost) {
            resumeHosting(resumeHost);
        }
        else if (autoRejoin && state.joinCode && state.joinName.trim()) {
            startJoining();
        }
        // While the TV hosts a live room, warn before the tab is closed or refreshed.
        window.addEventListener('beforeunload', (event) => {
            if (state.mode === 'host' && state.host && state.hostReady) {
                event.preventDefault();
                event.returnValue = '';
            }
        });
    }
})(BadDates || (BadDates = {}));
