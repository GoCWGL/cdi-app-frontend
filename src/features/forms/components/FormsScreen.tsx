import { getForms } from "../api/get-forms";
import { FormsWorkspace } from "./FormsWorkspace";

/** Website forms: build them, embed them, and see who signed up. Every submission lands in Contacts. */
export async function FormsScreen() {
  const data = await getForms();
  return <FormsWorkspace kpis={data.kpis} forms={data.forms} submissions={data.submissions} />;
}
