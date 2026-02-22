import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  usePreventiveMaintenanceRecord,
  useCreatePreventiveMaintenance,
  useUpdatePreventiveMaintenance,
  PM_TYPE_LABELS,
  PM_FREQUENCY_LABELS,
} from "@/hooks/usePreventiveMaintenance";
import { useDevices } from "@/hooks/useDevices";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription,
} from "@/components/ui/form";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  device_id: z.string().min(1, "Device is required"),
  maintenance_type: z.enum(["preventive", "inspection", "calibration", "replacement", "other"] as const),
  frequency: z.enum(["daily", "weekly", "biweekly", "monthly", "quarterly", "semi_annual", "annual"] as const),
  interval_value: z.coerce.number().min(1, "Must be at least 1"),
  start_date: z.string().min(1, "Start date is required"),
  next_due_date: z.string().min(1, "Next due date is required"),
  description: z.string().optional(),
  estimated_hours: z.string().optional(),
  estimated_cost: z.string().optional(),
  is_active: z.boolean(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function PreventiveMaintenanceFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: record, isLoading } = usePreventiveMaintenanceRecord(id);
  const { data: devices } = useDevices();
  const createRecord = useCreatePreventiveMaintenance();
  const updateRecord = useUpdatePreventiveMaintenance();

  const today = new Date().toISOString().split("T")[0];

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      device_id: "",
      maintenance_type: "preventive",
      frequency: "monthly",
      interval_value: 1,
      start_date: today,
      next_due_date: today,
      description: "",
      estimated_hours: "",
      estimated_cost: "",
      is_active: true,
      notes: "",
    },
  });

  useEffect(() => {
    if (record && isEdit) {
      form.reset({
        title: record.title,
        device_id: record.device_id,
        maintenance_type: record.maintenance_type,
        frequency: record.frequency,
        interval_value: record.interval_value,
        start_date: record.start_date,
        next_due_date: record.next_due_date,
        description: record.description || "",
        estimated_hours: record.estimated_hours?.toString() || "",
        estimated_cost: record.estimated_cost?.toString() || "",
        is_active: record.is_active,
        notes: record.notes || "",
      });
    }
  }, [record, isEdit, form]);

  const onSubmit = async (values: FormValues) => {
    const payload: any = {
      title: values.title,
      device_id: values.device_id,
      maintenance_type: values.maintenance_type,
      frequency: values.frequency,
      interval_value: values.interval_value,
      start_date: values.start_date,
      next_due_date: values.next_due_date,
      description: values.description || null,
      estimated_hours: values.estimated_hours ? parseFloat(values.estimated_hours) : null,
      estimated_cost: values.estimated_cost ? parseFloat(values.estimated_cost) : null,
      is_active: values.is_active,
      notes: values.notes || null,
    };

    if (isEdit) {
      await updateRecord.mutateAsync({ id, ...payload });
    } else {
      await createRecord.mutateAsync(payload);
    }
    navigate("/preventive-maintenance");
  };

  if (isEdit && isLoading) return <div className="p-6 text-muted-foreground">Loading...</div>;

  return (
    <div className="p-4 md:p-6 max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/preventive-maintenance")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h1 className="text-2xl font-bold">{isEdit ? "Edit Schedule" : "New PM Schedule"}</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField control={form.control} name="title" render={({ field }) => (
            <FormItem>
              <FormLabel>Title *</FormLabel>
              <FormControl><Input {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField control={form.control} name="device_id" render={({ field }) => (
              <FormItem>
                <FormLabel>Device *</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select device" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {devices?.map((d) => (
                      <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="maintenance_type" render={({ field }) => (
              <FormItem>
                <FormLabel>Type</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    {Object.entries(PM_TYPE_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField control={form.control} name="frequency" render={({ field }) => (
              <FormItem>
                <FormLabel>Frequency</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    {Object.entries(PM_FREQUENCY_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="interval_value" render={({ field }) => (
              <FormItem>
                <FormLabel>Interval</FormLabel>
                <FormControl><Input type="number" min={1} {...field} /></FormControl>
                <FormDescription>e.g. "2" with "Monthly" = every 2 months</FormDescription>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField control={form.control} name="start_date" render={({ field }) => (
              <FormItem>
                <FormLabel>Start Date *</FormLabel>
                <FormControl><Input type="date" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="next_due_date" render={({ field }) => (
              <FormItem>
                <FormLabel>Next Due Date *</FormLabel>
                <FormControl><Input type="date" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl><Textarea rows={3} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField control={form.control} name="estimated_hours" render={({ field }) => (
              <FormItem>
                <FormLabel>Estimated Hours</FormLabel>
                <FormControl><Input type="number" step="0.5" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="estimated_cost" render={({ field }) => (
              <FormItem>
                <FormLabel>Estimated Cost</FormLabel>
                <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <FormField control={form.control} name="notes" render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl><Textarea rows={2} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="is_active" render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <FormLabel>Active</FormLabel>
                <FormDescription>Enable or disable this maintenance schedule</FormDescription>
              </div>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItem>
          )} />

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={createRecord.isPending || updateRecord.isPending}>
              {isEdit ? "Save Changes" : "Create Schedule"}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate("/preventive-maintenance")}>Cancel</Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
