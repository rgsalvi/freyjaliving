/**
 * The look of every booking email. Each email is described once, as a list of
 * parts, and turned into both a designed version and a plain-text one.
 *
 * Email apps ignore most modern CSS, so the layout uses tables and inline
 * styles. Gmail drops web fonts and falls back to Georgia and Arial.
 */
import { phoneText, site } from "@/content/site";
import type { InlineImage } from "./email";
import { callLink, whatsappChat } from "./phone";

const colour = {
  ivory: "#f4efe9",
  paper: "#fdfbf8",
  blush: "#f8dcd8",
  brick: "#a64c52",
  gold: "#e8b152",
  paleGold: "#f6e0b0",
  wine: "#4a1622",
  ink: "#3a1a20",
  inkSoft: "#6b474c",
  line: "#d9c5be",
};

const display = "Petrona,Georgia,'Times New Roman',serif";
const body =
  "'Hanken Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
/** The corner shape of the site's buttons. */
const sweep = "28px 28px 28px 6px";

/** The logo files have ivory baked in, so they only ever sit on ivory. */
const images = {
  lockup: { file: "lockup.png", type: "image/png" },
  wordmark: { file: "wordmark.png", type: "image/png" },
  palmRoad: { file: "palm-road.jpg", type: "image/jpeg" },
  post: { file: "post.jpg", type: "image/jpeg" },
  previewPost: { file: "post-preview.jpg", type: "image/jpeg" },
  // Each symbol sits in the middle of a wide, clear picture, so its name still
  // fits in the same space when an email app blocks pictures.
  whatsapp: { file: "whatsapp.png", type: "image/png" },
  call: { file: "call.png", type: "image/png" },
  email: { file: "email.png", type: "image/png" },
  instagram: { file: "instagram.png", type: "image/png" },
} satisfies Record<string, Omit<InlineImage, "id">>;

type When = { weekday: string; date: string; time: string };

type Link = { label: string; href: string };

type ContactLink = Link & { symbol: keyof typeof images };

export type Part =
  | { type: "text"; text: string }
  | { type: "heading"; text: string }
  /** The two dates, large, with everything else about the stay beneath. */
  | {
      type: "stay";
      place: string;
      arriving: When;
      leaving: When;
      rows: [string, string][];
    }
  | { type: "list"; items: { title: string; text: string }[] }
  | { type: "rows"; rows: [string, string][] }
  | { type: "quote"; title: string; text: string }
  | { type: "alert"; text: string }
  | { type: "button"; link: Link }
  /** Quick actions side by side. The plain-text version leaves them out. */
  | { type: "actions"; links: Link[] }
  /** The ready-made Instagram post, small, beside a way to share it. */
  | {
      type: "share";
      title: string;
      text: string;
      /** The menu she can pick from, if there is one. */
      gifts: { name: string; note: string }[];
      link: Link;
      isPreview: boolean;
    };

export type Design = {
  /** Shown after the subject in the inbox list. */
  preview: string;
  /** A strip across the top, for test bookings. */
  strip?: string;
  title: string;
  /** Emails to guests get the full logo and a signature. */
  audience: "guest" | "team";
  hasPhoto?: boolean;
  /** The booking she would be writing to us about. */
  reference?: string;
  parts: Part[];
};

export const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (character) => `&#${character.codePointAt(0)};`,
  );

/** Escaped, with the writer's own line breaks kept. */
const multiline = (text: string) =>
  escapeHtml(text).replace(/\r?\n/g, "<br>");

const table = (content: string, style = "", attributes = "") =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" ${attributes} style="border-collapse:separate;${style}">${content}</table>`;

/**
 * Gmail recolours backgrounds in dark mode but leaves gradients alone, which
 * keeps the colour behind the logo and the symbols the one they were made for.
 */
const steady = (background: string) =>
  `background-color:${background};background-image:linear-gradient(${background},${background});`;

const row = (content: string, style = "", attributes = "") =>
  `<tr><td ${attributes} style="${style}">${content}</td></tr>`;

const paragraph = (html: string, style = "") =>
  `<p style="margin:0 0 18px;font-family:${body};font-size:16px;line-height:1.6;color:${colour.ink};${style}">${html}</p>`;

const heading = (text: string) =>
  `<h2 style="margin:14px 0 14px;font-family:${display};font-size:23px;line-height:1.25;font-weight:500;color:${colour.wine};">${escapeHtml(text)}</h2>`;

const small = `font-family:${body};font-size:14px;line-height:1.5;color:${colour.inkSoft};`;

const detailRows = (rows: [string, string][], line: string) =>
  table(
    rows
      .map(
        ([name, value]) =>
          `<tr><td width="34%" valign="top" style="${small}padding:9px 12px 9px 0;border-top:1px solid ${line};">${escapeHtml(name)}</td><td valign="top" style="font-family:${body};font-size:15px;line-height:1.5;font-weight:600;color:${colour.ink};padding:9px 0;border-top:1px solid ${line};word-break:break-word;">${multiline(value)}</td></tr>`,
      )
      .join(""),
  );

