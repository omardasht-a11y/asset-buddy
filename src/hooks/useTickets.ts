import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export type TicketStatus = "open" | "assigned" | "in_progress" | "quality_check" | "closed";
export type TicketPriority = "low" | "medium" | "high" | "critical";

export interface Ticket {
  id: string;
  title: string;
  description: string | null;
  status: TicketStatus;
  priority: TicketPriority;
  device_id: string | null;
  location_id: string | null;
  department_id: string | null;
  assigned_to: string | null;
  created_by: string | null;
  closed_at: string | null;
  due_date: string | null;
  resolution_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface TicketComment {
  id: string;
  ticket_id: string;
  user_id: string;
  content: string;
  created_at: string;
}

export type TicketInsert = Omit<Ticket, "id" | "created_at" | "updated_at">;
export type TicketUpdate = Partial<TicketInsert>;

interface UseTicketsOptions {
  search?: string;
  status?: string;
  priority?: string;
}

export function useTickets(options: UseTicketsOptions = {}) {
  const { search, status, priority } = options;
  return useQuery({
    queryKey: ["tickets", { search, status, priority }],
    queryFn: async () => {
      let query = supabase
        .from("tickets" as any)
        .select("*")
        .order("created_at", { ascending: false });
      if (search) {
        query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
      }
      if (status) query = query.eq("status", status);
      if (priority) query = query.eq("priority", priority);
      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as Ticket[];
    },
  });
}

export function useTicket(id: string | undefined) {
  return useQuery({
    queryKey: ["ticket", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tickets" as any)
        .select("*")
        .eq("id", id!)
        .single();
      if (error) throw error;
      return data as unknown as Ticket;
    },
  });
}

export function useCreateTicket() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (ticket: Omit<TicketInsert, "created_by">) => {
      const { data, error } = await supabase
        .from("tickets" as any)
        .insert({ ...ticket, created_by: user?.id ?? null } as any)
        .select()
        .single();
      if (error) throw error;
      return data as unknown as Ticket;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tickets"] });
      toast({ title: "Ticket created", description: "The ticket has been created successfully." });
    },
    onError: (e: Error) => toast({ title: "Error creating ticket", description: e.message, variant: "destructive" }),
  });
}

export function useUpdateTicket() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async ({ id, ...updates }: TicketUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("tickets" as any)
        .update(updates as any)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as unknown as Ticket;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["tickets"] });
      qc.invalidateQueries({ queryKey: ["ticket", data.id] });
      toast({ title: "Ticket updated", description: "Changes saved successfully." });
    },
    onError: (e: Error) => toast({ title: "Error updating ticket", description: e.message, variant: "destructive" }),
  });
}

export function useDeleteTicket() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tickets" as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tickets"] });
      toast({ title: "Ticket deleted" });
    },
    onError: (e: Error) => toast({ title: "Error deleting ticket", description: e.message, variant: "destructive" }),
  });
}

// Comments
export function useTicketComments(ticketId: string | undefined) {
  return useQuery({
    queryKey: ["ticket_comments", ticketId],
    enabled: !!ticketId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ticket_comments" as any)
        .select("*")
        .eq("ticket_id", ticketId!)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as unknown as TicketComment[];
    },
  });
}

export function useCreateTicketComment() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async ({ ticket_id, content }: { ticket_id: string; content: string }) => {
      const { data, error } = await supabase
        .from("ticket_comments" as any)
        .insert({ ticket_id, content, user_id: user?.id } as any)
        .select()
        .single();
      if (error) throw error;
      return data as unknown as TicketComment;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["ticket_comments", data.ticket_id] });
      toast({ title: "Comment added" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  open: "Open",
  assigned: "Assigned",
  in_progress: "In Progress",
  quality_check: "Quality Check",
  closed: "Closed",
};

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export const TICKET_STATUS_COLORS: Record<TicketStatus, string> = {
  open: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  assigned: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  in_progress: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  quality_check: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  closed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

export const TICKET_PRIORITY_COLORS: Record<TicketPriority, string> = {
  low: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
  medium: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  critical: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};
