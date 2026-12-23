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
| `NEXT_PUBLIC_SITE_URL` | Optional. Overrides the main address, which is otherwise the shortest domain connected in Vercel. |

Every page works without these. The forms then tell visitors that their message was not sent, and offer WhatsApp and email instead.

### Domains

`freyja.living` is the main address and `freyjaliving.com` redirects to it.

1. In the Vercel project, open **Domains** and add both. Vercel shows the DNS records to add where each domain was bought.
2. Select **Edit** on `freyjaliving.com` and set **Redirect to** to `freyja.living`.
3. Redeploy. The site then uses `freyja.living` in its links and lets search engines index it. Until then, it asks them not to.

## Changing the content

| What | Where |
| --- | --- |
| Opening status, button labels, email, WhatsApp, Instagram, milestone gift | `content/site.ts` |
| Homes, ways to stay, maximum guests, opening month, minimum stay | `content/homes.ts` |
| Questions and answers | `content/faqs.ts` |
| Photographs, descriptions, credits | `content/photos.ts`, with files in `public/photos` |
| Page copy | `app/<page>/page.tsx` |

## Before taking bookings

The site is in opening-soon mode. It collects interest and takes no payments. When the home is ready:

- Replace the illustrative photographs on the Siolim page with real ones.
- Confirm every service described on the site, and publish rates, tested Wi-Fi and backup figures, booking terms, cancellation terms and house rules.
- Choose a booking engine and payment provider. The engine must treat the bed, room and apartment as overlapping stock: a booked bed blocks its room and the apartment, and a booked room blocks the apartment.
- Then change `status` in `content/site.ts`, and update the pages and questions that say the home is not open yet.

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
