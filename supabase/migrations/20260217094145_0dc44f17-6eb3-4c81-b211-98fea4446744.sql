
-- Device lifecycle status enum
CREATE TYPE public.device_status AS ENUM ('new', 'in_service', 'under_repair', 'out_of_service', 'retired');

-- Device categories enum
CREATE TYPE public.device_category AS ENUM ('computer', 'printer', 'network', 'server', 'mobile', 'hvac', 'electrical', 'plumbing', 'medical', 'industrial', 'vehicle', 'furniture', 'other');

-- Devices table
CREATE TABLE public.devices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category public.device_category NOT NULL DEFAULT 'other',
  manufacturer TEXT,
  model TEXT,
  serial_number TEXT,
  asset_tag TEXT UNIQUE,
  purchase_date DATE,
  purchase_cost NUMERIC(12,2),
  warranty_expiration DATE,
  supplier TEXT,
  location TEXT,
  department TEXT,
  status public.device_status NOT NULL DEFAULT 'new',
  responsible_person TEXT,
  notes TEXT,
  custom_fields JSONB DEFAULT '{}',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_devices_status ON public.devices(status);
CREATE INDEX idx_devices_category ON public.devices(category);
CREATE INDEX idx_devices_department ON public.devices(department);
CREATE INDEX idx_devices_asset_tag ON public.devices(asset_tag);
CREATE INDEX idx_devices_serial_number ON public.devices(serial_number);

-- Enable RLS
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;

-- RLS Policies: All authenticated users can view devices
CREATE POLICY "Authenticated users can view devices"
ON public.devices FOR SELECT
TO authenticated
USING (true);

-- Admin and technician can insert devices
CREATE POLICY "Admin and technician can create devices"
ON public.devices FOR INSERT
TO authenticated
WITH CHECK (
  has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'technician'::app_role)
);

-- Admin and technician can update devices
CREATE POLICY "Admin and technician can update devices"
ON public.devices FOR UPDATE
TO authenticated
USING (
  has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'technician'::app_role)
);

-- Only admin can delete devices
CREATE POLICY "Admin can delete devices"
ON public.devices FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Updated_at trigger
CREATE TRIGGER update_devices_updated_at
BEFORE UPDATE ON public.devices
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
