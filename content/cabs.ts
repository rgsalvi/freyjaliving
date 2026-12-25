/** What our trusted taxi drivers charge this season, in rupees. */
export const cabs = {
  cars: [
    { name: "Small car", example: "like a Baleno" },
    { name: "Bigger car", example: "like an Ertiga" },
  ],
  /** Fares are in the same order as the cars. */
  trips: [
    { name: "Mopa airport", detail: "One way", fares: [800, 1200] },
    { name: "Dabolim airport", detail: "One way", fares: [1500, 1800] },
    { name: "Full day", detail: "8 hours or 80 km", fares: [2200, 2500] },
  ],
  extraHour: 200,
  extraKm: 25,
};

/** From 8pm to 6am, everything costs 25% more. */
export const nightFare = (fare: number) => fare * 1.25;
