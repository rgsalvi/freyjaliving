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

## Online booking

Guests choose dates and a space on `/book`, pay in full through Razorpay, and get a confirmation page and email. The team sees and manages bookings on `/manage`. On the live site, booking is off until `NEXT_PUBLIC_BOOKING` is `on`, and `/book` shows the enquiry form until then.

### Trying it without payments

Every preview deployment shows booking. Until it has Razorpay keys, a marked practice step stands in for the payment, so you can go through the whole flow and `/manage`. It needs `DATABASE_URL`, and `RESEND_API_KEY` for the emails, set for Preview.

Booking emails are written in `lib/booking-emails.ts` and drawn by `lib/email-design.ts`. Their pictures are in `email-images/` and travel inside each email.

The live site can't use the practice step. Practice bookings are stored apart from real ones.

### Setting it up

Do this first with Razorpay's test keys and only for Vercel's **Preview** environment, so the live site doesn't change.

1. In Vercel, open **Storage**, create a **Neon** Postgres database in **Singapore** and connect it to this project. That sets `DATABASE_URL`. The site's server code runs in Singapore too (`vercel.json`), so keep the two together. The tables are created the first time they are needed.
2. In Razorpay, switch to **Test mode**, create API keys, and add them in Vercel as `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
3. In Resend, verify `freyjaliving.com` and set `ENQUIRY_FROM_EMAIL` to an address on it. Without this, guests don't get their confirmation emails.
4. Make sure `RESEND_API_KEY` is set for Preview too, and redeploy the preview.
5. Make test bookings on the preview address, and cancel one from `/manage`.

To go live, add the live keys for **Production**, then in Razorpay's live mode add a webhook:

- Address: `https://www.freyjaliving.com/api/razorpay`
- Events: `payment.authorized`, `payment.captured`, `order.paid` and `refund.failed`
- Secret: any long random text, also added in Vercel as `RAZORPAY_WEBHOOK_SECRET`

The webhook confirms a booking when a guest pays but closes the page too soon. Then set `NEXT_PUBLIC_BOOKING` to `on` for Production and redeploy.

Bookings made with test keys are stored apart from real ones and never take a real space.

### How it works

- Every booking takes particular beds. A room, floor or home is the beds inside it, so everything stays consistent, and the database refuses to give one bed to two bookings on the same night.
- A space is held for 20 minutes while a guest pays. If a payment arrives later than that, the guest gets the space if it's still free, and an automatic full refund if it isn't.
- `/manage` has no password. It emails a sign-in link to Freyja's own inbox, so keep two-step verification on for that inbox.
- On `/manage` you can cancel with a refund, change dates, add a booking made by phone, and close a space. Changing dates doesn't charge or refund a difference in price.
- Stays can start up to 180 days ahead, because Razorpay can't refund a payment that is more than six months old.

## Changing the content

| What | Where |
| --- | --- |
| Main domain, opening status, button labels, email, WhatsApp, Instagram, milestone gift | `content/site.ts` |
| Marigold (the apartment) and Enso Villa: opening dates, spaces, ways to stay, nightly prices before GST, maximum guests. Also the minimum stay | `content/homes.ts` |
| GST rates, legal name and GST number on receipts, how far ahead guests can book, how long a space is held, which beds make up each space | `content/booking.ts` |
| Cancellation refunds, check-in and check-out times, house rules, drugs policy | `content/policies.ts` |
| Questions and answers | `content/faqs.ts` |
| Photographs, descriptions, credits | `content/photos.ts`, with files in `public/photos` |
| Page copy | `app/<page>/page.tsx` |

## Before taking bookings

The site is in opening-soon mode. It collects interest and takes no payments. When the homes are ready:

- Replace the illustrative photographs on the two home pages with real ones.
- Confirm every service described on the site, and publish tested Wi-Fi and backup figures, and booking terms.
- Confirm the GST rates in `content/booking.ts` with your accountant, and add the GST number.
- Set up and test online booking, as described above.
- Still to be decided or measured: service hours, car and driver prices, and step and doorway measurements.
- When a home opens, change its `status` in `content/homes.ts`.

## Working on the code

```bash
npm install
npm run dev        # http://localhost:3000
npm test
npm run lint
npm run typecheck
npm run build
```

The booking tests need an empty Postgres database, and are skipped without one:

```bash
TEST_DATABASE_URL=postgres://localhost/freyja_test npm test
```

The logo files in `public/brand` are crops of the supplied artwork, unchanged. They have the ivory page colour (`#f4efe9`) behind them, so only place them on that colour.
