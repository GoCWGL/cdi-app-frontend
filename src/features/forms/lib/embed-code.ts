import type { CrmForm, FormField } from "../types";

/** Name of the hidden spam-trap input: people never see it, bots fill it in. */
export const TRAP_FIELD = "cdi_website";

export const submitUrl = (origin: string, formId: string) => `${origin}/f/${formId}/submit`;
export const hostedUrl = (origin: string, formId: string) => `${origin}/f/${formId}`;

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const inputType: Record<string, string> = { text: "text", email: "email", phone: "tel", number: "number", date: "date" };
const autocomplete: Record<string, string> = {
  first_name: "given-name",
  last_name: "family-name",
  email: "email",
  phone: "tel",
  company: "organization",
};

/** Turns a label into an input name: "First name" → "first_name". */
export function keyFromLabel(label: string): string {
  const key = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48);
  return /^[a-z]/.test(key) ? key : `field_${key}`.slice(0, 48).replace(/_+$/, "") || "field";
}

function control(field: FormField, id: string): string {
  const name = escape(field.key);
  if (field.type === "radio" || field.type === "checkboxes") {
    const type = field.type === "radio" ? "radio" : "checkbox";
    // A required radio group needs `required` on one input; check boxes can't be
    // required in plain HTML, so the server checks those.
    return field.options
      .map(
        (o, i) =>
          `<label><input type="${type}" name="${name}" value="${escape(o)}"${field.required && type === "radio" && i === 0 ? " required" : ""}> ${escape(o)}</label>`,
      )
      .join("\n    ");
  }
  if (field.type === "consent") {
    return `<label><input type="checkbox" id="${id}" name="${name}" value="yes"${field.required ? " required" : ""}> ${escape(field.label)}</label>`;
  }
  const attrs = [
    `id="${id}"`,
    `name="${name}"`,
    field.required ? "required" : "",
    field.placeholder && field.type !== "date" ? `placeholder="${escape(field.placeholder)}"` : "",
    autocomplete[field.mapsTo] ? `autocomplete="${autocomplete[field.mapsTo]}"` : "",
    field.type === "number" ? `step="any"` : "",
  ].filter(Boolean);
  if (field.type === "textarea") return `<textarea ${attrs.join(" ")} rows="4"></textarea>`;
  if (field.type === "select") {
    const options = field.options.map((o) => `      <option>${escape(o)}</option>`).join("\n");
    return `<select ${attrs.join(" ")}>\n      <option value="">Choose…</option>\n${options}\n    </select>`;
  }
  return `<input type="${inputType[field.type]}" ${attrs.join(" ")}>`;
}

/** The text above a field's control (none for an agree box, whose label sits beside it). */
function heading(f: FormField, id: string): string {
  if (f.type === "consent") return "";
  const text = `${escape(f.label)}${f.required ? " *" : ""}`;
  return f.type === "radio" || f.type === "checkboxes" ? `<span>${text}</span>\n    ` : `<label for="${id}">${text}</label>\n    `;
}

/**
 * A plain HTML form to paste into any website. It posts straight to this app,
 * which saves the answers as a contact, then sends the visitor to the form's
 * thank-you page. Works without JavaScript; style it like the rest of the site.
 */
export function htmlEmbed(form: CrmForm, origin: string): string {
  const prefix = `cdi-${form.id.slice(-6)}`;
  const rows = form.fields
    .map((f, i) => {
      const id = `${prefix}-${i}`;
      return `  <div class="cdi-field">\n    ${heading(f, id)}${control(f, id)}\n  </div>`;
    })
    .join("\n");
  return `<!-- ${escape(form.name)}: submissions are added to your Contacts -->
<form class="cdi-form" action="${submitUrl(origin, form.id)}" method="post" accept-charset="UTF-8">
${rows}
  <!-- Spam trap: leave this hidden and empty. -->
  <div style="position:absolute;left:-9999px" aria-hidden="true">
    <input type="text" name="${TRAP_FIELD}" tabindex="-1" autocomplete="off">
  </div>
  <button type="submit">${escape(form.submitLabel || "Submit")}</button>
</form>
<style>
  .cdi-form { display: grid; gap: 12px; max-width: 480px; font: inherit; }
  .cdi-form .cdi-field { display: grid; gap: 4px; margin: 0; }
  .cdi-form .cdi-field label:has(input[type="radio"], input[type="checkbox"]) { display: flex; gap: 8px; align-items: center; }
  .cdi-form input:not([type="radio"], [type="checkbox"]), .cdi-form select, .cdi-form textarea { padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; }
  .cdi-form button { padding: 11px 18px; border: 0; border-radius: 8px; background: #2563eb; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
</style>`;
}

/** The hosted form in an iframe: no styling needed, and it counts views. */
export function iframeEmbed(form: CrmForm, origin: string): string {
  const fieldHeight = (f: FormField) =>
    f.type === "textarea" ? 150 : f.type === "radio" || f.type === "checkboxes" ? 40 + f.options.length * 30 : f.type === "consent" ? 48 : 84;
  const height = Math.min(2000, 160 + form.fields.reduce((h, f) => h + fieldHeight(f), 0));
  return `<iframe src="${hostedUrl(origin, form.id)}?embed=1" title="${escape(form.name)}" width="100%" height="${height}" style="border:0;max-width:560px" loading="lazy"></iframe>`;
}
