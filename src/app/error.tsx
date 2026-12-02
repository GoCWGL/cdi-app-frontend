"use client";

import { StatusPage } from "@/components/layout/StatusPage";
import { Button } from "@/components/ui/Button";
import { routes } from "@/config/routes";
import { friendlyErrorMessage } from "@/utils/errors";

export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <StatusPage
      code="Error"
      title="Something went wrong"
      message={friendlyErrorMessage(error)}
      actions={
        <>
          <Button variant="primary" onClick={reset}>
            Try again
          </Button>
          <Button href={routes.home}>Back to home</Button>
        </>
      }
    />
  );
}
