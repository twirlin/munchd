/* ==========================================================================
   MUNCHD. menu + order settings
   --------------------------------------------------------------------------
   This is the only file you need to touch to change treats, prices or how
   orders reach you. Everything below is a STARTER menu built from the
   Instagram (brownies, handmade chocolates, sweet bottles, choc donuts,
   limited drops). Swap in the real treats + prices before launch.

   Prices are in pounds. Leave `allergens: []` empty until you've confirmed
   them: the site then tells people to message before ordering.
   ========================================================================== */

window.MUNCHD = {
  settings: {
    instagram: 'get_munchd',   // orders get pasted into these DMs
    whatsapp: '',              // e.g. '447700900123' (no +). Adds a one-tap WhatsApp button
    email: '',                 // e.g. 'orders@getmunchd.com'. Adds an email button

    ordersOpen: '2027-01-01T00:00:00Z', // countdown in the top bar counts to this
    acceptPreorders: true,              // let people send orders before ordersOpen

    menuNote: 'Sneak peek. The official menu and prices land in January.',
    allergyNote: 'Got an allergy? Tell us before you order. We’re Level 2 Food Hygiene certified and allergen trained.',

    collection: {
      area: 'Cardiff',
      firstDay: '2027-01-08',  // first day people can collect
      days: [5, 6, 0],         // 0 Sun, 1 Mon … 5 Fri, 6 Sat
      slots: ['12:00–14:00', '14:00–16:00', '16:00–18:00'],
      noticeDays: 2,           // days' notice you need
      weeksAhead: 4            // how far ahead people can book
    }
  },

  categories: [
    { id: 'drops',      name: 'Limited drops', blurb: 'Small batches. When they’re gone, they’re gone.' },
    { id: 'brownies',   name: 'Brownies',      blurb: 'Fudgy, gooey and cut thick.' },
    { id: 'chocolates', name: 'Chocolates',    blurb: 'Handmade, wrapped and stickered.' },
    { id: 'sweets',     name: 'Sweet treats',  blurb: 'Pick ’n’ mix, bottled up.' },
    { id: 'bundles',    name: 'Bundles',       blurb: 'For sharing. Or not.' }
  ],

  items: [
    {
      id: 'launch-box', cat: 'drops', feature: true,
      name: 'The Launch Box', price: 18,
      desc: 'Drop 001. Two fudgy brownies, four handmade chocolates and a mini sweet bottle, boxed up and sealed with a MUNCHD sticker.',
      art: 'launch', tags: [{ text: 'Drop 001', tone: 'candy' }],
      limited: 40,
      options: [
        { id: 'brownies', name: 'Brownies', pick: 'one', choices: [
          { label: 'OG Fudge x2' }, { label: 'Biscoff x2' }, { label: 'One of each' }
        ]},
        { id: 'mix', name: 'Sweet bottle mix', pick: 'one', choices: [
          { label: 'Fizzy' }, { label: 'Sour' }, { label: 'Classic' }
        ]}
      ],
      allergens: []
    },

    {
      id: 'og-brownie', cat: 'brownies',
      name: 'The OG Fudge Brownie',
      desc: 'Thick, fudgy and crackly on top. The one that started it all.',
      art: 'brownie', tags: [{ text: 'Signature', tone: 'cream' }],
      options: [
        { id: 'size', name: 'Size', pick: 'one', choices: [
          { label: 'Single', price: 3.5 }, { label: 'Box of 4', price: 12 }, { label: 'Box of 6', price: 17 }
        ]}
      ],
      allergens: []
    },
    {
      id: 'biscoff-brownie', cat: 'brownies',
      name: 'Biscoff Brownie',
      desc: 'Fudge brownie swirled with Biscoff spread and finished with a crunch of biscuit.',
      art: 'brownie-biscoff',
      options: [
        { id: 'size', name: 'Size', pick: 'one', choices: [
          { label: 'Single', price: 4 }, { label: 'Box of 4', price: 14 }, { label: 'Box of 6', price: 20 }
        ]}
      ],
      allergens: []
    },
    {
      id: 'triple-brownie', cat: 'brownies',
      name: 'Triple Choc Brownie',
      desc: 'Dark, milk and white chocolate chunks with a white choc drizzle. Zero restraint.',
      art: 'brownie-triple',
      options: [
        { id: 'size', name: 'Size', pick: 'one', choices: [
          { label: 'Single', price: 4 }, { label: 'Box of 4', price: 14 }, { label: 'Box of 6', price: 20 }
        ]}
      ],
      allergens: []
    },

    {
      id: 'biscoff-chocs', cat: 'chocolates',
      name: 'Biscoff Chocolates',
      desc: 'Handmade chocolates with a gooey Biscoff centre and a biscuit crumb on top.',
      art: 'bonbons', tags: [{ text: 'Signature', tone: 'cream' }],
      options: [
        { id: 'size', name: 'Size', pick: 'one', choices: [
          { label: 'Box of 6', price: 8 }, { label: 'Box of 12', price: 15 }
        ]},
        { id: 'gift', name: 'Make it a gift', pick: 'many', max: 1, choices: [
          { label: 'Gift wrap + handwritten tag', add: 1.5 }
        ]}
      ],
      allergens: []
    },
    {
      id: 'choc-donuts', cat: 'chocolates',
      name: 'Choc-Dipped Donuts',
      desc: 'Mini donuts dunked in chocolate, then bagged and stickered, just like at the market.',
      art: 'donut',
      options: [
        { id: 'size', name: 'How many', pick: 'one', choices: [
          { label: 'Single', price: 2.5 }, { label: 'Pack of 4', price: 9 }
        ]},
        { id: 'top', name: 'Topping', pick: 'one', choices: [
          { label: 'Sprinkles' }, { label: 'Plain choc' }, { label: 'Biscuit crumb' }
        ]}
      ],
      allergens: []
    },
    {
      id: 'bonbon-box', cat: 'chocolates',
      name: 'The Bonbon Box',
      desc: 'Six handmade chocolates, a different filling in each. Very giftable.',
      art: 'box6', price: 12,
      options: [
        { id: 'gift', name: 'Make it a gift', pick: 'many', max: 1, choices: [
          { label: 'Gift wrap + handwritten tag', add: 1.5 }
        ]}
      ],
      allergens: []
    },

    {
      id: 'sweet-bottle', cat: 'sweets',
      name: 'Sweet Bottle',
      desc: 'A glass bottle packed with pick ’n’ mix and sealed with our green lid.',
      art: 'bottle', tags: [{ text: 'Seen at the market', tone: 'cream' }],
      options: [
        { id: 'size', name: 'Size', pick: 'one', choices: [
          { label: 'Regular', price: 6 }, { label: 'Large', price: 9 }
        ]},
        { id: 'mix', name: 'Mix', pick: 'one', choices: [
          { label: 'Fizzy' }, { label: 'Sour' }, { label: 'Classic' }, { label: 'Build your own (tell us in the notes)' }
        ]}
      ],
      allergens: []
    },
    {
      id: 'mini-bottle', cat: 'sweets',
      name: 'Mini Sweet Bottle',
      desc: 'Pocket-sized pick ’n’ mix for when you need a little something.',
      art: 'bottle-mini', price: 3.5,
      options: [
        { id: 'mix', name: 'Mix', pick: 'one', choices: [
          { label: 'Fizzy' }, { label: 'Sour' }, { label: 'Classic' }
        ]}
      ],
      allergens: []
    },

    {
      id: 'treat-yourself', cat: 'bundles',
      name: 'Treat Yourself',
      desc: 'A box of 4 OG brownies and a regular sweet bottle. Self-care, sorted.',
      art: 'treat', price: 16,
      options: [
        { id: 'mix', name: 'Sweet bottle mix', pick: 'one', choices: [
          { label: 'Fizzy' }, { label: 'Sour' }, { label: 'Classic' }
        ]}
      ],
      allergens: []
    },
    {
      id: 'party-box', cat: 'bundles', quote: true,
      name: 'Party Box',
      desc: 'Brownies, chocolates and sweets for birthdays, baby showers and big nights in. Tell us what you need and we’ll send a quote.',
      art: 'party',
      allergens: []
    }
  ]
};
