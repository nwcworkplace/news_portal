import { Card, PageHeader, Pill, Table, toneFor } from "@/components/admin/ui";
import { people, roleMatrix } from "@/lib/admin-data";

const mark = (v: boolean | "own" | "flagged") => (v === true ? "✓" : v === "own" ? "Own" : v === "flagged" ? "Flagged" : "—");

export default function PeoplePage() {
  const cols = Object.keys(roleMatrix[0].perms);
  return (
    <div>
      <PageHeader title="People & roles" phase="P1" ids="EWF-01 · SEC-01 · LEG-12 · LEG-13 (P2)">
        Staff sign in through company SSO with enforced two-step verification. Roles can be restricted by category and district. Leavers lose access the same day.
      </PageHeader>
      <Card title="Permissions by role">
        <Table head={["Role", ...cols]} rows={roleMatrix.map((r) => [<b key="r">{r.role}</b>, ...cols.map((c) => mark(r.perms[c]))])} />
        <p className="mt-2 text-xs text-muted">Super Admin and IT Administrator manage settings but cannot publish by default.</p>
      </Card>
      <Card title="Staff and correspondent register" className="mt-4">
        <Table head={["Name", "Role", "Scope", "Second factor", "Status"]} rows={people.map((p) => [<span key="n" className="font-bn">{p.name}</span>, p.role, p.scope, p.mfa, <Pill key="s" tone={toneFor(p.status)}>{p.status}</Pill>])} />
      </Card>
    </div>
  );
}
