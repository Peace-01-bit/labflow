import { listUsersAction, deleteUserAction } from "@/app/actions/users";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { AddUserModal } from "@/components/users/add-user-modal";
import { UserIcon } from "@/components/icons";
import { Table, TableEmpty, Td, Th, THead, TRow } from "@/components/ui/table";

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
        <Table minWidth="640px">
          <THead>
            <Th>Name</Th>
            <Th>Rank</Th>
            <Th>Email</Th>
            <Th>Role</Th>
            <Th>Created</Th>
            <Th>Action</Th>
          </THead>
          <tbody>
            {users.map((u) => (
              <TRow key={u.id}>
                <Td className="font-medium text-text">{u.name}</Td>
                <Td className="text-muted">{u.rank}</Td>
                <Td className="text-muted">{u.email}</Td>
                <Td>
                  <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                    u.role === "admin" ? "bg-accent-soft text-accent" : "bg-surface-muted text-muted"
                  }`}>
                    {u.role}
                  </span>
                </Td>
                <Td className="text-muted">{new Date(u.createdAt).toLocaleDateString()}</Td>
                <Td>
                  <form action={deleteUserAction}>
                    <input type="hidden" name="id" value={u.id} />
                    <Button
                      type="submit"
                      variant="ghost"
                      size="sm"
                      className="text-danger hover:bg-danger-faint hover:text-danger-hover"
                    >
                      Delete
                    </Button>
                  </form>
                </Td>
              </TRow>
            ))}
            {users.length === 0 && (
              <TableEmpty colSpan={6}>No users found.</TableEmpty>
            )}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}