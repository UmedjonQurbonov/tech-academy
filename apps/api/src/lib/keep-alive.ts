/**
 * Tells the platform about work that goes on after the response. A server needs nothing for that,
 * a serverless function is frozen without it.
 */
export type KeepAlive = (work: Promise<unknown>) => void;
