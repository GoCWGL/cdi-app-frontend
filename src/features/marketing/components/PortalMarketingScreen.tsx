import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconTile } from "@/components/ui/IconTile";
import { Table } from "@/components/ui/Table";
import { toneClass } from "@/components/ui/tone";
import { getClientMedia } from "@/features/client-success/api/get-client-success";
import media from "@/features/client-success/components/MediaBrowser.module.scss";
import { mediaKindMeta } from "@/features/client-success/lib/media-meta";
import { getClientDocuments } from "@/features/operations/api/get-operations";
import docs from "@/features/operations/components/DocumentsWorkspace.module.scss";
import { docKindMeta, docStatusTone, needsSignature } from "@/features/operations/lib/document-meta";
import { ALL_CLIENTS } from "@/features/operations/types";
import type { PortalScope } from "@/types/portal";
import { cx } from "@/utils/cx";
import styles from "./PortalMarketingScreen.module.scss";

/**
 * Client portal Marketing: the same documents and media files the admin
 * Marketing menu (Documents, Media Library) holds for this client, plus
 * anything shared with every client.
 */
export async function PortalMarketingScreen({ scope }: { scope: PortalScope }) {
  const [documents, assets] = await Promise.all([getClientDocuments(scope.clientId), getClientMedia(scope.clientId)]);
  const toSign = documents.filter((d) => needsSignature(d.status)).length;

  return (
    <>
      <PageHeader
        title="Marketing"
        description="Your agreements, brochures, flyers, event photos and videos from Champion, all in one place."
      />

      <Card as="section" padding="xs" className="u-rise u-delay-2" aria-label="Documents">
        <div className={styles.cardHead}>
          <CardHeader
            title="Documents"
            subtitle={toSign ? `${toSign} waiting for your signature` : "Everything is signed"}
          />
        </div>
        {documents.length === 0 ? (
          <EmptyState title="No documents yet" description="Agreements and forms from Champion will appear here." />
        ) : (
          <Table minWidth={620} density="compact">
            <thead>
              <tr>
                <th>Document</th>
                <th>Status</th>
                <th>Updated</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {documents.map((d) => (
                <tr key={d.id} className={docs.row}>
                  <td>
                    <span className={docs.doc}>
                      <IconTile icon={docKindMeta[d.kind].icon} tone={docKindMeta[d.kind].tone} size="sm" />
                      <span className={docs.stack}>
                        <span className={docs.strong}>{d.name}</span>
                        <span className={docs.sub}>{d.clientId === ALL_CLIENTS ? `${d.kind} · for all clients` : d.kind}</span>
                      </span>
                    </span>
                  </td>
                  <td>
                    <Badge tone={docStatusTone[d.status]} size="sm">
                      {d.status}
                    </Badge>
                  </td>
                  <td className={docs.muted}>{d.updated}</td>
                  <td className={docs.action}>
                    <Button size="sm" icon="download" aria-label={`Download ${d.name}`}>
                      PDF
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <section aria-labelledby="mk-media" className={cx(styles.mediaSection, "u-rise u-delay-3")}>
        <h2 id="mk-media" className={styles.sectionTitle}>
          Media files <span className={styles.count}>· {assets.length}</span>
        </h2>
        {assets.length === 0 ? (
          <Card>
            <EmptyState title="No media yet" description="Brochures, flyers, photos and videos from Champion will appear here." />
          </Card>
        ) : (
          <ul className={media.grid}>
            {assets.map((asset) => {
              const meta = mediaKindMeta[asset.kind];
              return (
                <li key={asset.id} className={cx(media.asset, "u-lift")}>
                  <div className={cx(media.thumb, toneClass(meta.tone))}>
                    <IconTile icon={meta.icon} tone={meta.tone} size="lg" variant="solid" />
                    <span className={media.kind}>{asset.kind}</span>
                  </div>
                  <div className={media.assetBody}>
                    <span className={media.assetName} title={asset.name}>
                      {asset.name}
                    </span>
                    <span className={media.assetMeta}>
                      {asset.clientId === ALL_CLIENTS ? `${asset.folder} · for all clients` : asset.folder}
                    </span>
                    <span className={media.assetMeta}>
                      {asset.size} · {asset.added}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
