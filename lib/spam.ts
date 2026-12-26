const link = /https?:\/\/|\bwww\.|\[url|<a\s/i;

/** Nobody's name has a web address in it, but spam often does. */
export const hasLink = (value: string) => link.test(value);

/** Phrases from emails that sell services to websites. */
const pitches = [
  /\bseo (services?|agency|company|experts?|packages?|audit|proposal)\b/i,
  /\b(grow|boost|increase|improve|drive)( your| more)?( website| web| online| organic| google)* (traffic|rankings?|performance|visibility)\b/i,
  /\b(first|top|1st) page (of|on) google\b/i,
  /\brank (higher|on google)\b/i,
  /\byour (target )?keywords\b/i,
  /\bbacklinks?\b/i,
  /\b(redesign|optimi[sz]e) your (web)?site\b/i,
  /\b(online casino|crypto(currency)? investment)\b/i,
];

/**
 * Whether a message reads like spam. It's a guess, so these are marked for the
 * team and still delivered.
 */
export function looksLikeSpam(message = "") {
  return (
    /\[url|<a\s/i.test(message) ||
    (message.match(/https?:\/\//gi)?.length ?? 0) > 3 ||
    pitches.some((pitch) => pitch.test(message))
  );
}
