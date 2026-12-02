import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { getClients } from "@/features/clients/api/get-clients";
import { getMediaLibrary } from "../api/get-client-success";
import { MediaBrowser } from "./MediaBrowser";

/** Each client's marketing files. Clients see theirs, plus shared files, on their portal's Marketing page. */
export async function MediaLibraryScreen() {
  const [data, clients] = await Promise.all([getMediaLibrary(), getClients()]);
  return (
    <>
      <PageHeader
        breadcrumb={["Marketing", "Media Library"]}
        title="Media Library"
        description="Brochures, flyers, event photos and videos for each client. Each client sees theirs, plus shared brand assets, on their portal’s Marketing page."
        actions={
          <>
            <Button variant="glass" icon="folder">
              New folder
            </Button>
            <Button variant="primary" icon="upload" raised>
              Upload files
            </Button>
          </>
        }
      />
      <MediaBrowser {...data} clients={clients.map((c) => ({ id: c.id, name: c.businessName }))} />
    </>
  );
}
