
-- Create locations table
CREATE TABLE public.locations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT,
  building TEXT,
  floor TEXT,
  parent_id UUID REFERENCES public.locations(id) ON DELETE SET NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create departments table
CREATE TABLE public.departments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  manager TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;

-- RLS for locations
CREATE POLICY "Authenticated users can view locations"
ON public.locations FOR SELECT
USING (true);

CREATE POLICY "Admin and technician can create locations"
ON public.locations FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'technician'::app_role));

CREATE POLICY "Admin and technician can update locations"
ON public.locations FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'technician'::app_role));

CREATE POLICY "Admin can delete locations"
ON public.locations FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS for departments
CREATE POLICY "Authenticated users can view departments"
ON public.departments FOR SELECT
USING (true);

CREATE POLICY "Admin can create departments"
ON public.departments FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admin can update departments"
ON public.departments FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admin can delete departments"
ON public.departments FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add foreign key columns to devices (keep old text columns for now, migrate later)
ALTER TABLE public.devices ADD COLUMN location_id UUID REFERENCES public.locations(id) ON DELETE SET NULL;
ALTER TABLE public.devices ADD COLUMN department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL;

-- Triggers for updated_at
CREATE TRIGGER update_locations_updated_at
BEFORE UPDATE ON public.locations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_departments_updated_at
BEFORE UPDATE ON public.departments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
