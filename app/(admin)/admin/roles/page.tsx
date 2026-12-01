import { RolesMatrix } from "@/components/admin/extra";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Roles & permissions" };

export default function RolesPage() {
  return (
    <div>
      <PageHeader title="Roles & permissions" phase="P1" ids="EWF-01 · SEC-01 · §18 §45">
        What each of the 22 roles can change, by area. Everyone signs in through company SSO with two-step verification; Super Admin and IT cannot publish. Switch role from the profile menu to try it.
      </PageHeader>
      <RolesMatrix />
    </div>
  );
}
