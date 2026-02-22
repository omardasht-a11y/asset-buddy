
-- Preventive Maintenance Schedules
CREATE TABLE public.preventive_maintenance (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  device_id UUID NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  maintenance_type TEXT NOT NULL,
  frequency TEXT NOT NULL DEFAULT 'monthly',
  interval_value INTEGER NOT NULL DEFAULT 1,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  next_due_date DATE NOT NULL DEFAULT CURRENT_DATE,
  last_performed_date DATE,
  assigned_to UUID,
  estimated_hours NUMERIC,
  estimated_cost NUMERIC,
  checklist JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT valid_frequency CHECK (frequency IN ('daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'semi_annual', 'annual')),
  CONSTRAINT valid_maintenance_type CHECK (maintenance_type IN ('preventive', 'inspection', 'calibration', 'replacement', 'other')),
  CONSTRAINT valid_interval CHECK (interval_value > 0)
);

-- Enable RLS
ALTER TABLE public.preventive_maintenance ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Authenticated users can view preventive maintenance"
  ON public.preventive_maintenance FOR SELECT
  USING (true);

CREATE POLICY "Admin and technician can create preventive maintenance"
  ON public.preventive_maintenance FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'technician'::app_role));

CREATE POLICY "Admin and technician can update preventive maintenance"
  ON public.preventive_maintenance FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'technician'::app_role));

CREATE POLICY "Admin can delete preventive maintenance"
  ON public.preventive_maintenance FOR DELETE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Updated_at trigger
CREATE TRIGGER update_preventive_maintenance_updated_at
  BEFORE UPDATE ON public.preventive_maintenance
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
