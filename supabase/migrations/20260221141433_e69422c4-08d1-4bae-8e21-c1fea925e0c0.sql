
-- Create maintenance_history table to track work logs and maintenance records for devices
CREATE TABLE public.maintenance_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  device_id UUID NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  ticket_id UUID REFERENCES public.tickets(id) ON DELETE SET NULL,
  performed_by UUID,
  maintenance_type TEXT NOT NULL CHECK (maintenance_type IN ('preventive', 'corrective', 'inspection', 'calibration', 'replacement', 'other')),
  title TEXT NOT NULL,
  description TEXT,
  work_performed TEXT,
  parts_used TEXT,
  labor_hours NUMERIC,
  cost NUMERIC,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.maintenance_history ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Authenticated users can view maintenance history"
ON public.maintenance_history FOR SELECT USING (true);

CREATE POLICY "Admin and technician can create maintenance history"
ON public.maintenance_history FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'technician'::app_role));

CREATE POLICY "Admin and technician can update maintenance history"
ON public.maintenance_history FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'technician'::app_role));

CREATE POLICY "Admin can delete maintenance history"
ON public.maintenance_history FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_maintenance_history_updated_at
BEFORE UPDATE ON public.maintenance_history
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
