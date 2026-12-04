import { FormEvent, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import {
  useAddPartCompatibility, useDeletePartCompatibility, useDeletePartUsage,
  useRecordPartUsage, useSparePart, useSparePartCompatibility, useTicketPartUsage,
} from "@/hooks/useSpareParts";
import { useTickets } from "@/hooks/useTickets";
import { isLowStock } from "@/lib/inventory";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Loader2, Pencil, Plus, Trash2 } from "lucide-react";

export default function SparePartDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const canEdit = hasRole("admin") || hasRole("technician");
  const canDelete = hasRole("admin");
  const { data: part, isLoading, error } = useSparePart(id);
  const { data: compatibility } = useSparePartCompatibility(id);
  const { data: usage } = useTicketPartUsage(id);
  const { data: tickets } = useTickets();
  const addCompatibility = useAddPartCompatibility();
  const deleteCompatibility = useDeletePartCompatibility();
  const recordUsage = useRecordPartUsage();
  const deleteUsage = useDeletePartUsage();
  const [manufacturer, setManufacturer] = useState("");
  const [model, setModel] = useState("");
  const [ticketId, setTicketId] = useState("none");
  const [quantity, setQuantity] = useState("1");

  if (isLoading) return <div className="page-container flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  if (error || !part) return <div className="page-container"><p role="alert" className="text-destructive">Part not found or could not be loaded.</p><Button className="mt-4" variant="outline" onClick={() => navigate("/spare-parts")}>Back to inventory</Button></div>;

  const lowStock = isLowStock(part.stock_quantity, part.minimum_stock);
  const ticketMap = new Map((tickets ?? []).map((ticket) => [ticket.id, ticket]));

  const submitCompatibility = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id || !manufacturer.trim() || !model.trim()) return;
    addCompatibility.mutate({ spare_part_id: id, manufacturer: manufacturer.trim(), model: model.trim() }, {
      onSuccess: () => { setManufacturer(""); setModel(""); },
    });
  };

  const submitUsage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const usedQuantity = Number(quantity);
    if (!id || ticketId === "none" || !Number.isInteger(usedQuantity) || usedQuantity < 1) return;
    recordUsage.mutate({ sparePartId: id, ticketId, quantity: usedQuantity }, {
      onSuccess: () => { setTicketId("none"); setQuantity("1"); },
    });
  };

  return (
    <div className="page-container space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => navigate("/spare-parts")}><ArrowLeft className="mr-2 h-4 w-4" /> Parts</Button>
        {canEdit && <Button variant="outline" asChild><Link to={`/spare-parts/${part.id}/edit`}><Pencil className="mr-2 h-4 w-4" /> Edit Part</Link></Button>}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-mono text-sm text-muted-foreground">{part.part_number}</p>
          <h1 className="page-title">{part.name}</h1>
          <p className="page-subtitle">{[part.manufacturer, part.category].filter(Boolean).join(" · ") || "Part details"}</p>
        </div>
        <Badge variant={lowStock ? "destructive" : "secondary"}>{lowStock ? "Restock needed" : "Stock available"}</Badge>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="border p-4"><p className="text-sm text-muted-foreground">On hand</p><p className="mt-1 text-2xl font-semibold tabular-nums">{part.stock_quantity}</p></div>
        <div className="border p-4"><p className="text-sm text-muted-foreground">Minimum stock</p><p className="mt-1 text-2xl font-semibold tabular-nums">{part.minimum_stock}</p></div>
        <div className="border p-4"><p className="text-sm text-muted-foreground">Unit cost</p><p className="mt-1 text-2xl font-semibold tabular-nums">{Number(part.unit_cost).toFixed(2)}</p></div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Purchasing and warranty</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div><p className="text-muted-foreground">Supplier</p><p className="mt-1 font-medium">{part.supplier || "—"}</p></div>
          <div><p className="text-muted-foreground">Warranty expiration</p><p className="mt-1 font-medium">{part.warranty_expiration ? format(new Date(`${part.warranty_expiration}T00:00:00`), "MMM d, yyyy") : "—"}</p></div>
          {part.description && <div className="sm:col-span-2"><p className="text-muted-foreground">Description</p><p className="mt-1 whitespace-pre-wrap">{part.description}</p></div>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Compatible models</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {canEdit && <form onSubmit={submitCompatibility} className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <div><Label htmlFor="compatible-manufacturer">Manufacturer</Label><Input id="compatible-manufacturer" value={manufacturer} onChange={(event) => setManufacturer(event.target.value)} required /></div>
            <div><Label htmlFor="compatible-model">Model</Label><Input id="compatible-model" value={model} onChange={(event) => setModel(event.target.value)} required /></div>
            <Button type="submit" disabled={addCompatibility.isPending || !manufacturer.trim() || !model.trim()}><Plus className="mr-2 h-4 w-4" /> Add model</Button>
          </form>}
          {compatibility?.length ? <div className="divide-y border-y">
            {compatibility.map((entry) => <div key={entry.id} className="flex items-center justify-between gap-3 py-3">
              <p className="font-medium">{entry.manufacturer} <span className="text-muted-foreground">{entry.model}</span></p>
              {canDelete && <Button variant="ghost" size="icon" title="Remove compatible model" onClick={() => deleteCompatibility.mutate({ id: entry.id, sparePartId: part.id })}><Trash2 className="h-4 w-4 text-destructive" /></Button>}
            </div>)}
          </div> : <p className="text-sm text-muted-foreground">No compatible models have been added.</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Ticket usage</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {canEdit && <form onSubmit={submitUsage} className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_140px_auto]">
            <div><Label htmlFor="usage-ticket">Ticket</Label><Select value={ticketId} onValueChange={setTicketId}><SelectTrigger id="usage-ticket"><SelectValue placeholder="Choose a ticket" /></SelectTrigger><SelectContent><SelectItem value="none">Choose a ticket</SelectItem>{tickets?.map((ticket) => <SelectItem key={ticket.id} value={ticket.id}>{ticket.title}</SelectItem>)}</SelectContent></Select></div>
            <div><Label htmlFor="usage-quantity">Quantity</Label><Input id="usage-quantity" type="number" min="1" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} required /></div>
            <Button type="submit" disabled={recordUsage.isPending || ticketId === "none" || Number(quantity) < 1}><Plus className="mr-2 h-4 w-4" /> Record use</Button>
          </form>}
          {!tickets?.length && <p className="text-sm text-muted-foreground">Create a ticket before recording part usage.</p>}
          {!usage?.length ? <p className="text-sm text-muted-foreground">No ticket usage has been recorded.</p> : <div className="overflow-x-auto border-y">
            <Table>
              <TableHeader><TableRow><TableHead>Ticket</TableHead><TableHead>Used</TableHead><TableHead>Quantity</TableHead><TableHead>Unit cost</TableHead>{canDelete && <TableHead className="w-12" />}</TableRow></TableHeader>
              <TableBody>{usage.map((entry) => {
                const ticket = ticketMap.get(entry.ticket_id);
                return <TableRow key={entry.id}>
                  <TableCell><Link className="font-medium underline-offset-4 hover:underline" to={`/tickets/${entry.ticket_id}`}>{ticket?.title || entry.ticket_id.slice(0, 8)}</Link></TableCell>
                  <TableCell>{format(new Date(entry.used_at), "MMM d, yyyy")}</TableCell>
                  <TableCell className="tabular-nums">{entry.quantity}</TableCell>
                  <TableCell className="tabular-nums">{Number(entry.unit_cost).toFixed(2)}</TableCell>
                  {canDelete && <TableCell><Button variant="ghost" size="icon" title="Remove usage and return stock" onClick={() => deleteUsage.mutate({ id: entry.id, sparePartId: part.id })}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>}
                </TableRow>;
              })}</TableBody>
            </Table>
          </div>}
          <p className="text-xs text-muted-foreground">Recording or removing usage updates available stock automatically.</p>
        </CardContent>
      </Card>
    </div>
  );
}