import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export type DeviceStatus = "new" | "in_service" | "under_repair" | "out_of_service" | "retired";
export type DeviceCategory = "computer" | "printer" | "network" | "server" | "mobile" | "hvac" | "electrical" | "plumbing" | "medical" | "industrial" | "vehicle" | "furniture" | "other";

export interface Device {
  id: string;
  name: string;
  category: DeviceCategory;
  manufacturer: string | null;
  model: string | null;
  serial_number: string | null;
  asset_tag: string | null;
  purchase_date: string | null;
  purchase_cost: number | null;
  warranty_expiration: string | null;
  supplier: string | null;
  location: string | null;
  department: string | null;
  location_id: string | null;
  department_id: string | null;
  status: DeviceStatus;
  responsible_person: string | null;
  notes: string | null;
  custom_fields: Record<string, unknown>;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export type DeviceInsert = Omit<Device, "id" | "created_at" | "updated_at">;
export type DeviceUpdate = Partial<DeviceInsert>;

interface UseDevicesOptions {
  search?: string;
  status?: string;
  category?: string;
}

export function useDevices(options: UseDevicesOptions = {}) {
  const { search, status, category } = options;

  return useQuery({
    queryKey: ["devices", { search, status, category }],
    queryFn: async () => {
      let query = supabase
        .from("devices")
        .select("*")
        .order("created_at", { ascending: false });

      if (search) {
        query = query.or(
          `name.ilike.%${search}%,serial_number.ilike.%${search}%,asset_tag.ilike.%${search}%,manufacturer.ilike.%${search}%,model.ilike.%${search}%`
        );
      }
      if (status) {
        query = query.eq("status", status as DeviceStatus);
      }
      if (category) {
        query = query.eq("category", category as DeviceCategory);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Device[];
    },
  });
}

export function useDevice(id: string | undefined) {
  return useQuery({
    queryKey: ["device", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("devices")
        .select("*")
        .eq("id", id!)
        .single();
      if (error) throw error;
      return data as Device;
    },
  });
}

export function useCreateDevice() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (device: Omit<DeviceInsert, "created_by">) => {
      const { data, error } = await supabase
        .from("devices")
        .insert({ ...device, custom_fields: (device.custom_fields ?? {}) as any, created_by: user?.id ?? null } as any)
        .select()
        .single();
      if (error) throw error;
      return data as Device;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["devices"] });
      toast({ title: "Device created", description: "The device has been added successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error creating device", description: error.message, variant: "destructive" });
    },
  });
}

export function useUpdateDevice() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: DeviceUpdate & { id: string }) => {
      const payload = { ...updates } as any;
      if (payload.custom_fields) payload.custom_fields = payload.custom_fields as any;
      const { data, error } = await supabase
        .from("devices")
        .update(payload)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as Device;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["devices"] });
      queryClient.invalidateQueries({ queryKey: ["device", data.id] });
      toast({ title: "Device updated", description: "Changes saved successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error updating device", description: error.message, variant: "destructive" });
    },
  });
}

export function useDeleteDevice() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("devices").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["devices"] });
      toast({ title: "Device deleted", description: "The device has been removed." });
    },
    onError: (error: Error) => {
      toast({ title: "Error deleting device", description: error.message, variant: "destructive" });
    },
  });
}

export const DEVICE_STATUS_LABELS: Record<DeviceStatus, string> = {
  new: "New",
  in_service: "In Service",
  under_repair: "Under Repair",
  out_of_service: "Out of Service",
  retired: "Retired",
};

export const DEVICE_CATEGORY_LABELS: Record<DeviceCategory, string> = {
  computer: "Computer",
  printer: "Printer",
  network: "Network",
  server: "Server",
  mobile: "Mobile",
  hvac: "HVAC",
  electrical: "Electrical",
  plumbing: "Plumbing",
  medical: "Medical",
  industrial: "Industrial",
  vehicle: "Vehicle",
  furniture: "Furniture",
  other: "Other",
};

export const DEVICE_STATUS_COLORS: Record<DeviceStatus, string> = {
  new: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  in_service: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  under_repair: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  out_of_service: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  retired: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};
