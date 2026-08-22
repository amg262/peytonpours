# Event assets

One folder per event, named with the event's `id` from `data/events.js`:

```
assets/events/
  autumn-bridal-shower/
    cover.jpg        <- the card / hero image
    menu-card.jpg    <- the printed menu
    bar-sign.jpg     <- signage
    coasters.jpg
    setup.jpg
```

Then point at them from the event entry:

```js
cover:  'assets/events/autumn-bridal-shower/cover.jpg',
assets: [
  { src: 'assets/events/autumn-bridal-shower/menu-card.jpg', kind: 'Menu card', caption: 'Menu card' },
  { src: 'assets/events/autumn-bridal-shower/bar-sign.jpg',  kind: 'Signage',   caption: 'Bar signage' }
]
```

Notes:

- **Nothing here is required.** An event with no `cover` gets a generated
  gradient plate with its initials, so a party can go in the log the same night
  and pick up photos later. A path that 404s falls back to the same plate
  instead of showing a broken image.
- Resize before committing — roughly 1600px on the long edge, JPEG, under
  ~400KB each. There's no build step to optimise them for you, and the repo is
  the thing Vercel serves.
- Cards crop to 4:3 and the modal hero crops to 16:7, so keep the subject
  centred.
- Don't commit anything a host wouldn't want public — house exteriors, address
  numbers, guests who didn't agree to be photographed.
