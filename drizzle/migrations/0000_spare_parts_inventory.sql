CREATE TABLE public.spare_parts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  part_number TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  manufacturer TEXT,
  supplier TEXT,
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  minimum_stock INTEGER NOT NULL DEFAULT 0 CHECK (minimum_stock >= 0),
  unit_cost NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
  warranty_expiration DATE,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.spare_parts TO authenticated;
GRANT ALL ON public.spare_parts TO service_role;
ALTER TABLE public.spare_parts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can view spare parts"
  ON public.spare_parts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and technicians can create spare parts"
  ON public.spare_parts FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) OR (SELECT public.has_role((SELECT auth.uid()), 'technician'::public.app_role)));
CREATE POLICY "Admins and technicians can update spare parts"
  ON public.spare_parts FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) OR (SELECT public.has_role((SELECT auth.uid()), 'technician'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) OR (SELECT public.has_role((SELECT auth.uid()), 'technician'::public.app_role)));
CREATE POLICY "Admins can delete spare parts"
  ON public.spare_parts FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE TRIGGER update_spare_parts_updated_at
  BEFORE UPDATE ON public.spare_parts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.spare_part_compatibility (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  spare_part_id UUID NOT NULL REFERENCES public.spare_parts(id) ON DELETE CASCADE,
  manufacturer TEXT NOT NULL,
  model TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT spare_part_compatibility_unique_model UNIQUE (spare_part_id, manufacturer, model)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.spare_part_compatibility TO authenticated;
GRANT ALL ON public.spare_part_compatibility TO service_role;
ALTER TABLE public.spare_part_compatibility ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can view spare part compatibility"
  ON public.spare_part_compatibility FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and technicians can add spare part compatibility"
  ON public.spare_part_compatibility FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) OR (SELECT public.has_role((SELECT auth.uid()), 'technician'::public.app_role)));
CREATE POLICY "Admins and technicians can update spare part compatibility"
  ON public.spare_part_compatibility FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) OR (SELECT public.has_role((SELECT auth.uid()), 'technician'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) OR (SELECT public.has_role((SELECT auth.uid()), 'technician'::public.app_role)));
CREATE POLICY "Admins can delete spare part compatibility"
  ON public.spare_part_compatibility FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE INDEX spare_part_compatibility_spare_part_id_idx ON public.spare_part_compatibility (spare_part_id);

CREATE TABLE public.ticket_part_usage (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  spare_part_id UUID NOT NULL REFERENCES public.spare_parts(id) ON DELETE RESTRICT,
  ticket_id UUID NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_cost NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
  used_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ticket_part_usage TO authenticated;
GRANT ALL ON public.ticket_part_usage TO service_role;
ALTER TABLE public.ticket_part_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can view ticket part usage"
  ON public.ticket_part_usage FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and technicians can record ticket part usage"
  ON public.ticket_part_usage FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) OR (SELECT public.has_role((SELECT auth.uid()), 'technician'::public.app_role)));
CREATE POLICY "Admins and technicians can update ticket part usage"
  ON public.ticket_part_usage FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) OR (SELECT public.has_role((SELECT auth.uid()), 'technician'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) OR (SELECT public.has_role((SELECT auth.uid()), 'technician'::public.app_role)));
CREATE POLICY "Admins can delete ticket part usage"
  ON public.ticket_part_usage FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE INDEX ticket_part_usage_spare_part_id_idx ON public.ticket_part_usage (spare_part_id);
CREATE INDEX ticket_part_usage_ticket_id_idx ON public.ticket_part_usage (ticket_id);

CREATE OR REPLACE FUNCTION public.adjust_spare_part_stock_for_usage()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.spare_parts
      SET stock_quantity = stock_quantity - NEW.quantity
      WHERE id = NEW.spare_part_id AND stock_quantity >= NEW.quantity;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Insufficient stock for this part';
    END IF;
    SELECT unit_cost INTO NEW.unit_cost FROM public.spare_parts WHERE id = NEW.spare_part_id;
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    UPDATE public.spare_parts
      SET stock_quantity = stock_quantity + OLD.quantity
      WHERE id = OLD.spare_part_id;
    UPDATE public.spare_parts
      SET stock_quantity = stock_quantity - NEW.quantity
      WHERE id = NEW.spare_part_id AND stock_quantity >= NEW.quantity;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Insufficient stock for this part';
    END IF;
    IF NEW.spare_part_id IS DISTINCT FROM OLD.spare_part_id THEN
      SELECT unit_cost INTO NEW.unit_cost FROM public.spare_parts WHERE id = NEW.spare_part_id;
    END IF;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.spare_parts
      SET stock_quantity = stock_quantity + OLD.quantity
      WHERE id = OLD.spare_part_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.adjust_spare_part_stock_for_usage() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.adjust_spare_part_stock_for_usage() TO service_role;
CREATE TRIGGER adjust_spare_part_stock_on_ticket_usage
  BEFORE INSERT OR UPDATE OR DELETE ON public.ticket_part_usage
  FOR EACH ROW EXECUTE FUNCTION public.adjust_spare_part_stock_for_usage();