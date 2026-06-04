--
-- PostgreSQL database dump
--

\restrict jG1xotj4KamX2ZAYTZZGk8nqe4igKEcfFlkGXgkyKhHbrtd9oWth5P7UVXCeJlj

-- Dumped from database version 16.13
-- Dumped by pg_dump version 16.13

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: renbop
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO renbop;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: renbop
--

COMMENT ON SCHEMA public IS '';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.audit_logs (
    id bigint NOT NULL,
    user_id bigint,
    user_email character varying(255),
    action character varying(255) NOT NULL,
    entity_name character varying(255),
    entity_id character varying(255),
    details text,
    ip_address character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    previous_value text,
    new_value text,
    is_reverted boolean DEFAULT false,
    reverted_by bigint,
    reverted_at timestamp with time zone
);


ALTER TABLE public.audit_logs OWNER TO renbop;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.audit_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.audit_logs_id_seq OWNER TO renbop;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: categories; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.categories (
    id bigint NOT NULL,
    name character varying(255) NOT NULL,
    slug character varying(255) NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.categories OWNER TO renbop;

--
-- Name: categories_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.categories_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.categories_id_seq OWNER TO renbop;

--
-- Name: categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.categories_id_seq OWNED BY public.categories.id;


--
-- Name: customer_measurements; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.customer_measurements (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    bust numeric(5,2),
    waist numeric(5,2),
    hip numeric(5,2),
    shoulder numeric(5,2),
    arm_length numeric(5,2),
    note text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    label character varying(255),
    gender character varying(255) DEFAULT 'FEMALE'::character varying NOT NULL
);


ALTER TABLE public.customer_measurements OWNER TO renbop;

--
-- Name: customer_measurements_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.customer_measurements_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.customer_measurements_id_seq OWNER TO renbop;

--
-- Name: customer_measurements_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.customer_measurements_id_seq OWNED BY public.customer_measurements.id;


--
-- Name: damages; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.damages (
    id bigint NOT NULL,
    return_id bigint NOT NULL,
    product_item_id bigint NOT NULL,
    description text NOT NULL,
    repair_cost numeric(12,2) DEFAULT 0 NOT NULL,
    charged_to_customer boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    severity character varying(255) DEFAULT 'MINOR'::character varying NOT NULL
);


ALTER TABLE public.damages OWNER TO renbop;

--
-- Name: damages_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.damages_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.damages_id_seq OWNER TO renbop;

--
-- Name: damages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.damages_id_seq OWNED BY public.damages.id;


--
-- Name: fitting_sessions; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.fitting_sessions (
    id bigint NOT NULL,
    tailoring_order_id bigint NOT NULL,
    staff_id bigint,
    fitting_date timestamp with time zone NOT NULL,
    status character varying(50) DEFAULT 'SCHEDULED'::character varying NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.fitting_sessions OWNER TO renbop;

--
-- Name: fitting_sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.fitting_sessions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.fitting_sessions_id_seq OWNER TO renbop;

--
-- Name: fitting_sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.fitting_sessions_id_seq OWNED BY public.fitting_sessions.id;


--
-- Name: flyway_schema_history; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.flyway_schema_history (
    installed_rank integer NOT NULL,
    version character varying(50),
    description character varying(200) NOT NULL,
    type character varying(20) NOT NULL,
    script character varying(1000) NOT NULL,
    checksum integer,
    installed_by character varying(100) NOT NULL,
    installed_on timestamp without time zone DEFAULT now() NOT NULL,
    execution_time integer NOT NULL,
    success boolean NOT NULL
);


ALTER TABLE public.flyway_schema_history OWNER TO renbop;

--
-- Name: order_items; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.order_items (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    product_item_id bigint,
    price numeric(12,2) NOT NULL,
    rental_start_date date,
    rental_end_date date,
    notes text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    quantity integer NOT NULL
);


ALTER TABLE public.order_items OWNER TO renbop;

--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.order_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.order_items_id_seq OWNER TO renbop;

--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.orders (
    id bigint NOT NULL,
    customer_id bigint NOT NULL,
    staff_id bigint,
    order_type character varying(50) NOT NULL,
    status character varying(50) DEFAULT 'PENDING'::character varying NOT NULL,
    total_amount numeric(12,2) DEFAULT 0 NOT NULL,
    note text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.orders OWNER TO renbop;

--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.orders_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.orders_id_seq OWNER TO renbop;

--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: password_reset_tokens; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.password_reset_tokens (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    token character varying(255) NOT NULL,
    expiry_date timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.password_reset_tokens OWNER TO renbop;

--
-- Name: password_reset_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.password_reset_tokens_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.password_reset_tokens_id_seq OWNER TO renbop;

--
-- Name: password_reset_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.password_reset_tokens_id_seq OWNED BY public.password_reset_tokens.id;


--
-- Name: payments; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.payments (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    payment_method character varying(50) NOT NULL,
    status character varying(50) DEFAULT 'PENDING'::character varying NOT NULL,
    amount numeric(12,2) NOT NULL,
    transaction_id character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.payments OWNER TO renbop;

--
-- Name: payments_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.payments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.payments_id_seq OWNER TO renbop;

--
-- Name: payments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.payments_id_seq OWNED BY public.payments.id;


--
-- Name: point_transactions; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.point_transactions (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    action character varying(255) NOT NULL,
    points integer NOT NULL,
    description character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.point_transactions OWNER TO renbop;

--
-- Name: point_transactions_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.point_transactions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.point_transactions_id_seq OWNER TO renbop;

--
-- Name: point_transactions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.point_transactions_id_seq OWNED BY public.point_transactions.id;


--
-- Name: product_items; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.product_items (
    id bigint NOT NULL,
    product_id bigint NOT NULL,
    sku character varying(100) NOT NULL,
    size character varying(20),
    color character varying(50),
    status character varying(50) DEFAULT 'AVAILABLE'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.product_items OWNER TO renbop;

--
-- Name: product_items_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.product_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_items_id_seq OWNER TO renbop;

--
-- Name: product_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.product_items_id_seq OWNED BY public.product_items.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.products (
    id bigint NOT NULL,
    category_id bigint,
    name character varying(255) NOT NULL,
    slug character varying(255) NOT NULL,
    description text,
    base_price numeric(12,2) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    image_urls text,
    sale_price numeric(12,2)
);


ALTER TABLE public.products OWNER TO renbop;

--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.products_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.products_id_seq OWNER TO renbop;

--
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- Name: returns; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.returns (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    receiver_staff_id bigint,
    return_date timestamp with time zone NOT NULL,
    status character varying(50) DEFAULT 'ON_TIME'::character varying NOT NULL,
    late_fee numeric(12,2) DEFAULT 0,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.returns OWNER TO renbop;

--
-- Name: returns_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.returns_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.returns_id_seq OWNER TO renbop;

--
-- Name: returns_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.returns_id_seq OWNED BY public.returns.id;


--
-- Name: staff_points; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.staff_points (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    total_points integer DEFAULT 0 NOT NULL,
    weekly_points integer DEFAULT 0 NOT NULL,
    monthly_points integer DEFAULT 0 NOT NULL,
    level character varying(255) DEFAULT 'BRONZE'::character varying NOT NULL,
    week_start date,
    month_start date,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.staff_points OWNER TO renbop;

--
-- Name: staff_points_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.staff_points_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.staff_points_id_seq OWNER TO renbop;

--
-- Name: staff_points_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.staff_points_id_seq OWNED BY public.staff_points.id;


--
-- Name: tailoring_orders; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.tailoring_orders (
    id bigint NOT NULL,
    order_item_id bigint NOT NULL,
    status character varying(50) DEFAULT 'MEASURED'::character varying NOT NULL,
    notes text,
    expected_completion_date date,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    measurement_id bigint
);


ALTER TABLE public.tailoring_orders OWNER TO renbop;

--
-- Name: tailoring_orders_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.tailoring_orders_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tailoring_orders_id_seq OWNER TO renbop;

--
-- Name: tailoring_orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.tailoring_orders_id_seq OWNED BY public.tailoring_orders.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: renbop
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    email character varying(255) NOT NULL,
    password character varying(255) NOT NULL,
    full_name character varying(255) NOT NULL,
    phone character varying(20),
    role character varying(20) DEFAULT 'CUSTOMER'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    is_2fa_enabled boolean DEFAULT false NOT NULL,
    two_factor_code character varying(6),
    two_factor_expiry timestamp with time zone
);


ALTER TABLE public.users OWNER TO renbop;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: renbop
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO renbop;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: renbop
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: categories id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.categories ALTER COLUMN id SET DEFAULT nextval('public.categories_id_seq'::regclass);


--
-- Name: customer_measurements id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.customer_measurements ALTER COLUMN id SET DEFAULT nextval('public.customer_measurements_id_seq'::regclass);


--
-- Name: damages id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.damages ALTER COLUMN id SET DEFAULT nextval('public.damages_id_seq'::regclass);


--
-- Name: fitting_sessions id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.fitting_sessions ALTER COLUMN id SET DEFAULT nextval('public.fitting_sessions_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: password_reset_tokens id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.password_reset_tokens ALTER COLUMN id SET DEFAULT nextval('public.password_reset_tokens_id_seq'::regclass);


--
-- Name: payments id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.payments ALTER COLUMN id SET DEFAULT nextval('public.payments_id_seq'::regclass);


--
-- Name: point_transactions id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.point_transactions ALTER COLUMN id SET DEFAULT nextval('public.point_transactions_id_seq'::regclass);


--
-- Name: product_items id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.product_items ALTER COLUMN id SET DEFAULT nextval('public.product_items_id_seq'::regclass);


--
-- Name: products id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- Name: returns id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.returns ALTER COLUMN id SET DEFAULT nextval('public.returns_id_seq'::regclass);


--
-- Name: staff_points id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.staff_points ALTER COLUMN id SET DEFAULT nextval('public.staff_points_id_seq'::regclass);


--
-- Name: tailoring_orders id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.tailoring_orders ALTER COLUMN id SET DEFAULT nextval('public.tailoring_orders_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: categories categories_slug_key; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_slug_key UNIQUE (slug);


--
-- Name: customer_measurements customer_measurements_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.customer_measurements
    ADD CONSTRAINT customer_measurements_pkey PRIMARY KEY (id);


--
-- Name: damages damages_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.damages
    ADD CONSTRAINT damages_pkey PRIMARY KEY (id);


--
-- Name: fitting_sessions fitting_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.fitting_sessions
    ADD CONSTRAINT fitting_sessions_pkey PRIMARY KEY (id);


--
-- Name: flyway_schema_history flyway_schema_history_pk; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.flyway_schema_history
    ADD CONSTRAINT flyway_schema_history_pk PRIMARY KEY (installed_rank);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: password_reset_tokens password_reset_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_pkey PRIMARY KEY (id);


--
-- Name: password_reset_tokens password_reset_tokens_token_key; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_token_key UNIQUE (token);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: point_transactions point_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.point_transactions
    ADD CONSTRAINT point_transactions_pkey PRIMARY KEY (id);


--
-- Name: product_items product_items_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.product_items
    ADD CONSTRAINT product_items_pkey PRIMARY KEY (id);


--
-- Name: product_items product_items_sku_key; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.product_items
    ADD CONSTRAINT product_items_sku_key UNIQUE (sku);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: products products_slug_key; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_slug_key UNIQUE (slug);


--
-- Name: returns returns_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.returns
    ADD CONSTRAINT returns_pkey PRIMARY KEY (id);


--
-- Name: staff_points staff_points_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.staff_points
    ADD CONSTRAINT staff_points_pkey PRIMARY KEY (id);


--
-- Name: staff_points staff_points_user_id_key; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.staff_points
    ADD CONSTRAINT staff_points_user_id_key UNIQUE (user_id);


--
-- Name: tailoring_orders tailoring_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.tailoring_orders
    ADD CONSTRAINT tailoring_orders_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: flyway_schema_history_s_idx; Type: INDEX; Schema: public; Owner: renbop
--

CREATE INDEX flyway_schema_history_s_idx ON public.flyway_schema_history USING btree (success);


--
-- Name: idx_audit_logs_action; Type: INDEX; Schema: public; Owner: renbop
--

CREATE INDEX idx_audit_logs_action ON public.audit_logs USING btree (action);


--
-- Name: idx_audit_logs_created_at; Type: INDEX; Schema: public; Owner: renbop
--

CREATE INDEX idx_audit_logs_created_at ON public.audit_logs USING btree (created_at DESC);


--
-- Name: idx_audit_logs_entity; Type: INDEX; Schema: public; Owner: renbop
--

CREATE INDEX idx_audit_logs_entity ON public.audit_logs USING btree (entity_name, entity_id);


--
-- Name: idx_audit_logs_user_id; Type: INDEX; Schema: public; Owner: renbop
--

CREATE INDEX idx_audit_logs_user_id ON public.audit_logs USING btree (user_id);


--
-- Name: idx_order_status; Type: INDEX; Schema: public; Owner: renbop
--

CREATE INDEX idx_order_status ON public.orders USING btree (status);


--
-- Name: idx_order_type; Type: INDEX; Schema: public; Owner: renbop
--

CREATE INDEX idx_order_type ON public.orders USING btree (order_type);


--
-- Name: idx_point_tx_created_at; Type: INDEX; Schema: public; Owner: renbop
--

CREATE INDEX idx_point_tx_created_at ON public.point_transactions USING btree (created_at DESC);


--
-- Name: idx_point_tx_user_id; Type: INDEX; Schema: public; Owner: renbop
--

CREATE INDEX idx_point_tx_user_id ON public.point_transactions USING btree (user_id);


--
-- Name: idx_productitem_status; Type: INDEX; Schema: public; Owner: renbop
--

CREATE INDEX idx_productitem_status ON public.product_items USING btree (status);


--
-- Name: idx_staff_points_total; Type: INDEX; Schema: public; Owner: renbop
--

CREATE INDEX idx_staff_points_total ON public.staff_points USING btree (total_points DESC);


--
-- Name: idx_staff_points_weekly; Type: INDEX; Schema: public; Owner: renbop
--

CREATE INDEX idx_staff_points_weekly ON public.staff_points USING btree (weekly_points DESC);


--
-- Name: customer_measurements customer_measurements_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.customer_measurements
    ADD CONSTRAINT customer_measurements_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: damages damages_product_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.damages
    ADD CONSTRAINT damages_product_item_id_fkey FOREIGN KEY (product_item_id) REFERENCES public.product_items(id);


--
-- Name: damages damages_return_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.damages
    ADD CONSTRAINT damages_return_id_fkey FOREIGN KEY (return_id) REFERENCES public.returns(id) ON DELETE CASCADE;


--
-- Name: fitting_sessions fitting_sessions_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.fitting_sessions
    ADD CONSTRAINT fitting_sessions_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.users(id);


--
-- Name: fitting_sessions fitting_sessions_tailoring_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.fitting_sessions
    ADD CONSTRAINT fitting_sessions_tailoring_order_id_fkey FOREIGN KEY (tailoring_order_id) REFERENCES public.tailoring_orders(id) ON DELETE CASCADE;


--
-- Name: tailoring_orders fkrtbo6v9x9r50wkhq85ode3g94; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.tailoring_orders
    ADD CONSTRAINT fkrtbo6v9x9r50wkhq85ode3g94 FOREIGN KEY (measurement_id) REFERENCES public.customer_measurements(id);


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_product_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_product_item_id_fkey FOREIGN KEY (product_item_id) REFERENCES public.product_items(id) ON DELETE SET NULL;


--
-- Name: orders orders_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.users(id);


--
-- Name: orders orders_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.users(id);


--
-- Name: password_reset_tokens password_reset_tokens_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: payments payments_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: product_items product_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.product_items
    ADD CONSTRAINT product_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: products products_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: returns returns_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.returns
    ADD CONSTRAINT returns_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: returns returns_receiver_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.returns
    ADD CONSTRAINT returns_receiver_staff_id_fkey FOREIGN KEY (receiver_staff_id) REFERENCES public.users(id);


--
-- Name: tailoring_orders tailoring_orders_order_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: renbop
--

ALTER TABLE ONLY public.tailoring_orders
    ADD CONSTRAINT tailoring_orders_order_item_id_fkey FOREIGN KEY (order_item_id) REFERENCES public.order_items(id) ON DELETE CASCADE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: renbop
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict jG1xotj4KamX2ZAYTZZGk8nqe4igKEcfFlkGXgkyKhHbrtd9oWth5P7UVXCeJlj

