import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export type PMFrequency = "daily" | "weekly" | "biweekly" | "monthly" | "quarterly" | "semi_annual" | "annual";
export type PMMaintenanceType = "preventive" | "inspection" | "calibration" | "replacement" | "other";

export interface PreventiveMaintenanceRecord {
  id: string;
  device_id: string;
  title: string;
  description: string | null;
  maintenance_type: PMMaintenanceType;
  frequency: PMFrequency;
  interval_value: number;
  start_date: string;
  next_due_date: string;
  last_performed_date: string | null;
  assigned_to: string | null;
  estimated_hours: number | null;
  estimated_cost: number | null;
  checklist: any[];
  is_active: boolean;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export type PMInsert = Omit<PreventiveMaintenanceRecord, "id" | "created_at" | "updated_at">;
export type PMUpdate = Partial<PMInsert>;

interface UsePMOptions {
  search?: string;
  device_id?: string;
  maintenance_type?: string;
  is_active?: boolean;
}

export function usePreventiveMaintenance(options: UsePMOptions = {}) {
  const { search, device_id, maintenance_type, is_active } = options;
  return useQuery({
    queryKey: ["preventive_maintenance", { search, device_id, maintenance_type, is_active }],
    queryFn: async () => {
      let query = supabase
        .from("preventive_maintenance" as any)
        .select("*")
        .order("next_due_date", { ascending: true });
      if (search) {
        query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
      }
      if (device_id) query = query.eq("device_id", device_id);
      if (maintenance_type) query = query.eq("maintenance_type", maintenance_type);
      if (is_active !== undefined) query = query.eq("is_active", is_active);
      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as PreventiveMaintenanceRecord[];
    },
  });
}

export function usePreventiveMaintenanceRecord(id: string | undefined) {
  return useQuery({
    queryKey: ["preventive_maintenance_record", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("preventive_maintenance" as any)
        .select("*")
        .eq("id", id!)
        .single();
      if (error) throw error;
      return data as unknown as PreventiveMaintenanceRecord;
    },
  });
}

export function useCreatePreventiveMaintenance() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (record: Omit<PMInsert, "created_by">) => {
      const { data, error } = await supabase
        .from("preventive_maintenance" as any)
        .insert({ ...record, created_by: user?.id ?? null } as any)
        .select()
        .single();
      if (error) throw error;
      return data as unknown as PreventiveMaintenanceRecord;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["preventive_maintenance"] });
      toast({ title: "Schedule created", description: "Preventive maintenance schedule has been added." });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export function useUpdatePreventiveMaintenance() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async ({ id, ...updates }: PMUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("preventive_maintenance" as any)
        .update(updates as any)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as unknown as PreventiveMaintenanceRecord;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["preventive_maintenance"] });
      qc.invalidateQueries({ queryKey: ["preventive_maintenance_record", data.id] });
      toast({ title: "Schedule updated", description: "Changes saved successfully." });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export function useDeletePreventiveMaintenance() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("preventive_maintenance" as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["preventive_maintenance"] });
      toast({ title: "Schedule deleted" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export const PM_FREQUENCY_LABELS: Record<PMFrequency, string> = {
  daily: "Daily",
  weekly: "Weekly",
  biweekly: "Biweekly",
  monthly: "Monthly",
  quarterly: "Quarterly",
  semi_annual: "Semi-Annual",
  annual: "Annual",
};

export const PM_TYPE_LABELS: Record<PMMaintenanceType, string> = {
  preventive: "Preventive",
  inspection: "Inspection",
  calibration: "Calibration",
  replacement: "Replacement",
  other: "Other",
};

export const PM_FREQUENCY_COLORS: Record<PMFrequency, string> = {
  daily: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  weekly: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  biweekly: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  monthly: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  quarterly: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  semi_annual: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
  annual: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

export const PM_TYPE_COLORS: Record<PMMaintenanceType, string> = {
  preventive: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  inspection: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  calibration: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
  replacement: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  other: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};
