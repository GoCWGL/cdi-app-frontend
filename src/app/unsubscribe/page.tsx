import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { unsubscribe } from "@/features/marketing/api/unsubscribe";
import styles from "./page.module.scss";

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false },
};

// A link in every campaign email. Opening it asks first (mail scanners open
// links on their own), and the button records it.
async function confirm(formData: FormData) {
  "use server";
  const token = String(formData.get("token") ?? "");
  let ok = false;
  try {
    ok = await unsubscribe(token);
  } catch {
    redirect(`/unsubscribe?token=${encodeURIComponent(token)}&error=1`);
  }
  redirect(ok ? "/unsubscribe?done=1" : "/unsubscribe?invalid=1");
}

export default function UnsubscribePage({
  searchParams,
}: PageProps<"/unsubscribe">) {
  return (
    <main className={styles.page}>
      <Suspense fallback={null}>
        <Unsubscribe searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Unsubscribe({
  searchParams,
}: Pick<PageProps<"/unsubscribe">, "searchParams">) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";
  const state = params.done
    ? "done"
    : params.invalid || (!token && !params.done) || token === "test"
      ? "invalid"
      : "ask";

  return (
    <section className={styles.card}>
      {state === "done" && (
        <>
          <h1>You’re unsubscribed</h1>
          <p>
            You won’t get any more of these emails. Emails about your account,
            if you have one, still reach you.
          </p>
        </>
      )}
      {state === "invalid" && (
        <>
          <h1>This link doesn’t work</h1>
          <p>
            {token === "test"
              ? "Unsubscribe links in test emails don’t do anything."
              : "It may be incomplete. Try the link in the email again, or reply to the email and ask to be removed."}
          </p>
        </>
      )}
      {state === "ask" && (
        <>
          <h1>Unsubscribe?</h1>
          <p>You’ll stop getting our newsletters and announcements by email.</p>
          {params.error && (
            <p className={styles.error}>
              Something went wrong. Please try again.
            </p>
          )}
          <form action={confirm}>
            <input type="hidden" name="token" value={token} />
            <button type="submit">Unsubscribe</button>
          </form>
        </>
      )}
    </section>
  );
}
