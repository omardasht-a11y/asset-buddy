import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface SparePart {
  id: string;
  part_number: string;
  name: string;
  description: string | null;
  category: string | null;
  manufacturer: string | null;
  supplier: string | null;
  stock_quantity: number;
  minimum_stock: number;
  unit_cost: number;
  warranty_expiration: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface SparePartCompatibility {
  id: string;
  spare_part_id: string;
  manufacturer: string;
  model: string;
  created_at: string;
}

export interface TicketPartUsage {
  id: string;
  spare_part_id: string;
  ticket_id: string;
  quantity: number;
  unit_cost: number;
  used_at: string;
  created_by: string | null;
  created_at: string;
}

export type SparePartInput = Omit<SparePart, "id" | "created_by" | "created_at" | "updated_at">;

const sparePartsKey = ["spare-parts"];

export function useSpareParts(search = "") {
  return useQuery({
    queryKey: [...sparePartsKey, search],
    queryFn: async () => {
      let query = supabase.from("spare_parts").select("*").order("name");
      if (search.trim()) {
        const term = search.trim().replace(/[%_,]/g, " ");
        query = query.or(`part_number.ilike.%${term}%,name.ilike.%${term}%,supplier.ilike.%${term}%,manufacturer.ilike.%${term}%`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data as SparePart[];
    },
  });
}

export function useSparePart(id: string | undefined) {
  return useQuery({
    queryKey: [...sparePartsKey, id],
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) throw new Error("A part is required");
      const { data, error } = await supabase.from("spare_parts").select("*").eq("id", id).single();
      if (error) throw error;
      return data as SparePart;
    },
  });
}

export function useSparePartCompatibility(sparePartId: string | undefined) {
  return useQuery({
    queryKey: ["spare-part-compatibility", sparePartId],
    enabled: Boolean(sparePartId),
    queryFn: async () => {
      if (!sparePartId) throw new Error("A part is required");
      const { data, error } = await supabase
        .from("spare_part_compatibility")
        .select("*")
        .eq("spare_part_id", sparePartId)
        .order("manufacturer")
        .order("model");
      if (error) throw error;
      return data as SparePartCompatibility[];
    },
  });
}

export function useTicketPartUsage(sparePartId: string | undefined) {
  return useQuery({
    queryKey: ["ticket-part-usage", sparePartId],
    enabled: Boolean(sparePartId),
    queryFn: async () => {
      if (!sparePartId) throw new Error("A part is required");
      const { data, error } = await supabase
        .from("ticket_part_usage")
        .select("*")
        .eq("spare_part_id", sparePartId)
        .order("used_at", { ascending: false });
      if (error) throw error;
      return data as TicketPartUsage[];
    },
  });
}

export function useCreateSparePart() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (part: SparePartInput) => {
      const { data, error } = await supabase
        .from("spare_parts")
        .insert({ ...part, created_by: user?.id ?? null })
        .select("*")
        .single();
      if (error) throw error;
      return data as SparePart;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sparePartsKey });
      toast({ title: "Part added", description: "The inventory record has been created." });
    },
    onError: (error: Error) => toast({ title: "Unable to add part", description: error.message, variant: "destructive" }),
  });
}

export function useUpdateSparePart() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<SparePartInput> & { id: string }) => {
      const { data, error } = await supabase.from("spare_parts").update(updates).eq("id", id).select("*").single();
      if (error) throw error;
      return data as SparePart;
    },
    onSuccess: (part) => {
      queryClient.invalidateQueries({ queryKey: sparePartsKey });
      queryClient.invalidateQueries({ queryKey: [...sparePartsKey, part.id] });
      toast({ title: "Part updated", description: "Inventory details have been saved." });
    },
    onError: (error: Error) => toast({ title: "Unable to update part", description: error.message, variant: "destructive" }),
  });
}

export function useDeleteSparePart() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("spare_parts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sparePartsKey });
      toast({ title: "Part deleted" });
    },
    onError: (error: Error) => toast({ title: "Unable to delete part", description: error.message, variant: "destructive" }),
  });
}

export function useAddPartCompatibility() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (compatibility: Omit<SparePartCompatibility, "id" | "created_at">) => {
      const { data, error } = await supabase.from("spare_part_compatibility").insert(compatibility).select("*").single();
      if (error) throw error;
      return data as SparePartCompatibility;
    },
    onSuccess: (row) => {
      queryClient.invalidateQueries({ queryKey: ["spare-part-compatibility", row.spare_part_id] });
      toast({ title: "Compatible model added" });
    },
    onError: (error: Error) => toast({ title: "Unable to add model", description: error.message, variant: "destructive" }),
  });
}

export function useDeletePartCompatibility() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id }: { id: string; sparePartId: string }) => {
      const { error } = await supabase.from("spare_part_compatibility").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["spare-part-compatibility", variables.sparePartId] });
      toast({ title: "Compatible model removed" });
    },
    onError: (error: Error) => toast({ title: "Unable to remove model", description: error.message, variant: "destructive" }),
  });
}

export function useRecordPartUsage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ sparePartId, ticketId, quantity }: { sparePartId: string; ticketId: string; quantity: number }) => {
      const { data, error } = await supabase
        .from("ticket_part_usage")
        .insert({ spare_part_id: sparePartId, ticket_id: ticketId, quantity, created_by: user?.id ?? null })
        .select("*")
        .single();
      if (error) throw error;
      return data as TicketPartUsage;
    },
    onSuccess: (usage) => {
      queryClient.invalidateQueries({ queryKey: ["ticket-part-usage", usage.spare_part_id] });
      queryClient.invalidateQueries({ queryKey: [...sparePartsKey, usage.spare_part_id] });
      queryClient.invalidateQueries({ queryKey: sparePartsKey });
      toast({ title: "Part usage recorded", description: "Available stock was updated." });
    },
    onError: (error: Error) => toast({ title: "Unable to record usage", description: error.message, variant: "destructive" }),
  });
}

export function useDeletePartUsage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id }: { id: string; sparePartId: string }) => {
      const { error } = await supabase.from("ticket_part_usage").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["ticket-part-usage", variables.sparePartId] });
      queryClient.invalidateQueries({ queryKey: [...sparePartsKey, variables.sparePartId] });
      queryClient.invalidateQueries({ queryKey: sparePartsKey });
      toast({ title: "Usage removed", description: "The recorded quantity was returned to stock." });
    },
    onError: (error: Error) => toast({ title: "Unable to remove usage", description: error.message, variant: "destructive" }),
  });
}