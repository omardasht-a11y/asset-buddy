import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useCreateSparePart, useSparePart, useUpdateSparePart } from "@/hooks/useSpareParts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Loader2, Save } from "lucide-react";

const integerField = z.string().trim().regex(/^\d+$/, "Enter a whole number of zero or more.");
const costField = z.string().trim().regex(/^\d+(\.\d{1,2})?$/, "Enter a non-negative amount with up to two decimals.");

const partSchema = z.object({
  part_number: z.string().trim().min(1, "Part number is required."),
  name: z.string().trim().min(1, "Part name is required."),
  description: z.string().optional(),
  category: z.string().optional(),
  manufacturer: z.string().optional(),
  supplier: z.string().optional(),
  stock_quantity: integerField,
  minimum_stock: integerField,
  unit_cost: costField,
  warranty_expiration: z.string().optional(),
});

type PartFormValues = z.infer<typeof partSchema>;

export default function SparePartFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const canEdit = hasRole("admin") || hasRole("technician");
  const { data: part, isLoading } = useSparePart(id);
  const createPart = useCreateSparePart();
  const updatePart = useUpdateSparePart();
  const form = useForm<PartFormValues>({
    resolver: zodResolver(partSchema),
    defaultValues: {
      part_number: "", name: "", description: "", category: "", manufacturer: "", supplier: "",
      stock_quantity: "0", minimum_stock: "0", unit_cost: "0.00", warranty_expiration: "",
    },
  });

  useEffect(() => {
    if (part) {
      form.reset({
        part_number: part.part_number,
        name: part.name,
        description: part.description ?? "",
        category: part.category ?? "",
        manufacturer: part.manufacturer ?? "",
        supplier: part.supplier ?? "",
        stock_quantity: String(part.stock_quantity),
        minimum_stock: String(part.minimum_stock),
        unit_cost: Number(part.unit_cost).toFixed(2),
        warranty_expiration: part.warranty_expiration ?? "",
      });
    }
  }, [part, form]);

  const onSubmit = (values: PartFormValues) => {
    const payload = {
      part_number: values.part_number.trim(),
      name: values.name.trim(),
      description: values.description?.trim() || null,
      category: values.category?.trim() || null,
      manufacturer: values.manufacturer?.trim() || null,
      supplier: values.supplier?.trim() || null,
      stock_quantity: Number(values.stock_quantity),
      minimum_stock: Number(values.minimum_stock),
      unit_cost: Number(values.unit_cost),
      warranty_expiration: values.warranty_expiration || null,
    };

    if (isEdit && id) {
      updatePart.mutate({ id, ...payload }, { onSuccess: () => navigate(`/spare-parts/${id}`) });
    } else {
      createPart.mutate(payload, { onSuccess: (created) => navigate(`/spare-parts/${created.id}`) });
    }
  };

  const isPending = createPart.isPending || updatePart.isPending;

  if (!canEdit) {
    return <div className="page-container"><p role="alert" className="text-destructive">You do not have permission to change inventory.</p><Button variant="outline" asChild className="mt-4"><a href="/spare-parts">Back to parts</a></Button></div>;
  }
  if (isEdit && isLoading) return <div className="page-container flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  if (isEdit && !part) return <div className="page-container"><p>Part not found.</p></div>;

  return (
    <div className="page-container max-w-3xl space-y-5">
      <Button variant="ghost" onClick={() => navigate(-1)}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
      <div>
        <h1 className="page-title">{isEdit ? "Edit Part" : "Add Spare Part"}</h1>
        <p className="page-subtitle">Keep supplier, stock, and warranty details together.</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <Card>
          <CardHeader><CardTitle className="text-base">Part information</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><Label htmlFor="part_number">Part number *</Label><Input id="part_number" autoComplete="off" {...form.register("part_number")} />{form.formState.errors.part_number && <p className="mt-1 text-sm text-destructive">{form.formState.errors.part_number.message}</p>}</div>
            <div><Label htmlFor="name">Part name *</Label><Input id="name" {...form.register("name")} />{form.formState.errors.name && <p className="mt-1 text-sm text-destructive">{form.formState.errors.name.message}</p>}</div>
            <div><Label htmlFor="category">Category</Label><Input id="category" {...form.register("category")} /></div>
            <div><Label htmlFor="manufacturer">Manufacturer</Label><Input id="manufacturer" {...form.register("manufacturer")} /></div>
            <div className="sm:col-span-2"><Label htmlFor="description">Description</Label><Textarea id="description" rows={3} {...form.register("description")} /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Stock and purchasing</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><Label htmlFor="stock_quantity">Quantity on hand *</Label><Input id="stock_quantity" type="number" min="0" step="1" {...form.register("stock_quantity")} />{form.formState.errors.stock_quantity && <p className="mt-1 text-sm text-destructive">{form.formState.errors.stock_quantity.message}</p>}</div>
            <div><Label htmlFor="minimum_stock">Minimum stock *</Label><Input id="minimum_stock" type="number" min="0" step="1" {...form.register("minimum_stock")} />{form.formState.errors.minimum_stock && <p className="mt-1 text-sm text-destructive">{form.formState.errors.minimum_stock.message}</p>}</div>
            <div><Label htmlFor="unit_cost">Unit cost *</Label><Input id="unit_cost" type="number" min="0" step="0.01" {...form.register("unit_cost")} />{form.formState.errors.unit_cost && <p className="mt-1 text-sm text-destructive">{form.formState.errors.unit_cost.message}</p>}</div>
            <div><Label htmlFor="supplier">Supplier</Label><Input id="supplier" {...form.register("supplier")} /></div>
            <div><Label htmlFor="warranty_expiration">Warranty expiration</Label><Input id="warranty_expiration" type="date" {...form.register("warranty_expiration")} /></div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" disabled={isPending}>{isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}{isEdit ? "Save Changes" : "Create Part"}</Button>
        </div>
      </form>
    </div>
  );
}