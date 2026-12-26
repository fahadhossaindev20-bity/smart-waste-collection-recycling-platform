"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import api from "@/lib/api";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";

interface Operator {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  isActive: boolean;
}

const emptyForm = { name: "", email: "", phone: "", password: "" };

export default function AdminOperators() {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [detailDialog, setDetailDialog] = useState(false);
  const [editing, setEditing] = useState<Operator | null>(null);
  const [deleting, setDeleting] = useState<Operator | null>(null);
  const [detail, setDetail] = useState<any>(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchOperators = () => {
    setLoading(true);
    api.get("/operators").then((r) => setOperators(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchOperators(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setDialogOpen(true); };

  const openEdit = (op: Operator) => {
    setEditing(op);
    setForm({ name: op.name, email: op.email, phone: op.phone || "", password: "" });
    setDialogOpen(true);
  };

  const viewDetails = async (id: string) => {
    try {
      const res = await api.get(`/operators/${id}`);
      setDetail(res.data);
      setDetailDialog(true);
    } catch { /* ignore */ }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      if (editing) {
        await api.put(`/operators/${editing._id}`, { name: form.name, phone: form.phone });
      } else {
        await api.post("/operators", form);
      }
      setDialogOpen(false);
      fetchOperators();
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await api.delete(`/operators/${deleting._id}`);
      setDeleteDialogOpen(false);
      setDeleting(null);
      fetchOperators();
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed");
    }
  };

  const toggleActive = async (op: Operator) => {
    await api.put(`/operators/${op._id}`, { isActive: !op.isActive });
    fetchOperators();
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14" />)}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Operators</h2>
        <Button onClick={openCreate} className="bg-rose-600 hover:bg-rose-700">
          <Plus className="h-4 w-4 mr-2" /> Create Operator
        </Button>
      </div>

      <Card className="shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {operators.map((op) => (
                <TableRow key={op._id}>
                  <TableCell className="font-medium">{op.name}</TableCell>
                  <TableCell>{op.email}</TableCell>
                  <TableCell>{op.phone || "—"}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`cursor-pointer ${op.isActive ? "border-green-500 text-green-700" : "border-gray-400 text-gray-500"}`}
                      onClick={() => toggleActive(op)}
                    >
                      {op.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => viewDetails(op._id)}><Eye className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => openEdit(op)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="text-red-500" onClick={() => { setDeleting(op); setDeleteDialogOpen(true); }}><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
              {operators.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center py-8 text-gray-500">No operators yet.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? "Edit Operator" : "Create Operator"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Full Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            {!editing && <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>}
            <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            {!editing && <div><Label>Temporary Password</Label><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={submitting} className="bg-rose-600 hover:bg-rose-700">{submitting ? "Saving..." : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={detailDialog} onOpenChange={setDetailDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Operator Details</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-3">
              <p><strong>Name:</strong> {detail.operator?.name}</p>
              <p><strong>Email:</strong> {detail.operator?.email}</p>
              <p><strong>Phone:</strong> {detail.operator?.phone || "—"}</p>
              <p><strong>Status:</strong> {detail.operator?.isActive ? "Active" : "Inactive"}</p>
              <div className="border-t pt-3 mt-3">
                <p className="font-semibold mb-2">Statistics</p>
                <p>Total Assigned: {detail.stats?.totalAssigned ?? 0}</p>
                <p>Completed: {detail.stats?.completed ?? 0}</p>
                <p>Total Collected: {(detail.stats?.totalCollectedWeight ?? 0).toFixed(1)} kg</p>
                <p>Revenue Generated: ${(detail.stats?.totalRevenue ?? 0).toFixed(2)}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Operator</DialogTitle></DialogHeader>
          <p>Are you sure you want to delete <strong>{deleting?.name}</strong>? If they have existing records, their account will be deactivated instead.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
