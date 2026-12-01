# YuConfig — case study draft

Draft for the project page of the portfolio (sections: The brief, What I built, The hard part, Result). Adjust the wording to your own voice and add a Personal comment if you want one.

## The brief

Many restaurants and shops in Arezzo still have no website, or one with last year's opening hours. They don't need a CMS: they need a page that answers the three questions customers actually ask (are you open now, what's on the menu, how do I get there) and that the owner can update from a phone in a minute.

## What I built

A starter kit that turns one Next.js app into many small business websites.

- **Pages built from blocks.** Ten section types (opening, about, menu, products, services, gallery, hours, text, quote, banner), each with 2–4 variants, that can be added, reordered and hidden.
- **Style independent from structure.** Eight palettes or the client's brand colour (automatically corrected to stay readable), eight font pairings, three corner shapes, two densities. Six business types: restaurants, bars, shops, salons, B&Bs and craftspeople.
- **"Open now" that is actually right.** Opening hours are evaluated in the Europe/Rome time zone, ranges can cross midnight, and special closures (holidays, renovations) cancel the right ranges and show up as a banner three weeks ahead.
- **A visual configurator.** Compose the page, pick the style, fill in the details and watch the real site update on a phone or desktop frame; click a section in the preview to edit it. Visitors can try it; the admin publishes with one click.
- **An owner panel.** Passwordless sign-in by email link; owners edit text, prices, photos, hours and closures with a live preview, while the server keeps structure and style exactly as designed.
- **Local SEO.** schema.org `Restaurant`/`Store` data with opening hours, per-site sitemap and robots, hreflang alternates.

Stack: Next.js 16 (App Router, Cache Components, proxy), React 19, Tailwind CSS v4, TypeScript, Zod, Drizzle ORM, Neon Postgres (PGlite locally), Vercel Blob, Resend, Vitest.

## The hard part

**One app, many sites, always fresh.** Requests are routed by host: a subdomain, a custom domain or a `/s/<slug>` path all end up on the same internal route, decided by a pure function with its own tests. Each business gets its own root layout, so `<html lang>` and styles never leak from the platform. Site data is cached per site with Next's `"use cache"` and invalidated with `updateTag()` when the owner saves, so pages are static for visitors and still update instantly. Anything that depends on the current time is computed in the browser, so a cached page can never claim a restaurant is open when it isn't.

**A preview that tells the truth.** The configurator and the panel render the exact same component as the public site. Templates use container queries instead of media queries, so a 390 px frame shows the real mobile layout inside a desktop window, without iframes or a server round-trip.

**Freedom without breaking things.** Any brand colour is pushed darker or lighter until text on it reaches a 4.5:1 contrast ratio, so a client's yellow can't make a button unreadable. Owners get a simple panel, and the server merges their edits into the stored design: they can change every price and photo but never the layout, even with a forged request. Content saved by the first version of the schema is upgraded on the fly.

**Zero-setup development.** Without a database URL the app runs on PGlite, a WASM build of Postgres: migrations and demo data apply on first run, and the tests run against real Postgres SQL instead of mocks.

## Result

- Seven demo sites (invented businesses) covering every business type and every block.
- 60 automated tests on opening-hours logic, validation, routing, structured data, database access and sign-in.
- From configurator to live site in one click, with the owner signing in to keep it up to date.
