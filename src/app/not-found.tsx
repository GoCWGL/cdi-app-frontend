import { StatusPage } from "@/components/layout/StatusPage";
import { Button } from "@/components/ui/Button";
import { routes } from "@/config/routes";

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      title="Page not found"
      message="We couldn’t find what you were looking for."
      actions={
        <Button href={routes.home} variant="primary">
          Back to home
        </Button>
      }
    />
  );
}
