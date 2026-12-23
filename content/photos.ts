export type Photo = {
  file: string;
  alt: string;
  /** Which part of the picture to keep when it is cropped. */
  focus?: string;
};

type StockPhoto = Photo & { creator: string; source: string };

const pexels = "https://www.pexels.com/photo";

/** Photographs of the homes themselves. */
const homePhotos = {
  marigoldLivingRoom: {
    file: "marigold-lounge.jpg",
    alt: "The living room at Marigold, with a blue sofa and armchairs around a long wooden table set with flowers and tarts, and the kitchen through an arch",
    focus: "96% 50%",
  },
  marigoldBalcony: {
    file: "marigold-balcony-flowers.jpg",
    alt: "The enclosed balcony at Marigold, with two chairs, a vase of sunflowers and trees outside the windows",
  },
  marigoldLivingRoomBalcony: {
    file: "marigold-lounge-balcony.jpg",
    alt: "The living room at Marigold, with a television and glass doors that open to the balcony",
  },
  marigoldKitchen: {
    file: "marigold-kitchen-tiles.jpg",
    alt: "The kitchen at Marigold, with colourful patterned tiles above a long counter, a hob and a kettle",
  },
  marigoldDining: {
    file: "marigold-dining-table.jpg",
    alt: "A white dining table with four grey chairs and a vase of sunflowers at Marigold",
  },
  ensoOutside: {
    file: "enso-outside.jpg",
    alt: "Enso Villa from the gate, a white house with blue columns, two verandas and tall palms around it",
    focus: "30% 50%",
  },
  ensoVeranda: {
    file: "enso-veranda.jpg",
    alt: "The veranda at Enso Villa, with blue walls and doors, patterned floor tiles and tall trees beyond the railing",
    focus: "50% 72%",
  },
  ensoDoor: {
    file: "enso-door.jpg",
    alt: "Blue double doors under a white arch at Enso Villa, behind a white railing",
  },
  ensoLivingRoom: {
    file: "enso-living-room.jpg",
    alt: "A bright living room at Enso Villa with a blue sofa and two armchairs, and a dining table and kitchen behind them",
  },
  ensoBalconyRoom: {
    file: "enso-balcony-room.jpg",
    alt: "A white room at Enso Villa with blue doors open to a balcony, a tall white cupboard and a kitchen beyond",
  },
} satisfies Record<string, Photo>;

/** The women of Freyja at work. */
const teamPhotos = {
  pranjalAndQueen: {
    file: "pranjal-and-queen.jpg",
    alt: "Pranjal at her laptop and Queen writing in a notebook, side by side at a white table with pink flowers",
    focus: "55% 50%",
  },
} satisfies Record<string, Photo>;

/**
 * Illustrative photographs. None shows a Freyja home or guest, and none may be
 * used as if it did.
 */
