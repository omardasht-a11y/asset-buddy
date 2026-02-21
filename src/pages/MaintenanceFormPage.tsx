import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useMaintenanceRecord,
  useCreateMaintenanceRecord,
  useUpdateMaintenanceRecord,
  MAINTENANCE_TYPE_LABELS,
  MAINTENANCE_STATUS_LABELS,
} from "@/hooks/useMaintenanceHistory";
import { useDevices } from "@/hooks/useDevices";
import { useTickets } from "@/hooks/useTickets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  device_id: z.string().min(1, "Device is required"),
  ticket_id: z.string().optional(),
  maintenance_type: z.enum(["preventive", "corrective", "inspection", "calibration", "replacement", "other"] as const),
  status: z.enum(["scheduled", "in_progress", "completed", "cancelled"] as const),
  description: z.string().optional(),
  work_performed: z.string().optional(),
  parts_used: z.string().optional(),
  labor_hours: z.string().optional(),
  cost: z.string().optional(),
  started_at: z.string().optional(),
  completed_at: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function MaintenanceFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: record, isLoading } = useMaintenanceRecord(id);
  const { data: devices } = useDevices();
  const { data: tickets } = useTickets();
  const createRecord = useCreateMaintenanceRecord();
  const updateRecord = useUpdateMaintenanceRecord();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      device_id: "",
      ticket_id: "",
      maintenance_type: "corrective",
      status: "completed",
      description: "",
      work_performed: "",
      parts_used: "",
      labor_hours: "",
      cost: "",
      started_at: "",
      completed_at: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (record && isEdit) {
      form.reset({
        title: record.title,
        device_id: record.device_id,
        ticket_id: record.ticket_id || "",
        maintenance_type: record.maintenance_type,
        status: record.status,
        description: record.description || "",
        work_performed: record.work_performed || "",
        parts_used: record.parts_used || "",
        labor_hours: record.labor_hours?.toString() || "",
        cost: record.cost?.toString() || "",
        started_at: record.started_at ? record.started_at.slice(0, 16) : "",
        completed_at: record.completed_at ? record.completed_at.slice(0, 16) : "",
        notes: record.notes || "",
      });
    }
  }, [record, isEdit, form]);

  const onSubmit = async (values: FormValues) => {
    const payload: any = {
      title: values.title,
      device_id: values.device_id,
      ticket_id: values.ticket_id || null,
      maintenance_type: values.maintenance_type,
      status: values.status,
      description: values.description || null,
      work_performed: values.work_performed || null,
      parts_used: values.parts_used || null,
      labor_hours: values.labor_hours ? parseFloat(values.labor_hours) : null,
      cost: values.cost ? parseFloat(values.cost) : null,
      started_at: values.started_at || null,
      completed_at: values.completed_at || null,
      notes: values.notes || null,
    };

    if (isEdit) {
      await updateRecord.mutateAsync({ id, ...payload });
    } else {
      await createRecord.mutateAsync(payload);
    }
    navigate("/maintenance");
  };

  if (isEdit && isLoading) return <div className="p-6 text-muted-foreground">Loading...</div>;

  return (
    <div className="p-4 md:p-6 max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/maintenance")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h1 className="text-2xl font-bold">{isEdit ? "Edit Record" : "New Maintenance Record"}</h1>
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

            <FormField control={form.control} name="ticket_id" render={({ field }) => (
              <FormItem>
                <FormLabel>Related Ticket</FormLabel>
                <Select value={field.value || "none"} onValueChange={(v) => field.onChange(v === "none" ? "" : v)}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select ticket" /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {tickets?.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField control={form.control} name="maintenance_type" render={({ field }) => (
              <FormItem>
                <FormLabel>Type</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    {Object.entries(MAINTENANCE_TYPE_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="status" render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    {Object.entries(MAINTENANCE_STATUS_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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

          <FormField control={form.control} name="work_performed" render={({ field }) => (
            <FormItem>
              <FormLabel>Work Performed</FormLabel>
              <FormControl><Textarea rows={3} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField control={form.control} name="parts_used" render={({ field }) => (
              <FormItem>
                <FormLabel>Parts Used</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="labor_hours" render={({ field }) => (
              <FormItem>
                <FormLabel>Labor Hours</FormLabel>
                <FormControl><Input type="number" step="0.5" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField control={form.control} name="cost" render={({ field }) => (
              <FormItem>
                <FormLabel>Cost</FormLabel>
                <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="started_at" render={({ field }) => (
              <FormItem>
                <FormLabel>Started At</FormLabel>
                <FormControl><Input type="datetime-local" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField control={form.control} name="completed_at" render={({ field }) => (
              <FormItem>
                <FormLabel>Completed At</FormLabel>
                <FormControl><Input type="datetime-local" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="notes" render={({ field }) => (
              <FormItem>
                <FormLabel>Notes</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={createRecord.isPending || updateRecord.isPending}>
              {isEdit ? "Save Changes" : "Create Record"}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate("/maintenance")}>Cancel</Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
