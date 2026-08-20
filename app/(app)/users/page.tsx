import { listUsersAction } from "@/app/actions/users";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { AddUserModal } from "@/components/users/add-user-modal";
import { UserIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const users = await listUsersAction();

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Manage laboratory staff accounts."
        action={
          <AddUserModal>
            <Button size="sm">
              <UserIcon className="h-4 w-4" />
              Add User
            </Button>
          </AddUserModal>
        }
      />

      <Card className="p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
              <th className="px-6 py-3 font-medium">Name</th>
              <th className="px-6 py-3 font-medium">Rank</th>
              <th className="px-6 py-3 font-medium">Email</th>
              <th className="px-6 py-3 font-medium">Role</th>
              <th className="px-6 py-3 font-medium">Created</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-border last:border-0">
                <td className="px-6 py-3 font-medium text-text">{u.name}</td>
                <td className="px-6 py-3 text-muted">{u.rank}</td>
                <td className="px-6 py-3 text-muted">{u.email}</td>
                <td className="px-6 py-3">
                  <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                    u.role === "admin" ? "bg-accent-soft text-accent" : "bg-surface-muted text-muted"
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-3 text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-muted">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}