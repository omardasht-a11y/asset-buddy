import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useDevice,
  useCreateDevice,
  useUpdateDevice,
  DEVICE_STATUS_LABELS,
  DEVICE_CATEGORY_LABELS,
  DeviceStatus,
  DeviceCategory,
} from "@/hooks/useDevices";
import { useLocations } from "@/hooks/useLocations";
import { useDepartments } from "@/hooks/useDepartments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Loader2, Save } from "lucide-react";

const deviceSchema = z.object({
  name: z.string().min(1, "Device name is required"),
  category: z.string(),
  manufacturer: z.string().optional(),
  model: z.string().optional(),
  serial_number: z.string().optional(),
  asset_tag: z.string().optional(),
  purchase_date: z.string().optional(),
  purchase_cost: z.string().optional(),
  warranty_expiration: z.string().optional(),
  supplier: z.string().optional(),
  location: z.string().optional(),
  department: z.string().optional(),
  location_id: z.string().optional(),
  department_id: z.string().optional(),
  status: z.string(),
  responsible_person: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof deviceSchema>;

export default function DeviceFormPage() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();

  const { data: device, isLoading: loadingDevice } = useDevice(id);
  const createDevice = useCreateDevice();
  const updateDevice = useUpdateDevice();
  const { data: locationsList } = useLocations();
  const { data: departmentsList } = useDepartments();

  const form = useForm<FormValues>({
    resolver: zodResolver(deviceSchema),
    defaultValues: {
      name: "",
      category: "other",
      status: "new",
      manufacturer: "",
      model: "",
      serial_number: "",
      asset_tag: "",
      purchase_date: "",
      purchase_cost: "",
      warranty_expiration: "",
      supplier: "",
      location: "",
      department: "",
      location_id: "",
      department_id: "",
      responsible_person: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (device) {
      form.reset({
        name: device.name,
        category: device.category,
        status: device.status,
        manufacturer: device.manufacturer || "",
        model: device.model || "",
        serial_number: device.serial_number || "",
        asset_tag: device.asset_tag || "",
        purchase_date: device.purchase_date || "",
        purchase_cost: device.purchase_cost?.toString() || "",
        warranty_expiration: device.warranty_expiration || "",
        supplier: device.supplier || "",
        location: device.location || "",
        department: device.department || "",
        location_id: (device as any).location_id || "",
        department_id: (device as any).department_id || "",
        responsible_person: device.responsible_person || "",
        notes: device.notes || "",
      });
    }
  }, [device, form]);

  const onSubmit = (values: FormValues) => {
    const payload = {
      name: values.name,
      category: values.category as DeviceCategory,
      status: values.status as DeviceStatus,
      manufacturer: values.manufacturer || null,
      model: values.model || null,
      serial_number: values.serial_number || null,
      asset_tag: values.asset_tag || null,
      purchase_date: values.purchase_date || null,
      purchase_cost: values.purchase_cost ? parseFloat(values.purchase_cost) : null,
      warranty_expiration: values.warranty_expiration || null,
      supplier: values.supplier || null,
      location: values.location || null,
      department: values.department || null,
      location_id: values.location_id || null,
      department_id: values.department_id || null,
      responsible_person: values.responsible_person || null,
      notes: values.notes || null,
      custom_fields: device?.custom_fields || {},
    };

    if (isEdit) {
      updateDevice.mutate({ id, ...payload }, { onSuccess: () => navigate(`/devices/${id}`) });
    } else {
      createDevice.mutate(payload, { onSuccess: (d) => navigate(`/devices/${d.id}`) });
    }
  };

  const isPending = createDevice.isPending || updateDevice.isPending;

  if (isEdit && loadingDevice) {
    return (
      <div className="page-container flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="page-container max-w-3xl">
      <Button variant="ghost" className="mb-4" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <h1 className="page-title">{isEdit ? "Edit Device" : "Add Device"}</h1>
      <p className="page-subtitle">
        {isEdit ? "Update device information" : "Register a new device in the system"}
      </p>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Label htmlFor="name">Device Name *</Label>
              <Input id="name" {...form.register("name")} />
              {form.formState.errors.name && (
                <p className="text-sm text-destructive mt-1">{form.formState.errors.name.message}</p>
              )}
            </div>
            <div>
              <Label>Category</Label>
              <Select value={form.watch("category")} onValueChange={(v) => form.setValue("category", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(DEVICE_CATEGORY_LABELS).map(([val, label]) => (
                    <SelectItem key={val} value={val}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.watch("status")} onValueChange={(v) => form.setValue("status", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(DEVICE_STATUS_LABELS).map(([val, label]) => (
                    <SelectItem key={val} value={val}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="manufacturer">Manufacturer</Label>
              <Input id="manufacturer" {...form.register("manufacturer")} />
            </div>
            <div>
              <Label htmlFor="model">Model</Label>
              <Input id="model" {...form.register("model")} />
            </div>
            <div>
              <Label htmlFor="serial_number">Serial Number</Label>
              <Input id="serial_number" {...form.register("serial_number")} />
            </div>
            <div>
              <Label htmlFor="asset_tag">Asset Tag</Label>
              <Input id="asset_tag" {...form.register("asset_tag")} />
            </div>
          </CardContent>
        </Card>

        {/* Procurement */}
        <Card>
          <CardHeader><CardTitle className="text-base">Procurement</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="purchase_date">Purchase Date</Label>
              <Input id="purchase_date" type="date" {...form.register("purchase_date")} />
            </div>
            <div>
              <Label htmlFor="purchase_cost">Purchase Cost</Label>
              <Input id="purchase_cost" type="number" step="0.01" {...form.register("purchase_cost")} />
            </div>
            <div>
              <Label htmlFor="warranty_expiration">Warranty Expiration</Label>
              <Input id="warranty_expiration" type="date" {...form.register("warranty_expiration")} />
            </div>
            <div>
              <Label htmlFor="supplier">Supplier</Label>
              <Input id="supplier" {...form.register("supplier")} />
            </div>
          </CardContent>
        </Card>

        {/* Organization */}
        <Card>
          <CardHeader><CardTitle className="text-base">Organization</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Location</Label>
              <Select
                value={form.watch("location_id") || "none"}
                onValueChange={(v) => form.setValue("location_id", v === "none" ? "" : v)}
              >
                <SelectTrigger><SelectValue placeholder="Select location" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {locationsList?.map((l) => (
                    <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Department</Label>
              <Select
                value={form.watch("department_id") || "none"}
                onValueChange={(v) => form.setValue("department_id", v === "none" ? "" : v)}
              >
                <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {departmentsList?.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="responsible_person">Responsible Person</Label>
              <Input id="responsible_person" {...form.register("responsible_person")} />
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card>
          <CardHeader><CardTitle className="text-base">Notes</CardTitle></CardHeader>
          <CardContent>
            <Textarea id="notes" rows={4} {...form.register("notes")} placeholder="Additional notes about this device..." />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            {isEdit ? "Save Changes" : "Create Device"}
          </Button>
        </div>
      </form>
    </div>
  );
}
