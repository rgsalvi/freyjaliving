import { minimumNights } from "./homes";
import { pilots } from "./pilots";

export const checkIn = "2pm";
export const checkOut = "11am";

/** Refunds, by how long before the stay begins the guest cancels. */
export const cancellationTerms = [
  { when: "Up to 1 month before", refund: "full refund" },
  { when: "Up to 2 weeks before", refund: "50% refund" },
  { when: "Within 2 weeks of your stay", refund: "no refund" },
];

export const drugsPolicy = {
  title: "Drugs: zero tolerance",
  text: "The possession, use or supply of narcotic drugs or psychotropic substances is illegal in India and strictly prohibited in our homes, for guests and visitors alike. If we find evidence of it, we will end the stay immediately, with no refund of any remaining balance, and report it to the police. Medicines prescribed to you by a doctor are fine. Please keep the prescription with you.",
};

const freeRide = "we’ll take you there for free";

/** Whether guests can have friends over, which depends on what they booked. */
export const visitors = {
  sharing: `When you’re sharing a home, we keep it just for the women staying in it, so everyone can relax, work and leave their door open. Goa has plenty of lovely places to meet your friends${pilots.show ? `, and ${freeRide}` : ""}.`,
  wholeHome:
    "If you’ve booked a whole home, or a whole floor of Enso Villa, your women friends are welcome between 8am and 10pm, up to two at a time for each guest. They don’t stay overnight.",
};

export type HouseRule = {
  title: string;
  text: string;
  /** Turns these words of the text into a link. */
  link?: { href: string; words: string };
};

/** Wording approved by the owner. */
export const houseRules: HouseRule[] = [
  {
    title: "Having people over",
    text: `${visitors.sharing} ${visitors.wholeHome}`,
    link: pilots.show
      ? { href: "/the-freyja-way#pilots", words: freeRide }
      : undefined,
  },
  {
    title: "Evenings in",
    text: "Enjoy a drink and good company. We just ask for no parties or events, including when you’ve booked the whole home.",
  },
  {
    title: "Quiet hours",
    text: "Please keep things soft between 10pm and 8am, so that everyone sleeps well.",
  },
  {
    title: "Work calls",
    text: "Take calls wherever you’re comfortable. If you can, choose a work area or a balcony, wear headphones, and step out of a shared bedroom when someone is resting. Your housemates will appreciate it.",
  },
  {
    title: "Respect for each other",
    text: "Everyone here should feel safe. Harassment, threats, discrimination or theft may end a stay immediately, without a refund.",
  },
  {
    title: "Privacy",
    text: "Please ask before you photograph, film or post about other guests, their belongings or our team.",
  },
  {
    title: "Smoking",
    text: "You’re welcome to smoke or vape on the balconies. Please don’t smoke indoors. If we find signs of it inside, there is a charge of Rs\u00a010,000.",
  },
  {
    title: "Pets",
    text: "We love them, but we can’t host them. It’s hard to keep the furniture and rooms fresh for the next guest.",
  },
  {
    title: "Keeping the home secure",
    text: "Lock up when you leave, and please don’t share keys or door codes with anyone. Visitors don’t stay overnight.",
  },
  {
    title: "Damage and lost keys",
    text: "Accidents happen, so just tell us. We may ask you to cover the repair or replacement cost of anything lost or damaged beyond normal wear.",
  },
  {
    title: "E-bikes",
    text: "Always wear a helmet, follow traffic rules, never ride after drinking, and lock the bike when you park it.",
  },
  {
    title: "Your valuables",
    text: "Please look after your laptop, jewellery and other valuables, as we can’t take responsibility for lost items.",
  },
  {
    title: "When you arrive",
    text: `Check-in is from ${checkIn} and check-out is by ${checkOut}. Please bring a government photo ID, or your passport and visa if you’re visiting from abroad. We share guest details with the authorities where the law requires it, including Form C for foreign guests.`,
  },
  {
    title: "Changing your dates",
    text: "You can change your dates once, free of charge, up to 1 month before your stay. It depends on availability, and you’d pay any difference in price. After that, our cancellation terms apply.",
  },
  {
    title: "Staying longer",
    text: `Once you’ve booked your first ${minimumNights} nights, you can add as many more as you like, subject to availability and the price at the time. Tell us as early as you can.`,
  },
];
