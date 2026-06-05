ALTER TABLE public.fitting_sessions ALTER COLUMN tailoring_order_id DROP NOT NULL;
ALTER TABLE public.fitting_sessions ADD COLUMN customer_id bigint;
ALTER TABLE public.fitting_sessions ADD COLUMN product_id bigint;
ALTER TABLE public.fitting_sessions ADD COLUMN customer_name character varying(255);
ALTER TABLE public.fitting_sessions ADD COLUMN customer_phone character varying(50);
ALTER TABLE public.fitting_sessions ADD COLUMN showroom character varying(255);

ALTER TABLE ONLY public.fitting_sessions
    ADD CONSTRAINT fitting_sessions_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.users(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.fitting_sessions
    ADD CONSTRAINT fitting_sessions_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL;
