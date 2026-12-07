import { getPublicForm } from "../api/public-form";
import { TRAP_FIELD } from "../lib/embed-code";
import styles from "./HostedForm.module.scss";

const inputType = { text: "text", email: "email", phone: "tel", number: "number", date: "date" } as const;

type Props = {
  params: Promise<{ formId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

/**
 * The hosted form. A plain HTML form (no JavaScript needed) that posts to
 * /f/{id}/submit, which saves the answers as a contact and comes back here.
 */
export async function HostedForm({ params, searchParams }: Props) {
  const [{ formId }, query] = await Promise.all([params, searchParams]);
  const embed = one(query.embed) === "1";
  const sent = one(query.sent) === "1";
  const error = one(query.error).slice(0, 300);
  const form = await getPublicForm(formId, { countView: !sent && !error });

  return (
    <main className={embed ? styles.embed : styles.page}>
      <div className={styles.card}>
        {!form ? (
          <div className={styles.done}>
            <h1 className={styles.title}>This form is closed</h1>
            <p className={styles.sub}>It isn’t accepting responses right now.</p>
          </div>
        ) : sent ? (
          <div className={styles.done} role="status">
            <span className={styles.tick} aria-hidden="true">
              ✓
            </span>
            <h1 className={styles.title}>{form.name}</h1>
            <p className={styles.sub}>{form.successMessage}</p>
          </div>
        ) : (
          <form
            method="post"
            action={`/f/${encodeURIComponent(form.id)}/submit${embed ? "?embed=1" : ""}`}
            // In an iframe, a redirect link opens in the whole window, not inside the frame.
            target={embed && form.redirectUrl ? "_top" : undefined}
            className={styles.form}
          >
            <h1 className={styles.title}>{form.name}</h1>
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
            {form.fields.map((f, i) => {
              const id = `f-${i}`;
              if (f.type === "consent") {
                return (
                  <label key={f.key} className={styles.agree}>
                    <input type="checkbox" name={f.key} value="yes" required={f.required} />
                    <span>
                      {f.label}
                      {f.required && <span aria-hidden="true"> *</span>}
                    </span>
                  </label>
                );
              }
              if (f.type === "radio" || f.type === "checkboxes") {
                return (
                  <fieldset key={f.key} className={styles.group}>
                    <legend>
                      {f.label}
                      {f.required && <span aria-hidden="true"> *</span>}
                    </legend>
                    {f.options.map((o, j) => (
                      <label key={o} className={styles.choice}>
                        <input
                          type={f.type === "radio" ? "radio" : "checkbox"}
                          name={f.key}
                          value={o}
                          required={f.required && f.type === "radio" && j === 0}
                        />
                        <span>{o}</span>
                      </label>
                    ))}
                  </fieldset>
                );
              }
              return (
                <div key={f.key} className={styles.field}>
                  <label htmlFor={id}>
                    {f.label}
                    {f.required && <span aria-hidden="true"> *</span>}
                  </label>
                  {f.type === "textarea" ? (
                    <textarea id={id} name={f.key} required={f.required} placeholder={f.placeholder} rows={4} maxLength={5000} />
                  ) : f.type === "select" ? (
                    <select id={id} name={f.key} required={f.required} defaultValue="">
                      <option value="" disabled={f.required}>
                        Choose…
                      </option>
                      {f.options.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={id}
                      type={inputType[f.type]}
                      name={f.key}
                      required={f.required}
                      placeholder={f.type === "date" ? undefined : f.placeholder}
                      step={f.type === "number" ? "any" : undefined}
                      maxLength={f.type === "number" || f.type === "date" ? undefined : 500}
                    />
                  )}
                </div>
              );
            })}
            <div className={styles.trap} aria-hidden="true">
              <input type="text" name={TRAP_FIELD} tabIndex={-1} autoComplete="off" />
            </div>
            <button type="submit" className={styles.submit}>
              {form.submitLabel}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
