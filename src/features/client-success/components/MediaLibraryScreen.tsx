import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { getMediaLibrary } from "../api/get-client-success";
import { MediaBrowser } from "./MediaBrowser";

/** Shared files for programs, sessions and marketing. */
export async function MediaLibraryScreen() {
  const data = await getMediaLibrary();
  return (
    <>
      <PageHeader
        breadcrumb={["Clients", "Media Library"]}
        title="Media Library"
        description="Program videos, worksheets, recordings and brand assets in one place, ready to share with clients."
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
      <MediaBrowser {...data} />
    </>
  );
}