const dateCell = (
  name: string,
  { weekday, date, time }: When,
  padding: string,
) =>
  `<td width="50%" valign="top" style="padding:${padding};"><div style="${small}">${name}</div><div style="font-family:${display};font-size:21px;line-height:1.25;font-weight:500;color:${colour.wine};padding:2px 0;">${escapeHtml(date)}</div><div style="${small}">${escapeHtml(`${weekday}, ${time}`)}</div></td>`;

const button = ({ href, label }: Link, margin: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;margin:${margin};"><tr><td bgcolor="${colour.brick}" style="background-color:${colour.brick};border-radius:${sweep};"><a href="${escapeHtml(href)}" style="display:inline-block;padding:15px 28px;font-family:${body};font-size:16px;line-height:1.3;font-weight:600;color:#ffffff;text-decoration:none;">${escapeHtml(label)}</a></td></tr></table>`;

function partHtml(part: Part): string {
  switch (part.type) {
    case "text":
      return paragraph(multiline(part.text));
    case "heading":
      return heading(part.text);
    case "stay":
      return table(
        row(
          `<div style="font-family:${display};font-size:25px;line-height:1.25;font-weight:500;color:${colour.wine};padding-bottom:18px;">${escapeHtml(part.place)}</div>` +
            table(
              `<tr>${dateCell("Arriving", part.arriving, "0 14px 20px 0")}${dateCell("Leaving", part.leaving, `0 0 20px 16px;border-left:1px solid #e3b5b0`)}</tr>`,
            ) +
            detailRows(part.rows, "#e9c2bd"),
          "padding:26px 26px 16px;",
          'class="card"',
        ),
        `margin:4px 0 26px;background-color:${colour.blush};border-radius:${sweep};`,
        `bgcolor="${colour.blush}"`,
      );
    case "list":
      return table(
        part.items
          .map(({ title, text }) =>
            row(
              paragraph(
                `<strong style="color:${colour.wine};">${escapeHtml(title)}</strong><br>${multiline(text)}`,
                "margin:0;",
              ),
              `padding:0 0 0 18px;border-left:3px solid ${colour.gold};`,
            ),
          )
          .join(row("&nbsp;", "font-size:0;line-height:14px;height:14px;")),
        "margin:0 0 26px;",
      );
    case "rows":
      return (
        detailRows(part.rows, colour.line) +
        `<div style="height:22px;line-height:22px;font-size:0;">&nbsp;</div>`
      );
    case "quote":
      return table(
        row(
          `<div style="${small}padding-bottom:4px;">${escapeHtml(part.title)}</div>` +
            paragraph(multiline(part.text), "margin:0;word-break:break-word;"),
          "padding:16px 20px;",
        ),
        `margin:0 0 24px;background-color:${colour.ivory};border-radius:${sweep};`,
        `bgcolor="${colour.ivory}"`,
      );
    case "alert":
      return table(
        row(
          paragraph(multiline(part.text), "margin:0;font-weight:600;"),
          `padding:14px 18px;border:2px solid ${colour.brick};border-radius:12px;`,
        ),
        "margin:0 0 22px;",
      );
    case "button":
      return button(part.link, "0 0 26px");
    case "share":
      return table(
        `<tr><td class="stack" width="150" valign="middle" align="center" style="padding:22px 0 22px 22px;"><img src="cid:${part.isPreview ? "previewPost" : "post"}" width="150" alt="A ready-made Instagram post that says “Next stop, Freyja.”" style="display:block;border:0;width:150px;height:auto;border-radius:12px;"></td><td class="stack" valign="middle" style="padding:22px 24px;">` +
          `<div style="font-family:${display};font-size:23px;line-height:1.25;font-weight:500;color:${colour.wine};padding-bottom:8px;">${escapeHtml(part.title)}</div>` +
          paragraph(multiline(part.text), "margin:0 0 16px;font-size:15px;") +
          button(part.link, "0") +
          "</td></tr>" +
          (part.gifts.length
            ? `<tr><td colspan="2" class="gifts" style="padding:0 24px 22px;">${table(
                part.gifts
                  .map(({ name, note }) =>
                    row(
                      `<div style="font-family:${display};font-size:19px;line-height:1.3;font-weight:500;color:${colour.wine};">${escapeHtml(name)}</div><div style="${small}">${escapeHtml(note)}</div>`,
                      `padding:11px 0;border-top:1px solid ${colour.line};`,
                    ),
                  )
                  .join(""),
              )}</td></tr>`
            : ""),
        `margin:6px 0 26px;background-color:${colour.ivory};border-radius:${sweep};`,
        `bgcolor="${colour.ivory}"`,
      );
    case "actions":
      return table(
        `<tr>${part.links
          .map(
            ({ label, href }, index) =>
              `${index ? '<td width="10" style="font-size:0;">&nbsp;</td>' : ""}<td align="center" width="${Math.floor(100 / part.links.length) - 2}%" style="border:1px solid ${colour.brick};border-radius:22px;"><a href="${escapeHtml(href)}" style="display:block;padding:12px 6px;font-family:${body};font-size:15px;line-height:1.3;font-weight:600;color:${colour.wine};text-decoration:none;">${escapeHtml(label)}</a></td>`,
          )
          .join("")}</tr>`,
        "margin:0 0 26px;",
      );
  }
}

const whenText = ({ weekday, date, time }: When) =>
  `${weekday}, ${date}, ${time}`;

const whatsappNumber = site.contact.whatsapp;

/** Ways to reach Freyja, ready to mention the booking. */
function contactLinks(reference?: string): ContactLink[] {
  const { email, instagram } = site.contact;
  const message = `Hello, this is about my booking ${reference}.`;
  const about = (name: string, text: string) =>
    reference ? `?${name}=${encodeURIComponent(text)}` : "";
  return [
    ...(whatsappNumber
      ? [
          {
            symbol: "whatsapp" as const,
            label: "WhatsApp",
            href: `https://wa.me/${whatsappNumber}${about("text", message)}`,
          },
          {
            symbol: "call" as const,
            label: "Call",
            href: `tel:+${whatsappNumber}`,
          },
        ]
      : []),
    ...(email
      ? [
          {
            symbol: "email" as const,
            label: "Email",
            href: `mailto:${email}${about("subject", `Booking ${reference}`)}`,
          },
        ]
      : []),
    ...(instagram
      ? [{ symbol: "instagram" as const, label: "Instagram", href: instagram }]
      : []),
  ];
}

/** Symbols for the dark footer, sharing the width equally. */
const footerButtons = (links: ContactLink[]) =>
  table(
    `<tr>${links
      .map(
        ({ symbol, label, href }, index) =>
          `${index ? '<td width="10" style="font-size:0;">&nbsp;</td>' : ""}<td align="center" width="${Math.floor(100 / links.length) - 2}%" bgcolor="${colour.blush}" style="${steady(colour.blush)}border-radius:${sweep};"><a href="${escapeHtml(href)}" title="${label}" style="display:block;padding:7px 0;font-family:${body};font-size:12px;line-height:14px;font-weight:600;color:${colour.wine};text-decoration:none;"><img src="cid:${symbol}" width="66" height="36" alt="${label}" style="display:block;border:0;width:66px;max-width:100%;height:36px;margin:0 auto;object-fit:contain;"></a></td>`,
      )
      .join("")}</tr>`,
    "margin:0 0 12px;",
  );

function guestFooter(reference?: string) {
  const quiet = `font-family:${body};font-size:14px;line-height:1.6;color:${colour.blush};`;
  return row(
    `<div style="font-family:${display};font-size:25px;line-height:1.25;font-weight:500;color:${colour.ivory};padding-bottom:6px;">We’re here if you need anything.</div>` +
      `<div style="${quiet}padding-bottom:20px;">Message, call or write, whichever suits you.</div>` +
      footerButtons(contactLinks(reference)) +
      `<div style="${quiet}padding-top:12px;">Freyja Living, Goa</div>`,
    `padding:32px 40px 32px;background-color:${colour.wine};text-align:center;`,
    `class="main" align="center" bgcolor="${colour.wine}"`,
  );
}

const rowsText = (rows: [string, string][]) =>
  rows.map(([name, value]) => `${name}: ${value}`).join("\n");

function partText(part: Part): string | null {
  switch (part.type) {
    case "text":
    case "heading":
    case "alert":
      return part.text;
    case "stay":
      return rowsText([
        ["Where", part.place],
        ["Arriving", whenText(part.arriving)],
        ["Leaving", whenText(part.leaving)],
        ...part.rows,
      ]);
    case "list":
      return part.items
        .map(({ title, text }) => `${title}: ${text}`)
        .join("\n\n");
    case "rows":
      return rowsText(part.rows);
    case "quote":
      return `${part.title}: ${part.text}`;
    case "button":
      return `${part.link.label}: ${part.link.href}`;
    case "share":
      return `${part.title}\n${part.text}\n${part.gifts.map(({ name, note }) => `- ${name}. ${note}\n`).join("")}${part.link.label}: ${part.link.href}`;
    case "actions":
      return null;
  }
}

/** Written out, for anyone reading without the buttons. */
const contactText = [
  phoneText && `WhatsApp or call: ${phoneText}`,
  site.contact.email && `Email: ${site.contact.email}`,
  site.contact.instagram && `Instagram: ${site.contact.instagram}`,
].filter(Boolean);

function toText({ strip, title, audience, parts }: Design) {
  return [
    strip,
    title,
    ...parts.map(partText),
    audience === "guest" &&
      ["Warmly,", "Freyja Living", ...contactText].join("\n"),
  ]
    .filter(Boolean)
    .join("\n\n");
}

function toHtml({
  preview,
  strip,
  title,
  audience,
  hasPhoto,
  reference,
  parts,
}: Design) {
  const isGuest = audience === "guest";
  const logo = isGuest
    ? { id: "lockup", width: 164, height: 165 }
    : { id: "wordmark", width: 122, height: 50 };
  const main = [
    strip &&
      row(
        escapeHtml(strip),
        `padding:11px 20px;background-color:${colour.paleGold};font-family:${body};font-size:14px;line-height:1.4;font-weight:600;color:${colour.ink};text-align:center;`,
        `bgcolor="${colour.paleGold}"`,
      ),
    row(
      `<img src="cid:${logo.id}" width="${logo.width}" height="${logo.height}" alt="Freyja Living" style="display:inline-block;border:0;width:${logo.width}px;height:${logo.height}px;font-family:${display};font-size:24px;color:${colour.brick};">`,
      `${steady(colour.ivory)}padding:${isGuest ? "30px 20px 26px" : "18px 20px"};`,
      `align="center" bgcolor="${colour.ivory}"`,
    ),
    hasPhoto &&
      row(
        `<img src="cid:palmRoad" width="552" alt="A woman standing in the sun on a palm-lined road in Goa" style="display:block;border:0;width:100%;max-width:552px;height:auto;border-radius:${sweep};">`,
        "padding:24px 24px 0;",
        'class="photo"',
      ),
    row(
      `<h1 style="margin:0 0 18px;font-family:${display};font-size:${isGuest ? 34 : 28}px;line-height:1.18;font-weight:500;color:${colour.wine};">${escapeHtml(title)}</h1>` +
        parts.map(partHtml).join("") +
        (isGuest
          ? paragraph("Warmly,", "margin:6px 0 2px;") +
            `<p style="margin:0;font-family:${display};font-size:23px;line-height:1.3;color:${colour.brick};">Freyja Living</p>`
          : ""),
      `padding:${isGuest ? 34 : 28}px 40px 38px;`,
      'class="main"',
    ),
    isGuest && guestFooter(reference),
  ]
    .filter(Boolean)
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${escapeHtml(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;600&amp;family=Petrona:wght@400;500&amp;display=swap" rel="stylesheet">
<!--[if mso]><style>td,p,h1,h2,div,a{font-family:Georgia,serif !important}</style><![endif]-->
<style>
@media (max-width:480px){
.outer{padding:0 !important}
.main{padding-left:22px !important;padding-right:22px !important}
.card{padding-left:20px !important;padding-right:20px !important}
.photo{padding:14px 14px 0 !important}
.stack{display:block !important;width:auto !important;padding:20px 20px 0 !important;text-align:center !important}
.stack:last-child{padding-bottom:22px !important}
.stack img{width:200px !important;margin:0 auto !important}
.stack table{margin:0 auto !important}
.gifts{padding:0 20px 16px !important}
}
</style>
</head>
<body style="margin:0;padding:0;background-color:${colour.ivory};">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preview)}${"&#847;&zwnj;&nbsp;".repeat(60)}</div>
${table(
  `<tr><td align="center" class="outer" style="padding:24px 12px;">${table(
    main,
    `max-width:600px;background-color:${colour.paper};border:1px solid ${colour.line};`,
    `bgcolor="${colour.paper}"`,
  )}</td></tr>`,
  `background-color:${colour.ivory};`,
  `bgcolor="${colour.ivory}"`,
)}
</body>
</html>`;
}

/** A guest's details, with buttons to call, message or write to her. */
export const waysToReach = ({
  email,
  phone,
}: {
  email?: string | null;
  phone?: string | null;
}): Part[] => [
  {
    type: "rows",
    rows: [
      ...(phone ? [["Phone", phone] satisfies [string, string]] : []),
      ...(email ? [["Email", email] satisfies [string, string]] : []),
    ],
  },
  {
    type: "actions",
    links: [
      ...(phone
        ? [
            { label: "Call", href: callLink(phone) },
            { label: "WhatsApp", href: whatsappChat(phone) },
          ]
        : []),
      ...(email
        ? [{ label: "Email", href: `mailto:${encodeURIComponent(email)}` }]
        : []),
    ],
  },
];

export function render(design: Design) {
  const html = toHtml(design);
  return {
    html,
    text: toText(design),
    images: Object.entries(images)
      .filter(([id]) => html.includes(`"cid:${id}"`))
      .map(([id, image]): InlineImage => ({ id, ...image })),
  };
}
