/* =============================================================================
   Peyton Pours — event data
   =============================================================================
   This is the only file you edit to add a party. Newest first is nice but not
   required — the site sorts by date and decides "upcoming" vs "past" by
   comparing to today, so nothing needs to be moved between lists over time.

   Loaded as a plain <script> (not fetch/JSON) so the site still works when you
   open index.html straight off disk, with no server.

   FIELD REFERENCE
   ---------------
   id        required  unique slug; used for the URL hash (#event=house-warming)
   title     required  what shows on the card
   date      required  'YYYY-MM-DD' — drives upcoming/past and the sort order
   type      required  free text; becomes a filter chip automatically
   lane      required  'private' (default service) or 'gameday' (fall/winter)
   location  optional  keep it general — town, not a street address
   guests    optional  number
   blurb     optional  1–3 sentences, shows on the card and in the detail view
   cover     optional  path to a hero image. Omit it and the site draws a
                       branded gradient plate with the initials instead — so a
                       party can go up the same night, photos added later.
   menu      optional  [{ name, note }] — the signature pours
   assets    optional  [{ src, kind, caption }] — menus, signage, coasters,
                       photos. kind is just a label shown under the thumbnail.

   IMAGES: drop files in assets/events/<event-id>/ and reference them as
   'assets/events/<event-id>/menu-card.jpg'. A missing file falls back to the
   gradient plate rather than a broken image icon.
   ============================================================================= */

/* Flip this to false (or delete the line) once the entries below are replaced
   with real parties. While it's true the site shows a reminder strip at the
   top — so placeholder content can't quietly ship to the live domain. */
window.PP_SAMPLE_DATA = true;

window.PP_EVENTS = [

  /* ---------- UPCOMING ---------- */
  {
    id: 'sample-autumn-shower',
    title: 'Autumn Bridal Shower',
    date: '2026-09-19',
    type: 'Bridal Shower',
    lane: 'private',
    location: 'Oconomowoc, WI',
    guests: 38,
    blurb: 'A late-September afternoon on the water. Two signature pours built ' +
           'around the bride’s favorites, a zero-proof twin for every drink ' +
           'on the menu, and hand-lettered cards at each setting.',
    menu: [
      { name: 'The Last Word She Said', note: 'Gin, green chartreuse, maraschino, lime.' },
      { name: 'Peach Porch Spritz',     note: 'Prosecco, white peach, thyme, soda.' },
      { name: 'No-Proof No. 1',         note: 'Seedlip, grapefruit, honey, sparkling water.' }
    ]
  },

  /* ---------- PAST ---------- */
  {
    id: 'sample-summer-birthday',
    title: 'Fortieth Birthday, Lakeside',
    date: '2026-07-11',
    type: 'Birthday',
    lane: 'private',
    location: 'Pewaukee, WI',
    guests: 55,
    blurb: 'Full bar on the patio from six until midnight. The menu leaned ' +
           'citrus-forward to hold up in the heat, and the signage was built to ' +
           'read from across the yard.',
    menu: [
      { name: 'Forty & Fizzy',   note: 'Vodka, elderflower, lemon, prosecco float.' },
      { name: 'Smoked Old Pal',  note: 'Rye, dry vermouth, campari, orange oil.' },
      { name: 'Lake Breeze',     note: 'Tequila, watermelon, lime, tajin rim.' }
    ],
    assets: [
      { src: 'assets/events/sample-summer-birthday/menu-card.jpg', kind: 'Menu card',   caption: 'Menu card' },
      { src: 'assets/events/sample-summer-birthday/bar-sign.jpg',  kind: 'Signage',     caption: 'Bar signage' },
      { src: 'assets/events/sample-summer-birthday/setup.jpg',     kind: 'Photo',       caption: 'The setup' }
    ]
  },
  {
    id: 'sample-spring-graduation',
    title: 'Graduation Open House',
    date: '2026-05-30',
    type: 'Graduation',
    lane: 'private',
    location: 'Delafield, WI',
    guests: 70,
    blurb: 'An all-afternoon open house with people arriving in waves. Batched ' +
           'the two signatures ahead so nobody waited, and kept a short list of ' +
           'classics for the parents.',
    menu: [
      { name: 'Cap & Gown Punch', note: 'Bourbon, black tea, lemon, demerara. Batched.' },
      { name: 'Cardinal Cooler',  note: 'Vodka, cranberry, rosemary, soda.' }
    ],
    assets: [
      { src: 'assets/events/sample-spring-graduation/menu-card.jpg', kind: 'Menu card', caption: 'Menu card' },
      { src: 'assets/events/sample-spring-graduation/coasters.jpg',  kind: 'Print',     caption: 'Custom coasters' }
    ]
  },
  {
    id: 'sample-winter-anniversary',
    title: 'Twenty-Fifth Anniversary Dinner',
    date: '2026-02-14',
    type: 'Anniversary',
    lane: 'private',
    location: 'Hartland, WI',
    guests: 24,
    blurb: 'A seated dinner for twenty-four. One pour per course, timed to the ' +
           'kitchen, and a nightcap cart wheeled out with dessert.',
    menu: [
      { name: 'Twenty-Five Roses', note: 'Gin, lillet, rose, lemon.' },
      { name: 'The Long Marriage', note: 'Cognac, amaro, chocolate bitters.' }
    ]
  }

  /* ---------- GAME DAY ----------
     The fall/winter lane. Add entries with lane: 'gameday' and they slot into
     the same calendar and log; a "Game Day" filter chip appears on its own the
     moment the first one exists. Nothing else needs to change.

     See README.md ("The game day lane") before naming these publicly — keep
     team names, logos and marks off the site.

  ,{
    id: 'gameday-week-1',
    title: 'Season Opener',
    date: '2026-09-13',
    type: 'Game Day',
    lane: 'gameday',
    location: 'Lake Country',
    guests: 20,
    blurb: 'Noon kickoff. Short menu, two taps, and a brandy old fashioned ' +
           'station that runs itself by halftime.',
    menu: [
      { name: 'The Sunday Old Fashioned', note: 'Brandy, muddled orange & cherry, soda.' },
      { name: 'Kickoff Bloody',           note: 'Vodka, house mix, the full garnish tower.' }
    ]
  }
  */
];
