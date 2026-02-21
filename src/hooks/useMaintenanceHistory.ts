import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export type MaintenanceType = "preventive" | "corrective" | "inspection" | "calibration" | "replacement" | "other";
export type MaintenanceStatus = "scheduled" | "in_progress" | "completed" | "cancelled";

export interface MaintenanceRecord {
  id: string;
  device_id: string;
  ticket_id: string | null;
  performed_by: string | null;
  maintenance_type: MaintenanceType;
  title: string;
  description: string | null;
  work_performed: string | null;
  parts_used: string | null;
  labor_hours: number | null;
  cost: number | null;
  started_at: string | null;
  completed_at: string | null;
  status: MaintenanceStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type MaintenanceInsert = Omit<MaintenanceRecord, "id" | "created_at" | "updated_at">;
export type MaintenanceUpdate = Partial<MaintenanceInsert>;

interface UseMaintenanceHistoryOptions {
  search?: string;
  device_id?: string;
  maintenance_type?: string;
  status?: string;
}

export function useMaintenanceHistory(options: UseMaintenanceHistoryOptions = {}) {
  const { search, device_id, maintenance_type, status } = options;
  return useQuery({
    queryKey: ["maintenance_history", { search, device_id, maintenance_type, status }],
    queryFn: async () => {
      let query = supabase
        .from("maintenance_history" as any)
        .select("*")
        .order("created_at", { ascending: false });
      if (search) {
        query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%,work_performed.ilike.%${search}%`);
      }
      if (device_id) query = query.eq("device_id", device_id);
      if (maintenance_type) query = query.eq("maintenance_type", maintenance_type);
      if (status) query = query.eq("status", status);
      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as MaintenanceRecord[];
    },
  });
}

export function useMaintenanceRecord(id: string | undefined) {
  return useQuery({
    queryKey: ["maintenance_record", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("maintenance_history" as any)
        .select("*")
        .eq("id", id!)
        .single();
      if (error) throw error;
      return data as unknown as MaintenanceRecord;
    },
  });
}

export function useDeviceMaintenanceHistory(deviceId: string | undefined) {
  return useQuery({
    queryKey: ["maintenance_history", "device", deviceId],
    enabled: !!deviceId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("maintenance_history" as any)
        .select("*")
        .eq("device_id", deviceId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as MaintenanceRecord[];
    },
  });
}

export function useCreateMaintenanceRecord() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (record: Omit<MaintenanceInsert, "performed_by">) => {
      const { data, error } = await supabase
        .from("maintenance_history" as any)
        .insert({ ...record, performed_by: user?.id ?? null } as any)
        .select()
        .single();
      if (error) throw error;
      return data as unknown as MaintenanceRecord;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["maintenance_history"] });
      toast({ title: "Record created", description: "Maintenance record has been added." });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export function useUpdateMaintenanceRecord() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async ({ id, ...updates }: MaintenanceUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("maintenance_history" as any)
        .update(updates as any)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as unknown as MaintenanceRecord;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["maintenance_history"] });
      qc.invalidateQueries({ queryKey: ["maintenance_record", data.id] });
      toast({ title: "Record updated", description: "Changes saved successfully." });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export function useDeleteMaintenanceRecord() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("maintenance_history" as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["maintenance_history"] });
      toast({ title: "Record deleted" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export const MAINTENANCE_TYPE_LABELS: Record<MaintenanceType, string> = {
  preventive: "Preventive",
  corrective: "Corrective",
  inspection: "Inspection",
  calibration: "Calibration",
  replacement: "Replacement",
  other: "Other",
};

export const MAINTENANCE_STATUS_LABELS: Record<MaintenanceStatus, string> = {
  scheduled: "Scheduled",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const MAINTENANCE_TYPE_COLORS: Record<MaintenanceType, string> = {
  preventive: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  corrective: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  inspection: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  calibration: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
  replacement: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  other: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

export const MAINTENANCE_STATUS_COLORS: Record<MaintenanceStatus, string> = {
  scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  in_progress: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  cancelled: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};
