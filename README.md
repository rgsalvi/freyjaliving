# Freyja Living website

The website for Freyja Living, built with Next.js for hosting on Vercel.

## Putting it on Vercel

1. In Vercel, choose **Add New > Project** and import `rgsalvi/freyjaliving`. Keep the settings it suggests.
2. Add the environment variables below under **Settings > Environment Variables**, then redeploy.

| Variable | What it does |
| --- | --- |
| `RESEND_API_KEY` | Sends the enquiry forms by email. Create a key at [resend.com](https://resend.com). |
| `ENQUIRY_TO_EMAIL` | Optional. Sends enquiries somewhere other than the email address in `content/site.ts`. |
| `ENQUIRY_FROM_EMAIL` | The sender, such as `Freyja Living <hello@your-domain>`. The domain must be verified in Resend. Without this, Resend's test sender is used, which only delivers to the address that owns the Resend account. |

Every page works without these. The forms then tell visitors that their message was not sent, and offer WhatsApp and email instead.

### Domains

`www.freyjaliving.com` is the main address, set in `content/site.ts`. Vercel sends `freyjaliving.com` to it.

`freyjaliving.in`, `freyja.living` and `freyjaliving.vercel.app` redirect to the main address, once they are connected to the project under **Domains** in Vercel. The list is in `next.config.ts`.

Search engines can index the site only when it was deployed with a custom domain connected. If you connect the first one later, redeploy.

`public/google2aa16794cad9e72a.html` proves to Google Search Console that this is your site. Keep it, or the site loses its verification.

## Changing the content

| What | Where |
| --- | --- |
| Main domain, opening status, button labels, email, WhatsApp, Instagram, milestone gift | `content/site.ts` |
| Marigold (the apartment) and Enso Villa: opening dates, spaces, ways to stay, nightly prices before GST, maximum guests. Also the minimum stay | `content/homes.ts` |
| Cancellation refunds, check-in and check-out times, house rules, drugs policy | `content/policies.ts` |
| Questions and answers | `content/faqs.ts` |
| Photographs, descriptions, credits | `content/photos.ts`, with files in `public/photos` |
| Page copy | `app/<page>/page.tsx` |

## Before taking bookings

The site is in opening-soon mode. It collects interest and takes no payments. When the homes are ready:

- Replace the illustrative photographs on the two home pages with real ones.
- Confirm every service described on the site, and publish tested Wi-Fi and backup figures, and booking terms.
- Choose a booking engine that works with Razorpay, which will take the payments. Guests pay in full when they book. The engine must treat the bed, room, floor and whole home as overlapping stock: a booked bed blocks its room, its floor and the whole home, and so on upwards.
- Still to be decided or measured: service hours, car and driver prices, and step and doorway measurements.
- Then change `status` in `content/site.ts`, and update the pages and questions that say the homes are not open yet.

## Working on the code

```bash
npm install
npm run dev        # http://localhost:3000
npm test
npm run lint
npm run typecheck
npm run build
```

The logo files in `public/brand` are crops of the supplied artwork, unchanged. They have the ivory page colour (`#f4efe9`) behind them, so only place them on that colour.
