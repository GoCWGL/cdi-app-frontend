import { cacheLife } from "next/cache";

/**
 * The current date for server rendering, refreshed at most hourly.
 *
 * With Cache Components, reading the clock (`new Date()`) during a server
 * render forces the page to render on every request, which shows a loading
 * placeholder on every navigation. Reading it through this cached function
 * lets pages that only need "today" or "this month" be prerendered and
 * prefetched. Client Components and server actions can use `new Date()`.
 */
export async function today(): Promise<Date> {
  "use cache";
  cacheLife("hours");
  return new Date();
}