export const stockPhotos = {
  callByTheWindow: {
    file: "call-by-the-window.jpg",
    alt: "A woman in a pink floral top laughing on a phone call, her laptop on her knees and green hills behind her",
    creator: "Hindustani Lens",
    source: `${pexels}/smiling-brunette-woman-sitting-and-talking-on-phone-18766134/`,
    focus: "50% 22%",
  },
  writingAtDesk: {
    file: "writing-at-desk.jpg",
    alt: "A woman writing in a notebook at a bright desk, with her laptop open beside her",
    creator: "Mikhail Nilov",
    source: `${pexels}/a-woman-writing-in-the-notebook-while-in-front-of-the-laptop-9159641/`,
  },
  callAtWork: {
    file: "call-at-work.jpg",
    alt: "A woman talking into her phone as she types on a laptop beside a leafy window",
    creator: "Yan Krukau",
    source: `${pexels}/woman-using-laptop-while-holding-cellphone-8837758/`,
    focus: "50% 55%",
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
  readingOutdoors: {
    file: "reading-outdoors.jpg",
    alt: "A woman in a cream outfit and silver earrings looking up from her book in a garden",
    creator: "Portraits By PB",
    source: `${pexels}/young-woman-reading-in-outdoor-setting-38150375/`,
    focus: "50% 35%",
  },
  leafyTerrace: {
    file: "leafy-terrace.jpg",
    alt: "A woman in a red dress sitting on a terrace, seen through green leaves",
    creator: "Uday Veeru",
    source: `${pexels}/contemplative-woman-on-balcony-surrounded-by-greenery-39212191/`,
    focus: "50% 58%",
  },
  friendsLaughing: {
    file: "friends-laughing.jpg",
    alt: "Two women sitting close together outdoors, laughing",
    creator: "Ashok Ayer",
    source: `${pexels}/smiling-friends-enjoying-outdoor-leisure-33772005/`,
    focus: "49% 50%",
  },
  palmRoad: {
    file: "palm-road.jpg",
    alt: "A woman walking down a sunlit, palm-lined road in Goa",
    creator: "Rishu Bhosale",
    source: `${pexels}/woman-walking-on-sunlit-palm-lined-street-in-goa-35646187/`,
    focus: "50% 64%",
  },
  panajiStreet: {
    file: "panaji-street.jpg",
    alt: "A woman in an orange dress twirling down a street of painted houses in Panaji, Goa",
    creator: "Samar Mourya",
    source: `${pexels}/a-woman-in-orange-dress-running-on-street-11438873/`,
    focus: "60% 50%",
  },
  calanguteDrive: {
    file: "calangute-drive.jpg",
    alt: "A red car driving down a road lined with tall palms in Calangute, Goa",
    creator: "Bhagath J Prakash",
    source: `${pexels}/palm-trees-under-blue-sky-14184291/`,
  },
  usgaoRoad: {
    file: "usgao-road.jpg",
    alt: "A road curving through green forest in Usgao, Goa",
    creator: "Elridge",
    source: `${pexels}/scenic-forest-road-in-usgao-ganjem-india-38469930/`,
    focus: "58% 100%",
  },
  vagatorBeach: {
    file: "vagator-beach.jpg",
    alt: "The bay and green headland at Vagator Beach, Goa",
    creator: "Rohit Sharma",
    source: `${pexels}/beach-and-hill-on-sea-coast-20717139/`,
    focus: "50% 70%",
  },
  mandremCoast: {
    file: "mandrem-coast.jpg",
    alt: "Green slopes above the water at Mandrem, Goa",
    creator: "Mohit Hambiria",
    source: `${pexels}/goa-28368719/`,
    focus: "50% 60%",
  },
  womanOnBridge: {
    file: "woman-on-bridge.jpg",
    alt: "A woman leaning on a wooden bridge over a river in Goa, looking up at the sky",
    creator: "Mohit Hambiria",
    source: `${pexels}/goa-portrait-28159512/`,
    focus: "52% 60%",
  },
  friendsInField: {
    file: "friends-in-field.jpg",
    alt: "Two women laughing together in a field of yellow flowers",
    creator: "Rupjyoti Kalita",
    source: `${pexels}/giggles-23876265/`,
    focus: "12% 50%",
  },
  glassOfChai: {
    file: "glass-of-chai.jpg",
    alt: "A glass of milky chai on a dark wooden table in the sun",
    creator: "vishranthanadka7",
    source: `${pexels}/authentic-indian-masala-chai-glass-close-up-37186989/`,
    focus: "50% 60%",
  },
  workingAtTable: {
    file: "working-at-table.jpg",
    alt: "A woman in a white shirt working on her laptop, with a magazine open beside her",
    creator: "Yan Krukau",
    source: `${pexels}/a-woman-using-laptop-at-the-office-8837767/`,
    focus: "48% 50%",
  },
  siolimRiver: {
    file: "siolim-river.jpg",
    alt: "Blue boats on the river in Siolim, beside green banks and a tall palm",
    creator: "Elridge",
    source: `${pexels}/tranquil-river-scene-with-boats-in-siolim-goa-33064602/`,
    focus: "82% 50%",
  },
} satisfies Record<string, StockPhoto>;

export const photos = { ...homePhotos, ...teamPhotos, ...stockPhotos };

export type PhotoName = keyof typeof photos;
