/** "Dec 4" from an ISO time, fixed to UTC so server and browser agree. */
export const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export const FROM = "Champion Dentists & Doctors Team";
