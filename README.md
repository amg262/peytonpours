# Peyton Pours — website

Static site. No build step, no framework, no dependencies. Vercel serves the
repo root as-is.

```
index.html        markup
styles.css        all styling
app.js            rendering + modal + form
data/events.js    >>> the only file you edit to add a party <<<
assets/events/    photos, menu cards, signage (one folder per event)
favicon.svg
```

## Adding a party

Open `data/events.js` and add an object to `window.PP_EVENTS`. Only four
fields are required:

```js
{
  id:   'autumn-bridal-shower',   // unique slug, also the deep link (#event=autumn-bridal-shower)
  title:'Autumn Bridal Shower',
  date: '2026-09-19',             // YYYY-MM-DD
  type: 'Bridal Shower',          // free text — becomes a filter chip on its own
  lane: 'private'                 // 'private' or 'gameday'
}
```

Everything else (`location`, `guests`, `blurb`, `menu`, `assets`, `cover`) is
optional and simply doesn't render when absent. The full field reference is
commented at the top of the file.

Things that take care of themselves:

- **Upcoming vs. past.** The site compares `date` to today. An event moves from
  the calendar to the Pour Log by itself the day after it happens — you never
  edit an entry twice.
- **Order.** Sorted by date, so entries can go in the file in any order.
- **Filter chips.** Built from the `type` values actually present. A new type
  gets a chip automatically; chips hide entirely below two types.
- **Missing images.** An event with no `cover`, or a `cover` path that 404s,
  renders a branded gradient plate with the event's initials. Log the party the
  night of, add photos whenever.

### Before launch

`data/events.js` currently ships **placeholder events**. While
`window.PP_SAMPLE_DATA = true` is set at the top of that file, the site shows an
amber reminder strip so sample content can't quietly go live. Replace the
entries with real parties and set it to `false`.

## The game day lane

Fall/winter game day service is scaffolded but deliberately quiet: one card at
the bottom of the service section (`#gameday` in `index.html`), a `Game Day`
option in the inquiry form's event type, and `lane: 'gameday'` in the data
model. A commented-out example entry sits at the bottom of `data/events.js`.

Adding the first `lane: 'gameday'` event is all it takes — it lands in the same
calendar and log, its filter chip appears on its own, and it renders with the
green accent plate rather than the blush ones. Nothing else needs to change.

To promote the lane later: move the `.gameday-inner` block out of `#service`
into its own `<section class="band">`, and add a nav link. The styling for a
full band is already there.

**On naming.** The lane is labelled "Game Day", not by team name. NFL and club
names, logos, wordmarks and colour-plus-name combinations are licensed
trademarks, and a paid service advertising with them is exactly the use that
draws letters — "game day" carries the same meaning to every local customer
with none of that exposure. The label lives in `index.html` and the `type`
strings in `data/events.js` if you decide otherwise; the accent colour
(`--field` in `styles.css`) is a muted green chosen to read as seasonal rather
than as team livery.

## Contact form

Submissions are emailed to **peytonpours@gmail.com** via
[FormSubmit](https://formsubmit.co) (no account, no API key — the address is the
endpoint). The form now also sends an `event_type` field; the "Ask about game
day" button pre-selects it.

**One-time activation:** the first time the live form is submitted, FormSubmit
emails peytonpours@gmail.com a confirmation link. Click it once and every
submission after that lands in the inbox. Until it's clicked, submissions are
not delivered — so after deploying, send one test inquiry from the site and then
confirm from the inbox.

The visitor stays on the page (the JS posts to FormSubmit's AJAX endpoint and
swaps in the thank-you state); if JS or the network fails it falls back to a
normal form POST, which lands on FormSubmit's own thank-you page. Spam handling
is a hidden `_honey` honeypot field.

A copy of every submission also goes to andrewgunn31@gmail.com via the `_cc`
field. FormSubmit documents CC only — there is no BCC option — but nothing is
exposed to the person submitting the form, since they never receive the email;
only the two recipients see the header. The CC address does not need its own
activation click. For more addresses, make `_cc` a comma-separated list.

Note that `_cc` puts that address in the public page source, where spam scrapers
can find it. To avoid that, drop the `_cc` field and set up a forwarding filter
in the peytonpours@gmail.com inbox instead — same result, address never
published.

To change the recipient, edit the address in the form's `action` in
`index.html` — the AJAX endpoint is derived from it. The new address needs its
own one-time activation click.

### The August 2026 notice

The amber "Fixed:" banner above the form asks anyone who wrote in before
Aug 7, 2026 to resend. It's served its purpose once inquiries stop trickling in
— delete the `.notice` block in `index.html` when you're ready.

## Deploy

Vercel → New Project → import `peytonpours`. Framework preset **Other**, build
command empty, output directory empty/`.`. Domains → add `peytonpours.com`.

Local preview: open `index.html` directly in a browser. `data/events.js` is a
plain script rather than fetched JSON specifically so this works with no server.
