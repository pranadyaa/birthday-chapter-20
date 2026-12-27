/**
 * ============================================================
 *  A LITTLE WORLD MADE FOR YOU: CHAPTER 20 — CONFIGURATION
 * ============================================================
 *  Edit this single file to personalize names, dates, messages,
 *  photos, music, and gacha coupons without touching the rest
 *  of the codebase.
 */

window.BIRTHDAY_CONFIG = {
  /* ----------------------------------------------------------
   * 1. Personal Details
   * ---------------------------------------------------------- */
  herName: "Devina Fardahlia Suci",
  birthdayDate: "29 December 2006",
  birthplace: "Jakarta",
  siteTitle: "A Little World Made for You: Chapter 20",

  /* ----------------------------------------------------------
   * 2. Opening Screen Copy
   * ---------------------------------------------------------- */
  opening: {
    eyebrow: "A LITTLE WORLD MADE FOR YOU",
    badge: "29 DECEMBER 2006 • JAKARTA",
    photoCaption: "a little star ♡",
    headline: "Happy 20th Birthday!",
    subtitle: "Someone special deserves a little surprise.",
    buttonText: "OPEN YOUR LETTER",
  },

  /* ----------------------------------------------------------
   * 3. Chapter One — Birthday Letter Copy
   * ---------------------------------------------------------- */
  letter: {
    envelopeToPrefix: "To:",
    envelopeStamp: "20",
    envelopeStampSub: "29 DEC • JKT",
    // Each paragraph appears in order during the typewriter reveal.
    // Tokens {DATE}, {PLACE}, and {NAME} are automatically replaced.
    paragraphs: [
      "On {DATE}, in {PLACE}...",
      "An ordinary day for the world,\nbut the beginning of someone extraordinary.",
      "A beautiful girl was born.",
      "And her name is...",
      "{NAME} ♡",
    ],
    revealTitle: "Happy Birthday, {NAME}!",
    revealGreeting:
      "I made this tiny blue corner of the internet just to celebrate you, your smile, and the magic of turning twenty.",
    nextButtonText: "ENTER MY LITTLE WORLD →",
  },

  /* ----------------------------------------------------------
   * 4. Chapter Two — Scrapbook Gallery (Exactly 4 Photos)
   * ---------------------------------------------------------- */
  gallery: [
    {
      id: "g1",
      src: "assets/gallery-01.jpg",
      caption: "Our First Meal Together",
      date: "memory 01",
      note: "Our first time eating together — a simple meal that turned into a favorite memory.",
      sticker: "bow",
      rotation: -2.4,
      size: "md",
      tape: "top",
    },
    {
      id: "g2",
      src: "assets/gallery-02.jpg",
      caption: "A Little Panda Moment",
      date: "memory 02",
      note: "Our photo together with the panda — still makes me smile every time.",
      sticker: "sparkle",
      rotation: 2.1,
      size: "md",
      tape: "left-corner",
    },
    {
      id: "g3",
      src: "assets/gallery-03.jpg",
      caption: "A View from Behind",
      date: "memory 03",
      note: "A quiet snapshot of you from behind — somehow still lovely from every angle.",
      sticker: "heart",
      rotation: 1.8,
      size: "md",
      tape: "right-corner",
    },
    {
      id: "g4",
      src: "assets/gallery-04.jpg",
      caption: "A Walk Through Tunjungan",
      date: "memory 04",
      note: "Walking around Tunjungan together — good lights, good company, easy laughs.",
      sticker: "cloud",
      rotation: -2.0,
      size: "md",
      tape: "top",
    },
  ],

  /* ----------------------------------------------------------
   * 5. Main Portrait & Audio Assets
   * ---------------------------------------------------------- */
  assets: {
    openingPortrait: "assets/opening-portrait.jpg",
    birthdayPortrait: "assets/birthday-portrait.jpeg",
    puzzlePhoto: "assets/puzzle-photo.jpg",
    finalPortrait: "assets/final-portrait.jpg",
    // Optional extra photo revealed by clicking the hidden heart easter egg.
    // Falls back gracefully to gallery-01.jpg or a scrapbook placeholder.
    extraPhoto: "assets/gallery-01.jpg",
    music: "assets/there-she-goes.mp3",
    musicTitle: "There She Goes",
    musicArtist: "The La's",
    // Three-track soundtrack mapped to chapters
    soundtrack: {
      opening: {
        id: "opening",
        src: "assets/there-she-goes.mp3",
        title: "There She Goes",
        artist: "The La's",
        label: "Opening & Gallery",
        chapters: [0, 1, 2],
      },
      celebration: {
        id: "celebration",
        src: "assets/friday-im-in-love.mp3",
        title: "Friday I'm in Love",
        artist: "The Cure",
        label: "Birthday Celebration",
        chapters: [3, 4, 5, 6],
      },
      final: {
        id: "final",
        src: "assets/here-there-and-everywhere.mp3",
        title: "Here, There and Everywhere",
        artist: "The Beatles",
        label: "Final Letter",
        chapters: [7],
      },
    },
  },

  // Optional external sound effect files (Web Audio synth is used automatically if missing)
  audio: {
    enableSynthFallback: true,
    sounds: {
      click: "assets/sounds/click.mp3",
      envelope: "assets/sounds/envelope.mp3",
      lightCandle: "assets/sounds/candle-light.mp3",
      blowCandle: "assets/sounds/candle-blow.mp3",
      flip: "assets/sounds/card-flip.mp3",
      gachaShake: "assets/sounds/gacha-shake.mp3",
      gachaReveal: "assets/sounds/gacha-reveal.mp3",
      victory: "assets/sounds/victory.mp3",
      sparkle: "assets/sounds/sparkle.mp3",
    },
  },

  /* ----------------------------------------------------------
   * 6. Chapter Three — Birthday Cake Copy
   * ---------------------------------------------------------- */
  cake: {
    candleCount: 20, // Exactly 20 candles for her 20th birthday!
    title: "Twenty looks beautiful on you.",
    subtitle: "Close your eyes, make a wish, and blow out the candles.",
    wishMessageTitle: "Make a wish.",
    wishMessageBody: "You deserve all the wonderful things in this world. ♡",
    micExplanation:
      "Microphone access is used only to listen for the sound volume of blowing out the candles — never recorded, never sent anywhere, and no speech recognition.",
  },

  /* ----------------------------------------------------------
   * 7. Chapter Five — Gacha Probabilities & Rewards (5 Coupons)
   *    Percentages must total 100.
   * ---------------------------------------------------------- */
  gacha: {
    probabilities: {
      COMMON: 50,
      RARE: 35,
      EPIC: 15,
    },
    rewards: [
      // COMMON — 50%
      {
        id: "common-hug",
        rarity: "COMMON",
        title: "One Free Hug",
        description: "Redeemable for one warm hug. ♡",
        icon: "hug",
        accent: "#B8D8EA",
        theme: "hug",
        tag: "COZY COUPON",
        codePrefix: "HUG",
      },
      {
        id: "common-compliment",
        rarity: "COMMON",
        title: "One Free Compliment",
        description:
          "One genuine compliment, whenever you need a little reminder of how lovely you are.",
        icon: "compliment",
        accent: "#D7EAF5",
        theme: "compliment",
        tag: "SWEET NOTE",
        codePrefix: "CMP",
      },

      // RARE — 35%
      {
        id: "rare-movie",
        rarity: "RARE",
        title: "Movie Date",
        description:
          "Pick a movie, grab some snacks, and let's enjoy the show together.",
        icon: "movie",
        accent: "#78A9CE",
        theme: "movie",
        tag: "ADMIT TWO",
        codePrefix: "MOV",
      },
      {
        id: "rare-photobooth",
        rarity: "RARE",
        title: "Photobooth Together",
        description:
          "Let's take some silly pictures and keep a little memory together.",
        icon: "photobooth",
        accent: "#6B9EC4",
        theme: "photobooth",
        tag: "KEEPSAKE STRIP",
        codePrefix: "PIC",
      },

      // EPIC — 15%
      {
        id: "epic-handhold",
        rarity: "EPIC",
        title: "One Free Hand Hold",
        description:
          "One little moment, hand in hand. Only if you want to. ♡",
        icon: "handhold",
        accent: "#4A6FA5",
        theme: "handhold",
        tag: "SPECIAL MOMENT",
        codePrefix: "HND",
      },
    ],
  },

  /* ----------------------------------------------------------
   * 8. Chapter Six — Final Letter Copy
   * ---------------------------------------------------------- */
  final: {
    eyebrow: "A NEW CHAPTER BEGINS",
    chapterTitle: "Chapter 20.",
    subtitle: "Twenty looks beautiful on you.",
    paragraphs: [
      "May this new chapter be filled with little adventures, unexpected happiness, wonderful people, and memories you'll want to keep forever.",
      "I hope this year brings you countless reasons to smile, beautiful memories to keep, and opportunities to become everything you've always wanted to be.",
      "I'm glad our paths crossed, and I'm glad I got to know a little part of your world.",
      "I hope life treats you kindly.",
      "You deserve all the good things in this world.",
    ],
    signOff: "Happy 20th Birthday, {NAME}. ♡",
    footerNote: "29 December 2006 • Jakarta — Made with love, just for you.",
    restartText: "START AGAIN ↺",
  },

  /* ----------------------------------------------------------
   * 9. Easter Eggs & Hidden Compliments
   * ---------------------------------------------------------- */
  easterEggs: {
    compliments: [
      "You have the kindest way of making things feel warm.",
      "Reminder: you are doing so much better than you think.",
      "Your smile genuinely lights up the whole room.",
      "Little star energy — rare, bright, and impossible to miss.",
      "The world became a sweeter place the day you were born.",
      "Keep being exactly who you are. It's wonderful.",
      "You deserve soft mornings, good coffee, and happy news.",
      "Every chapter you step into gets a little prettier because of you.",
    ],
    secretStarMessage: {
      title: "You found the secret star ✦",
      body: "No matter how busy or loud the world gets, I hope you always keep a quiet little spark of wonder in your heart. Happy 20th — you're truly one of a kind. ♡",
    },
    hiddenHeartPhoto: {
      title: "Secret Snapshot ♡",
      caption: "An extra hidden memory tucked away just for curious eyes.",
    },
  },
};
