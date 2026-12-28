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

## When: at launch, not before

Founder decision, 2026-12-28. `renaltracker.com` redirects to the blog today, and real people use it. In a 17-hour log,
about 18 to 89 requests looked like real visits, all to the home page. Swapping the blog for a waitlist page would not
help them, so the redirect stays until the app is open. The page has a "Read our blog" link at the top for them.

Until launch, do not change the `renaltracker.com` DNS or its redirect, and leave `RENALTRACKER_MOVED` unset.

## Stage 1: ready before launch

Done 2026-12-28: the `renaltracker-com` Railway service (settings above, `VITE_WAITLIST_URL` and `VITE_WAITLIST_TOKEN`
referenced from the existing website service, custom domain `renaltracker.com` attached), and `https://renaltracker.com`
added to `SUBSCRIBE_ALLOWED_ORIGINS` on pod_processor.

1. Merge these pages, then connect the service to this repo's `main`.
2. Give it a temporary Railway address and check the home page, `/privacy/`, `/terms/`, `/consumer-health-data/` and a
   wrong address. The waitlist form refuses sign-ups from the temporary address; that is expected.
3. Put a waitlist banner on the blog that links to `https://kidneyfoodguide.com/renaltracker/`.

## Stage 2: launch day

Only when `app.renaltracker.com` opens the app and people can sign in there:

1. Railway: set `RENALTRACKER_LAUNCHED=true` on `renaltracker-com` and redeploy. Check "Get started", "Sign in" and the
   eGFR and lab tool links on the temporary address.
2. Cloudflare, `renaltracker.com` zone. Railway shows the exact values on the service's domain:
   - add Railway's TXT record (this one is safe to add earlier);
   - replace only the old web record for `@` with Railway's CNAME;
   - SSL/TLS mode: **Full**. Railway says Full (strict) does not work with its proxied domains;
   - turn off the rule that redirects `renaltracker.com` and `www` to the blog;
   - redirect `www.renaltracker.com` to `https://renaltracker.com`, keeping the path;
   - do not touch the MX or other email records, or the `blog` record.
3. Check the same pages on `https://renaltracker.com`, and that the blog still opens.
4. Set `RENALTRACKER_MOVED=true` on the kidneyfoodguide.com service and redeploy.
5. Update the places that name the old address: `terms_url` in the app (`consts/app_constants.json`), the links inside
   the legal pages (their source in the app repo first), the blog banner, and Clerk, Stripe and the email tool.

Browsers may remember the old redirect to the blog for a while, so some returning visitors can still land there.

To undo it, turn the Cloudflare redirect to the blog back on.
