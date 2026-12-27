/** The moment a server would take. */
export const wait = (ms = 350) => new Promise<void>((r) => setTimeout(r, ms));
