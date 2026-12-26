import { checkBotId } from "botid/server";

const patience = 5_000;

/**
 * Asks Vercel BotID whether a person's browser sent this form. If BotID doesn't
 * answer, the form goes through: spam is better than losing a real enquiry.
 */
export async function isAutomated() {
  let timer: NodeJS.Timeout | undefined;
  try {
    const { isBot } = await Promise.race([
      checkBotId(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("No answer in time.")),
          patience,
        );
      }),
    ]);
    return isBot;
  } catch (error) {
    console.error("Forms are not being checked for bots:", error);
    return false;
  } finally {
    clearTimeout(timer);
  }
}
