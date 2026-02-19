
-- Ticket status enum
CREATE TYPE public.ticket_status AS ENUM ('open', 'assigned', 'in_progress', 'quality_check', 'closed');

-- Ticket priority enum
CREATE TYPE public.ticket_priority AS ENUM ('low', 'medium', 'high', 'critical');

-- Tickets table
CREATE TABLE public.tickets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status ticket_status NOT NULL DEFAULT 'open',
  priority ticket_priority NOT NULL DEFAULT 'medium',
  device_id UUID REFERENCES public.devices(id) ON DELETE SET NULL,
  location_id UUID REFERENCES public.locations(id) ON DELETE SET NULL,
  department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  assigned_to UUID,
  created_by UUID,
  closed_at TIMESTAMP WITH TIME ZONE,
  due_date DATE,
  resolution_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Ticket comments table
CREATE TABLE public.ticket_comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_id UUID NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_comments ENABLE ROW LEVEL SECURITY;

-- Tickets RLS policies
CREATE POLICY "Authenticated users can view tickets"
  ON public.tickets FOR SELECT USING (true);

CREATE POLICY "Admin and technician can create tickets"
  ON public.tickets FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'technician'));

CREATE POLICY "Admin and technician can update tickets"
  ON public.tickets FOR UPDATE
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'technician'));

CREATE POLICY "Admin can delete tickets"
  ON public.tickets FOR DELETE
  USING (has_role(auth.uid(), 'admin'));

-- Ticket comments RLS policies
CREATE POLICY "Authenticated users can view comments"
  ON public.ticket_comments FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create comments"
  ON public.ticket_comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments"
  ON public.ticket_comments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admin can delete any comment"
  ON public.ticket_comments FOR DELETE
  USING (has_role(auth.uid(), 'admin'));

-- Update trigger for tickets
CREATE TRIGGER update_tickets_updated_at
  BEFORE UPDATE ON public.tickets
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
