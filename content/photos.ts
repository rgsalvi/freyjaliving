/**
 * Every lifestyle photograph on the site. All are illustrative: none shows a
 * Freyja home or guest, and none may be used as if it did.
 */
export type Photo = {
  file: string;
  alt: string;
  creator: string;
  source: string;
  /** Which part of the picture to keep when it is cropped. */
  focus?: string;
};

const pexels = "https://www.pexels.com/photo";

export const photos = {
  callByTheWindow: {
    file: "call-by-the-window.jpg",
    alt: "A woman in a pink floral top laughing on a phone call, her laptop on her knees and green hills behind her",
    creator: "Hindustani Lens",
    source: `${pexels}/smiling-brunette-woman-sitting-and-talking-on-phone-18766134/`,
    focus: "50% 22%",
  },
  takingNotes: {
    file: "taking-notes.jpg",
    alt: "A woman writing in a notebook beside her laptop and a blue cup",
    creator: "George Milton",
    source: `${pexels}/pensive-woman-taking-notes-at-table-with-laptop-and-cup-of-coffee-7034439/`,
  },
  videoCall: {
    file: "video-call.jpg",
    alt: "A woman in a dark blazer talking on a video call at a wooden desk",
    creator: "Mizuno K",
    source: `${pexels}/businesswoman-using-laptop-for-communication-12911738/`,
  },
  morningMug: {
    file: "morning-mug.jpg",
    alt: "A hand holding a mug of tea on a soft blanket, with an open book nearby",
    creator: "Cup of Couple",
    source: `${pexels}/a-person-holding-a-white-ceramic-mug-on-the-bed-6634314/`,
  },
  coffeeTray: {
    file: "coffee-tray.jpg",
    alt: "A cup of black coffee on a wooden tray, striped with sunlight",
    creator: "Misa S.",
    source: `${pexels}/coffee-cup-on-tray-in-sunlight-11325318/`,
  },
  teaAndBook: {
    file: "tea-and-book.jpg",
    alt: "A woman sitting on a white bed with a yellow mug and an open book",
    creator: "Anna Pou",
    source: `${pexels}/happy-woman-sitting-in-bed-with-tea-8330302/`,
  },
  balconyReading: {
    file: "balcony-reading.jpg",
    alt: "A woman reading a book on a leafy balcony",
    creator: "Nam Phong Bùi",
    source: `${pexels}/woman-sitting-on-chair-beside-table-reading-a-book-2912515/`,
  },
  conversation: {
    file: "conversation.jpg",
    alt: "Two women talking over coffee",
    creator: "George Milton",
    source: `${pexels}/positive-diverse-women-chatting-and-enjoying-coffee-at-home-6953846/`,
  },
  palmRoad: {
    file: "palm-road.jpg",
    alt: "A woman walking down a sunlit, palm-lined road in Goa",
    creator: "Rishu Bhosale",
    source: `${pexels}/woman-walking-on-sunlit-palm-lined-street-in-goa-35646187/`,
  },
  siolimRiver: {
    file: "siolim-river.jpg",
    alt: "Blue boats on the river in Siolim, beside green banks and a tall palm",
    creator: "Elridge",
    source: `${pexels}/tranquil-river-scene-with-boats-in-siolim-goa-33064602/`,
    focus: "82% 50%",
  },
} satisfies Record<string, Photo>;

export type PhotoName = keyof typeof photos;
