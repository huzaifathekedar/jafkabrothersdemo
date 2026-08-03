import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { listStaff, assignRole, removeRole, deleteUserAccount, transferOwnership } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2, UserX, Crown } from "lucide-react";

export const Route = createFileRoute("/admin/staff")({
  head: () => ({
    meta: [
      { title: "Staff | Admin | Jafka Brothers" },
      { name: "description", content: "Manage staff accounts and roles." },
    ],
  }),
  component: StaffPage,
});

const roleOptions = ["owner", "staff", "dealer"] as const;

function StaffPage() {
  const fetchStaff = useServerFn(listStaff);
  const assign = useServerFn(assignRole);
  const remove = useServerFn(removeRole);
  const deleteAccount = useServerFn(deleteUserAccount);
  const transfer = useServerFn(transferOwnership);
  const navigate = useNavigate();

  const { data: staff, isLoading } = useQuery({
    queryKey: ["staff"],
    queryFn: fetchStaff,
  });

  const [selectedUser, setSelectedUser] = useState<string>("");
  const [selectedRole, setSelectedRole] = useState<string>("staff");
  const [transferTarget, setTransferTarget] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [transferring, setTransferring] = useState(false);

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmitting(true);
    try {
      await assign({ data: { user_id: selectedUser, role: selectedRole as (typeof roleOptions)[number] } });
      toast.success("Role assigned.");
      setSelectedUser("");
      navigate({ to: "/admin/staff" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not assign role.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemove(roleId: string) {
    if (!confirm("Remove this role?")) return;
    try {
      await remove({ data: { id: roleId } });
      toast.success("Role removed.");
      navigate({ to: "/admin/staff" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove role.");
    }
  }

  async function handleDeleteAccount(userId: string, name: string) {
    if (!confirm(`Permanently delete the account for ${name}? This cannot be undone.`)) return;
    try {
      await deleteAccount({ data: { user_id: userId } });
      toast.success("Account deleted.");
      navigate({ to: "/admin/staff" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete account.");
    }
  }

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    if (!transferTarget) return;
    if (!confirm("Transfer ownership to the selected user? You will be demoted to a regular staff member.")) return;
    setTransferring(true);
    try {
      await transfer({ data: { new_owner_user_id: transferTarget } });
      toast.success("Ownership transferred. You will be signed out.");
      navigate({ to: "/auth", replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not transfer ownership.");
    } finally {
      setTransferring(false);
    }
  }

  const ownerCount = (staff ?? []).filter((u) => u.roles.some((r) => r.role === "owner")).length;
  const eligibleForTransfer = (staff ?? []).filter(
    (u) => u.roles.some((r) => r.role === "staff" || r.role === "dealer") && !u.roles.some((r) => r.role === "owner"),
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Staff</h1>
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Staff</h1>
        <p className="text-sm text-muted-foreground">Manage accounts and access levels. Only owners can view this page.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Assign role</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAssign} className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="text-sm font-medium">User</label>
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue placeholder="Select a user" />
                </SelectTrigger>
                <SelectContent>
                  {(staff ?? [])
                    .filter((u) => !u.roles.some((r) => r.role === "owner"))
                    .map((u) => (
                      <SelectItem key={u.user_id} value={u.user_id}>
                        {u.full_name ?? u.email ?? u.user_id}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full sm:w-48">
              <label className="text-sm font-medium">Role</label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roleOptions.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={!selectedUser || submitting}>
              {submitting ? "Assigning…" : "Assign role"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transfer ownership</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleTransfer} className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="text-sm font-medium">New owner</label>
              <Select value={transferTarget} onValueChange={setTransferTarget}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue placeholder="Select a staff or dealer user" />
                </SelectTrigger>
                <SelectContent>
                  {eligibleForTransfer.map((u) => (
                    <SelectItem key={u.user_id} value={u.user_id}>
                      {u.full_name ?? u.email ?? u.user_id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={!transferTarget || transferring || eligibleForTransfer.length === 0} variant="secondary">
              {transferring ? "Transferring…" : "Transfer ownership"}
            </Button>
          </form>
          {eligibleForTransfer.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Assign a staff or dealer role to another user before transferring ownership.
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Staff members</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border">
              <tr>
                <th className="pb-2 text-left font-medium">Name</th>
                <th className="pb-2 text-left font-medium">Email</th>
                <th className="pb-2 text-left font-medium">Roles</th>
                <th className="pb-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(staff ?? [])
                .filter((u) => u.roles.length > 0)
                .map((u) => {
                  const isOwner = u.roles.some((r) => r.role === "owner");
                  return (
                    <tr key={u.user_id}>
                      <td className="py-3 font-medium">
                        <div className="flex items-center gap-2">
                          {u.full_name ?? "—"}
                          {isOwner ? <Crown className="h-3.5 w-3.5 text-amber-500" /> : null}
                        </div>
                      </td>
                      <td className="py-3 text-muted-foreground">{u.email ?? "—"}</td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1">
                          {u.roles.map((r) => (
                            <Badge key={r.roleId} variant="outline">
                              {r.role}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex justify-end gap-2">
                          {u.roles.map((r) =>
                            r.role === "owner" ? null : (
                              <Button
                                key={r.roleId}
                                variant="ghost"
                                size="icon"
                                onClick={() => handleRemove(r.roleId)}
                                title="Remove role"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            ),
                          )}
                          {!isOwner && ownerCount >= 1 ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDeleteAccount(u.user_id, u.full_name ?? u.email ?? "this user")}
                              title="Delete account"
                            >
                              <UserX className="h-4 w-4" />
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              {(staff ?? []).filter((u) => u.roles.length > 0).length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-muted-foreground">
                    No staff roles assigned yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
