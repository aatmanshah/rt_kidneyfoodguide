# Moving the RenalTracker pages to renaltracker.com

The landing page and the three legal pages move from `kidneyfoodguide.com/renaltracker/` to the root of
`renaltracker.com`. One set of files in `renaltracker/` makes both sites:

| Site | Railway service | Build | Start | Output |
| --- | --- | --- | --- | --- |
| kidneyfoodguide.com | `rt_kidneyfoodguide` | `npm run build` | `npm start` | `dist` |
| renaltracker.com | `renaltracker-com` | `npm run build:renaltracker` | `npm run start:renaltracker` | `dist-renaltracker` |

The commands and the health check (`/`, 100 seconds) are in each service's Railway settings. Do not add a `railway.json`
at the root of this repo: it would override both services, so renaltracker.com would show the book site. Railway also
stops reading that file on 2027-01-01.

`npm run dev:renaltracker` previews the second one. `npm test` checks the code they share.

Two switches, both off unless set to `true`. Changing one needs a redeploy of that service.

- `RENALTRACKER_LAUNCHED` (renaltracker.com service): "Get started" and "Sign in" replace the waitlist, and the
  `noindex` tags come off. In the pages, `<!-- @waitlist -->` and `<!-- @launch -->` mark what each version shows.
- `RENALTRACKER_MOVED` (kidneyfoodguide.com service): `/renaltracker/...` permanently redirects to the matching
  renaltracker.com page. Query strings such as `?utm_source=` are dropped. Browsers remember a permanent redirect, so
  turn this on only after the new site works.

## Stage 1: the waitlist page on renaltracker.com

1. Railway: add the `renaltracker-com` service with the settings above, and `VITE_WAITLIST_URL` and
   `VITE_WAITLIST_TOKEN` referenced from the existing website service. Leave `RENALTRACKER_LAUNCHED` unset. (Created
   2026-12-28. Connect this repo's `main` once these pages are merged.)
2. pod_processor: add `https://renaltracker.com` to `SUBSCRIBE_ALLOWED_ORIGINS`, keeping the existing entries. Until
   then the form on the new site is refused. (Set 2026-12-28.)
3. Railway: add `renaltracker.com` as a custom domain on the new service. It gives a CNAME and a TXT record.
4. Cloudflare, `renaltracker.com` zone:
   - turn off the rule that redirects `renaltracker.com` and `www` to the blog;
   - add Railway's CNAME (name `@`) and TXT records, replacing only the old record for `@`;
   - SSL/TLS mode: **Full**. Railway says Full (strict) does not work with its proxied domains;
   - redirect `www.renaltracker.com` to `https://renaltracker.com`, keeping the path;
   - do not touch the MX or other email records, or the `blog` record.
5. Check the home page, `/privacy/`, `/terms/`, `/consumer-health-data/`, a wrong address, the blog, and one waitlist
   sign-up.
6. Set `RENALTRACKER_MOVED=true` on the kidneyfoodguide.com service and redeploy.
7. Update the places that name the old address: `terms_url` in the app (`consts/app_constants.json`), the links inside
   the legal pages (their source in the app repo first), and Clerk, Stripe and the email tool.

## Stage 2: launch

Only when `app.renaltracker.com` opens the app and people can sign in there:

1. Set `RENALTRACKER_LAUNCHED=true` on the renaltracker.com service and redeploy.
2. Check "Get started", "Sign in" and the eGFR and lab tool links.

To go back to the waitlist, unset the switch and redeploy.
