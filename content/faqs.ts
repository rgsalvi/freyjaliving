import { minimumNights, opening } from "./homes";

export type Faq = { question: string; answer: string[] };
export type FaqGroup = { id: string; title: string; faqs: Faq[] };

export const faqGroups: FaqGroup[] = [
  {
    id: "who-can-stay",
    title: "Is Freyja right for me?",
    faqs: [
      {
        question: "Who is Freyja for?",
        answer: [
          "Independent working women who want to live and work somewhere different for a while. You might be employed, self-employed, running a business or doing creative work.",
          "Every stay is women-only. That includes private rooms and bookings of the whole apartment.",
        ],
      },
      {
        question: "Can I come on my own?",
        answer: [
          "Yes. You can reserve a single twin bed in a room shared with one other woman, or take a whole bedroom or the whole apartment to yourself.",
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
        question: "Do I have an ensuite?",
        answer: [
          "Not in the Siolim apartment. Both bedrooms share one bathroom area equally. It is planned with two separate WCs and two separate showers, each enclosed and lockable.",
          "It also has four individual vanity stations. When the apartment is full, that is still a mirror and a basin for each woman.",
        ],
      },
      {
        question: "What is the difference between a bed, a room and an apartment?",
        answer: [
          "A bed is your own twin bed in a bedroom shared with one other woman. A room is the entire bedroom, with nobody else sleeping in it. An apartment is every room in the apartment, for you or a group of up to four women.",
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
          "There is a desk for every guest, and fast Wi-Fi with a second connection ready if the first one drops.",
          "Backup power covers the whole property except the air conditioning and refrigerators. In a power cut, the Wi-Fi and every socket keep working, so your laptop does too.",
          "We will publish tested Wi-Fi speeds here before we open.",
        ],
      },
      {
        question: "Can I work late or take calls?",
        answer: [
          "Freyja is built for women with real working days, and calls are part of that. We are still settling quiet hours and the best places to take a call, and will publish both before bookings open.",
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
          "Breakfast made by our chef every morning, daily housekeeping, weekly washing, 300-thread-count linen, a serviced kitchen and the use of our e-bikes. Washing means laundry. It does not include dry cleaning.",
          "We will publish service hours, and anything that costs extra, before bookings open.",
        ],
      },
      {
        question: "How do you support a guest who travels alone?",
        answer: [
          "Every guest is a woman, and so is the team working in the home. There is a concierge during the day, an SOS contact you can reach all night, every night, video doorbells, and drivers who have been verified by the police if you want a car for an evening.",
          "You will get the contact details privately when you check in.",
        ],
      },
      {
        question: "How can I get around?",
        answer: [
          "We keep low-speed e-bikes and helmets for local roads, and they are free for you to use. When you would rather not ride, we can help you hire a car and driver. We will publish those prices, and the rules for riding, before we open.",
        ],
      },
    ],
  },
  {
    id: "booking",
    title: "How do dates and booking work?",
    faqs: [
      {
        question: "How long can I stay?",
        answer: [
          `The minimum stay is ${minimumNights} nights. Beyond that it is up to you, for a few weeks or longer. There will be weekly and monthly rates.`,
        ],
      },
      {
        question: "Can I book now?",
        answer: [
          `Not yet. The Siolim home opens in ${opening.month}. Until bookings start, you can register your interest with the dates and space you have in mind. It costs nothing and commits you to nothing.`,
        ],
      },
      {
        question: "What about check-in, ID, changes and refunds?",
        answer: [
          "We are finalising these policies. You will be able to read all of them before you are asked to pay for anything.",
        ],
      },
    ],
  },
];
