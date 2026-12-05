import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Panel } from "@/components/ui/Panel";
import { Table } from "@/components/ui/Table";
import { toneClass } from "@/components/ui/tone";
import { routes } from "@/config/routes";
import { getContacts } from "@/features/contacts/api/get-contacts";
import { cx } from "@/utils/cx";
import { getTags } from "../api/get-operations";
import styles from "./TagsScreen.module.scss";

/** Tag catalog: what each tag means and how many contacts carry it. */
export async function TagsScreen() {
  const [{ tags }, { contacts }] = await Promise.all([getTags(), getContacts()]);
  // Distinct people: a contact with three tags counts once.
  const tagged = contacts.filter((c) => c.tags.length > 0).length;
  const unused = tags.filter((t) => t.contacts === 0).length;
  const top = tags[0];
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

  return (
    <>
      <PageHeader
        breadcrumb={["Operations", "Planning", "Tags"]}
        title="Tags"
        description="Labels for grouping contacts by program, interest or source. Filter by them in Contacts and target them in campaigns."
        actions={
          <Button variant="primary" icon="plus" raised>
            New tag
          </Button>
        }
      />

      <KpiStrip
        items={[
          { label: "Tags", value: String(tags.length), delta: `${tags.length - unused} in use`, sub: "in this workspace", icon: "tag", tone: "primary" },
          { label: "Tagged contacts", value: String(tagged), delta: "Contacts", sub: "carry at least one tag", icon: "users", tone: "info" },
          { label: "Most used", value: top?.name ?? "—", delta: plural(top?.contacts ?? 0, "contact"), sub: "the largest group", icon: "trendUp", tone: "success" },
          { label: "Unused", value: String(unused), delta: unused ? "Review" : "None", sub: "no contacts yet", icon: "alert", tone: "warning" },
        ]}
      />

      <Panel title="All tags" subtitle={`${tags.length} tags · most used first`} action={{ label: "Open Contacts →", href: routes.admin.contacts }} flush delay={3}>
        <Table minWidth={760} className={styles.table}>
          <thead>
            <tr>
              <th>Tag</th>
              <th>Description</th>
              <th>Contacts</th>
              <th>Used by</th>
              <th>Created by</th>
              <th>Updated</th>
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {tags.map((tag) => (
              <tr key={tag.id} className={styles.row}>
                <td>
                  <span className={cx(styles.tag, toneClass(tag.tone))}>
                    <span aria-hidden="true" className={styles.swatch} />
                    {tag.name}
                  </span>
                </td>
                <td className={styles.description}>{tag.description}</td>
                <td className={styles.count}>{tag.contacts}</td>
                <td className={styles.usedBy}>{tag.sample.length ? tag.sample.map((name, i) => <span key={name} className={styles.name}>{i > 0 && ", "}{name}</span>) : <span className={styles.none}>Not used yet</span>}</td>
                <td className={styles.muted}>{tag.createdBy}</td>
                <td className={styles.muted}>{tag.updated}</td>
                <td className={styles.actions}>
                  <button type="button" className={styles.iconAction} aria-label={`Edit ${tag.name}`} title="Edit tag">
                    <Icon name="edit" size={15} strokeWidth={2} />
                  </button>
                  <button type="button" className={styles.iconAction} aria-label={`Delete ${tag.name}`} title="Delete tag">
                    <Icon name="trash" size={15} strokeWidth={2} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Panel>
    </>
  );
}
