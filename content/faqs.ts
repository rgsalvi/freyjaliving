import {
  ensoVilla,
  firstFloorOpening,
  marigold,
  minimumNights,
  rateText,
  stayOption,
} from "./homes";
import { pilots } from "./pilots";
import { site } from "./site";
import {
  cancellationTerms,
  checkIn,
  checkOut,
  drugsPolicy,
  visitors,
} from "./policies";

/** Give a question an `id` when a link elsewhere on the site points to it. */
export type Faq = { id?: string; question: string; answer: string[] };
export type FaqGroup = { id: string; title: string; faqs: Faq[] };

export const faqGroups: FaqGroup[] = [
  {
    id: "who-can-stay",
    title: "Is Freyja right for me?",
    faqs: [
      {
        id: "who-freyja-is-for",
        question: "Who is Freyja for?",
        answer: [
          "Independent working women who want to live and work somewhere different for a while. You might be employed, self-employed, running a business or doing creative work.",
          "Every stay is women-only. That includes private rooms and bookings of a whole home.",
        ],
      },
      {
        question: "Can I come on my own?",
        answer: [
          "Yes. In either home, you can reserve one twin bed in a shared bedroom, take a whole bedroom, or have the whole place to yourself. At Enso Villa, you can also take one floor.",
        ],
      },
      {
        question: "Do I have to join in with things?",
        answer: [
          "No. There is a living room when you feel like company and no schedule to keep up with. Your time is your own.",
        ],
      },
    ],
  },
  {
    id: "the-space",
    title: "What will I share?",
    faqs: [
      {
        question: "Will I share a living room and kitchen?",
        answer: [
          "Yes, unless you book a whole home or a whole floor. In Marigold, everyone in the apartment shares one living room and one kitchen.",
          "In Enso Villa, each floor has its own, so you only share them with the women on your floor. The first floor has its own entrance too.",
        ],
      },
      {
        question: "What is the difference between your two homes?",
        answer: [
          `Both have shared bedrooms and the same services. Marigold is an apartment in ${marigold.location}, with two bedrooms for up to four women, and opens ${marigold.opening.when}. Enso Villa is in ${ensoVilla.location} and has two independent floors, each with its own living room and kitchen. The ground floor opens ${ensoVilla.opening.when} with two bedrooms, and the first floor ${firstFloorOpening.when} with three more, which makes room for ten women in all.`,
        ],
      },
      {
        question: "What are the bathrooms like?",
        answer: [
          "Marigold has two bathrooms. One is attached to the master bedroom, and the other is just across from the standard bedroom’s door, kept for the women staying there. If that matters to you, tell us when you get in touch.",
          "The ground floor of Enso Villa has one large bathroom, shared by up to four women and not attached to a bedroom. It has two WCs and two rain showers, each separately enclosed with a lock, and four vanities, so every guest has a mirror and a basin of her own.",
          "The first floor also has one large bathroom, shared by up to six women. It has two WCs, two showers and four vanity stations, so the vanities are shared when the floor is full.",
        ],
      },
      {
        question:
          "What is the difference between a bed, a room and a whole home?",
        answer: [
          "A bed is your own twin bed in a bedroom shared with one other woman. A room is the entire bedroom, with nobody else sleeping in it. A whole home is every room in Marigold or Enso Villa, for you or your group of women.",
          `At Enso Villa you can also book one floor, with its own living room, kitchen and bathroom. The ground floor sleeps four, from ${ensoVilla.opening.date}. The first floor sleeps six, from ${firstFloorOpening.date}. The entire villa sleeps ten, also from ${firstFloorOpening.date}.`,
        ],
      },
    ],
  },
  {
    id: "working",
    title: "Can I work properly from here?",
    faqs: [
      {
        question: "What is the internet and work setup?",
        answer: [
          "Both homes have dedicated work areas, with charging docks and good lamps. At Marigold, the master bedroom has a long work table by the balcony, and guests in the standard bedroom have dedicated access to two work desks in the living area. At Enso Villa, there is a desk for each of you. The Wi-Fi is fast, with a second connection ready if the first one drops.",
          "Backup power covers the whole property except the air conditioning and refrigerators. In a power cut, the Wi-Fi and every socket keep working, so your laptop does too.",
        ],
      },
      {
        question: "Can I work late or take calls?",
        answer: [
          "Freyja is built for women with real working days, and calls are part of that. Take them wherever you are comfortable. If you can, choose a work area or a balcony, wear headphones, and step out of a shared bedroom when someone is resting.",
          "Quiet hours are between 10pm and 8am.",
          "If you keep unusual hours, tell us when you get in touch and we will answer for your situation.",
        ],
      },
    ],
  },
  {
    id: "inclusions",
    title: "What is taken care of?",
    faqs: [
      {
        question: "What is included?",
        answer: [
          "Breakfast made by our chef every morning, daily housekeeping, weekly washing, 300-thread-count linen, a serviced kitchen, IT support, a doctor and nurse on call, and the use of our e-bikes. Washing means laundry. It does not include dry cleaning.",
          "IT support is there for a moody laptop or a stubborn phone, Monday to Saturday, 10am to 6pm. We help on a call or nearby, because home stays women-only.",
        ],
      },
      {
        question: "How do you support a guest who travels alone?",
        answer: [
          "Every guest is a woman, and so is the team working in our homes. There is a concierge during the day, an SOS contact you can reach all night, every night, video doorbells, and drivers who have been verified by the police if you want a car for an evening.",
          "You will get the contact details privately when you check in.",
        ],
      },
      {
        question: "What if I fall ill during my stay?",
        answer: [
          "In an emergency, call 108 for an ambulance first. Then tell us.",
          "Under the weather? We’re on call with a doctor, nurse and hot soup. On us. Always.",
          "The doctor, the nurse and the soup are on us. We’ll even get you to a hospital if needed.",
        ],
      },
      {
        question: "Is there parking?",
        answer: [
          "Yes. Marigold and Enso Villa both have ample parking for bikes and a car.",
        ],
      },
      {
        id: "getting-around",
        question: "How can I get around?",
        answer: [
          ...(pilots.show
            ? [
                `From ${pilots.starts}, our women bike pilots will take you around between 7am and 7pm. The rides will be free, and only for Freyja guests. We are starting with two bikes, so tell us when you would like to go and we will do our best to fit you in. Always wear a helmet.`,
              ]
            : []),
          "Dinner ran late? One of our trusted taxi drivers will drive you home. Call us when you need one. Advance notice would be great to make your ride smoother.",
          "Our taxi drivers are men who have been driving our own team around Goa for years, and the police have verified them. You will know the fare before you get in, and you pay the driver directly when you are dropped off, by UPI or in cash.",
          "We keep low-speed e-bikes and helmets for local roads, and they are free for you to use. For a day further away, we can help you hire a car and driver. That costs extra too. All the fares are on our Living with us page. Tolls and any paid parking are extra.",
          "On an e-bike, always wear a helmet, follow traffic rules, never ride after drinking, and lock the bike when you park it.",
        ],
      },
    ],
  },
  {
    id: "booking",
    title: "How do dates and booking work?",
    faqs: [
      {
        id: "how-long",
        question: "How long can I stay?",
        answer: [
          `The minimum stay is ${minimumNights} nights. Beyond that it is up to you, for a few weeks or longer.`,
          "Once you have booked, you can add more nights, subject to availability and the price at the time. Tell us as early as you can.",
        ],
      },
      {
        question: "Can I book now?",
        answer: [
          site.status === "booking"
            ? `Yes. Choose your dates to see what’s free, then pay in full to book. Marigold opens ${marigold.opening.when} and Enso Villa ${ensoVilla.opening.when}.`
            : `Marigold opens ${marigold.opening.when} and Enso Villa ${ensoVilla.opening.when}. You can register your interest with the dates and space you have in mind. It is an enquiry, not a booking, so it costs nothing and commits you to nothing.`,
        ],
      },
      {
        question: "What does a stay cost?",
        answer: [
          `At Marigold, a bed is ${rateText(stayOption(marigold, "bed")!)}. A bedroom is ${rateText(stayOption(marigold, "room")!)}. The whole apartment is ${rateText(stayOption(marigold, "whole")!)}.`,
          `At Enso Villa, a bed is ${rateText(stayOption(ensoVilla, "bed")!)}. A bedroom is ${rateText(stayOption(ensoVilla, "room")!)}. The ground floor is ${rateText(stayOption(ensoVilla, "ground-floor")!)}, the first floor is ${rateText(stayOption(ensoVilla, "first-floor")!)}, and the entire villa is ${rateText(stayOption(ensoVilla, "whole")!)}.`,
          "GST is extra. Breakfast, daily housekeeping, weekly washing and the e-bikes are included.",
        ],
      },
      {
        question: "When would I pay?",
        answer: [
          `You pay the full amount when you book. ${site.status === "booking" ? "Razorpay takes the payment, and we never see your card details." : "Registering your interest is free."}`,
        ],
      },
      {
        question: "What if I need to cancel?",
        answer: [
          "It depends on how long there is until your stay begins.",
          ...cancellationTerms.map(({ when, refund }) => `${when}: ${refund}.`),
        ],
      },
      {
        question: "When can I check in and check out?",
        answer: [
          `Check-in is from ${checkIn} and check-out is by ${checkOut}.`,
        ],
      },
      {
        question: "Can I change my dates?",
        answer: [
          "Yes, once, free of charge, up to 1 month before your stay. It depends on availability, and you would pay any difference in price. After that, our cancellation terms apply.",
        ],
      },
      {
        question: "What ID do I need?",
        answer: [
          "A government photo ID, or your passport and visa if you are visiting from abroad. We share guest details with the authorities where the law requires it, including Form C for foreign guests.",
        ],
      },
    ],
  },
  {
    id: "house-rules",
    title: "What are the house rules?",
    faqs: [
      {
        question: "Can I have friends over?",
        answer: [
          pilots.show
            ? `${visitors.sharing} Our bike rides run from 7am to 7pm. After that, one of our trusted taxi drivers can drive you home.`
            : visitors.sharing,
          visitors.wholeHome,
          "Enjoy a drink and good company. We just ask for no parties or events, including when you have booked the whole home.",
        ],
      },
      {
        question: "Can I smoke, or bring a pet?",
        answer: [
          "You are welcome to smoke or vape on the balconies, but not indoors. If we find signs of it inside, there is a charge of Rs\u00a010,000.",
          "We love pets, but we cannot host them.",
        ],
      },
      {
        question: "What is your policy on drugs?",
        answer: [drugsPolicy.text],
      },
    ],
  },
];
