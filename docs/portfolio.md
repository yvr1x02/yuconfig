# YuConfig — portfolio project page

Texts for the project page of the portfolio. The "Personal comment" is a draft: rewrite it in your own words.

## Card (projects list)

**YuConfig**
A website builder for local businesses: compose a site from blocks, publish it in one click, and let the owner keep it up to date from their phone.

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Postgres (Neon) · Drizzle · Zod · Playwright

## The brief

Many restaurants, shops and salons in Arezzo still have no website, or one with last year's opening hours. They don't need a CMS. They need a page that answers what customers actually ask (are you open now, what's on the menu, how do I get there) and that they can update in a minute from their phone.

I wanted a tool that lets me build that kind of site in an hour instead of a week, without becoming the person they call every time they close for the holidays.

## What I built

YuConfig is one Next.js app that serves many small business websites, each on its own subdomain or domain.

- **A visual configurator.** Sites are composed from ten block types (opening, menu, products, services, gallery, hours, quotes, banners…), each with two to four variants, plus an independent style: eight palettes or a brand colour, eight font pairings, corner shapes and spacing. Click a section in the live preview to edit, move or duplicate it; every change can be undone. Publishing takes one click.
- **An owner panel built for phones.** Passwordless sign-in by email link opens on a "Today" screen: whether the place is open, "close today" in one tap, shortcuts to the menu and photos.
- **Sites that get the details right.** "Open now" in Rome's time zone, including after-midnight hours and holiday closures; Italian and English; schema.org data for local search; cached pages that load fast.

Seven demo sites for invented businesses (a trattoria, a wine bar, a paper-and-ceramics shop, a bakery, a hair salon, a B&B and a carpenter's workshop) show how different the results can be.

## The hard part

**One app, many sites, always fresh.** Requests are routed by host to an internal route, through a pure function with its own tests. Every site has its own root layout, so language and styles never leak from the platform. Pages are cached per site and invalidated the moment the owner saves: visitors get static pages that still update instantly. Anything that depends on the clock is computed in the browser, so a cached page never claims a closed restaurant is open.

**A preview that tells the truth.** The configurator renders the same components as the live site. Templates use container queries instead of media queries, so a 390 px frame shows the real mobile layout inside a desktop window, with no iframes and no server round-trip.

**Freedom without breaking things.** A brand colour is darkened or lightened until text on it reaches a 4.5:1 contrast ratio. Owners can change every price and photo but never the layout: the server merges their edits into the stored design, even if a request is forged. Content saved by the first version of the schema is upgraded on the fly.

## Result

- Seven demo sites covering six business types and every block.
- 64 unit tests and 20 end-to-end tests, including WCAG 2 AA checks with axe, running in GitHub Actions on every push. The end-to-end suite caught two real bugs before release: a language switch that pointed to an internal URL in production, and a contrast issue on the home page.
- Architecture decisions documented as ADRs in the repository.
- Live demo: _link_ · Code: [github.com/yvr1x02/yuconfig](https://github.com/yvr1x02/yuconfig)

## Personal comment (draft)

This started as a way to offer websites to local shops around Arezzo and became my favourite exercise in product thinking: every feature had to work for two very different people, me composing a site on a laptop and an owner updating it from behind the counter.
