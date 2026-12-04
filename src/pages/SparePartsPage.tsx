import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useDeleteSparePart, useSpareParts } from "@/hooks/useSpareParts";
import { isLowStock } from "@/lib/inventory";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Boxes, CircleAlert, Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";

export default function SparePartsPage() {
  const { hasRole } = useAuth();
  const canEdit = hasRole("admin") || hasRole("technician");
  const canDelete = hasRole("admin");
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<"all" | "low">("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { data: parts, isLoading, error } = useSpareParts(search);
  const deletePart = useDeleteSparePart();

  const lowStockCount = useMemo(() => (parts ?? []).filter((part) => isLowStock(part.stock_quantity, part.minimum_stock)).length, [parts]);
  const visibleParts = useMemo(
    () => stockFilter === "low" ? (parts ?? []).filter((part) => isLowStock(part.stock_quantity, part.minimum_stock)) : parts ?? [],
    [parts, stockFilter],
  );

  return (
    <div className="page-container space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Boxes className="h-6 w-6 text-primary" />
            <h1 className="page-title">Spare Parts</h1>
          </div>
          <p className="page-subtitle">Track stock, suppliers, compatibility, and ticket usage.</p>
        </div>
        {canEdit && <Button asChild><Link to="/spare-parts/new"><Plus className="mr-2 h-4 w-4" /> Add Part</Link></Button>}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search parts" placeholder="Search name, part number, supplier…" value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" />
        </div>
        <Tabs value={stockFilter} onValueChange={(value) => setStockFilter(value as "all" | "low")}>
          <TabsList aria-label="Stock filter">
            <TabsTrigger value="all">All parts</TabsTrigger>
            <TabsTrigger value="low" className="gap-1.5"><CircleAlert className="h-3.5 w-3.5" /> Low stock ({lowStockCount})</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">Could not load parts. Check your connection and try again.</p>
      ) : isLoading ? (
        <p className="py-10 text-center text-muted-foreground">Loading parts…</p>
      ) : visibleParts.length === 0 ? (
        <div className="border-y py-12 text-center">
          <p className="font-medium">{stockFilter === "low" ? "No parts need restocking" : "No spare parts found"}</p>
          <p className="mt-1 text-sm text-muted-foreground">{search ? "Try a different search." : canEdit ? "Add your first part to begin tracking stock." : "There are no parts to display."}</p>
        </div>
      ) : (
        <div className="overflow-x-auto border-y">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Part</TableHead>
                <TableHead className="hidden md:table-cell">Category / Supplier</TableHead>
                <TableHead>In stock</TableHead>
                <TableHead className="hidden sm:table-cell">Unit cost</TableHead>
                <TableHead className="w-32 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleParts.map((part) => {
                const lowStock = isLowStock(part.stock_quantity, part.minimum_stock);
                return (
                  <TableRow key={part.id}>
                    <TableCell>
                      <p className="font-medium">{part.name}</p>
                      <p className="text-xs text-muted-foreground">{part.part_number}{part.manufacturer ? ` · ${part.manufacturer}` : ""}</p>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <p>{part.category || "Uncategorized"}</p>
                      <p className="text-xs text-muted-foreground">{part.supplier || "No supplier"}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-start gap-1">
                        <span className="tabular-nums">{part.stock_quantity} on hand</span>
                        <Badge variant={lowStock ? "destructive" : "secondary"}>
                          {lowStock ? "Restock" : `${part.minimum_stock} min`}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell tabular-nums">{Number(part.unit_cost).toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild title="View part"><Link to={`/spare-parts/${part.id}`}><Eye className="h-4 w-4" /></Link></Button>
                        {canEdit && <Button variant="ghost" size="icon" asChild title="Edit part"><Link to={`/spare-parts/${part.id}/edit`}><Pencil className="h-4 w-4" /></Link></Button>}
                        {canDelete && <Button variant="ghost" size="icon" title="Delete part" onClick={() => setDeleteId(part.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <AlertDialog open={Boolean(deleteId)} onOpenChange={(open) => { if (!open) setDeleteId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this part?</AlertDialogTitle>
            <AlertDialogDescription>Parts already recorded on tickets cannot be deleted. Remove their usage records first.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={deletePart.isPending} onClick={() => { if (deleteId) deletePart.mutate(deleteId); setDeleteId(null); }}>Delete part</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}