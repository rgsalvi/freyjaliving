export const checkIn = "2pm";
export const checkOut = "11am";

/** Refunds, by how long before the stay begins the guest cancels. */
export const cancellationTerms = [
  { when: "Up to 1 month before", refund: "full refund" },
  { when: "Up to 2 weeks before", refund: "50% refund" },
  { when: "Within 2 weeks of your stay", refund: "no refund" },
];
