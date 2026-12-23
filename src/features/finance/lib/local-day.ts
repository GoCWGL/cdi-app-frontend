/** The admin's own calendar day, "2026-12-09". Browser only: the server's day can differ. */
export const localDay = () => {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
};
