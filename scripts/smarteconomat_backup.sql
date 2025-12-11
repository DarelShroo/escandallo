--
-- PostgreSQL database dump
--

\restrict Y8bNLrCvrCtdeh1DR1KN3SRqY5lIATB61gXZcJZXdHc56wBD6ztEQKc13hfQj1F

-- Dumped from database version 16.11 (Debian 16.11-1.pgdg13+1)
-- Dumped by pg_dump version 16.11 (Debian 16.11-1.pgdg13+1)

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
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: inventario_ubicacion_almacen_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.inventario_ubicacion_almacen_enum AS ENUM (
    'Almacen A',
    'Frigorifico A',
    'Bodega A',
    'Almacen B',
    'Frigorifico B',
    'Bodega B'
);


ALTER TYPE public.inventario_ubicacion_almacen_enum OWNER TO postgres;

--
-- Name: pedido_estado_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.pedido_estado_enum AS ENUM (
    'pendiente',
    'en_proceso',
    'recibido',
    'cancelado'
);


ALTER TYPE public.pedido_estado_enum OWNER TO postgres;

--
-- Name: producto_alergeno_alergeno_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.producto_alergeno_alergeno_enum AS ENUM (
    'gluten',
    'crustaceos',
    'huevos',
    'pescado',
    'cacahuetes',
    'soja',
    'lacteos',
    'frutos_con_cascara',
    'apio',
    'mostaza',
    'sesamo',
    'sulfito',
    'altramuces',
    'moluscos'
);


ALTER TYPE public.producto_alergeno_alergeno_enum OWNER TO postgres;

--
-- Name: producto_tipo_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.producto_tipo_enum AS ENUM (
    'verdura',
    'fruta',
    'carne',
    'pescado',
    'marisco',
    'lacteo',
    'huevo',
    'cereal',
    'legumbre',
    'fruto_seco',
    'condimento',
    'aceite',
    'azucar',
    'bebida',
    'otro'
);


ALTER TYPE public.producto_tipo_enum OWNER TO postgres;

--
-- Name: producto_unidad_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.producto_unidad_enum AS ENUM (
    'kg',
    'g',
    'l',
    'ml',
    'unidad',
    'paq'
);


ALTER TYPE public.producto_unidad_enum OWNER TO postgres;

--
-- Name: rol_usuario; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.rol_usuario AS ENUM (
    'admin',
    'profesor',
    'alumno'
);


ALTER TYPE public.rol_usuario OWNER TO postgres;

--
-- Name: tipo_movimiento; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.tipo_movimiento AS ENUM (
    'entrada',
    'salida',
    'ajuste',
    'pedido'
);


ALTER TYPE public.tipo_movimiento OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: albaran; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.albaran (
    id_albaran integer NOT NULL,
    n_albaran character varying(50) NOT NULL,
    concordancia boolean,
    fecha date
);


ALTER TABLE public.albaran OWNER TO postgres;

--
-- Name: albaran_id_albaran_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.albaran_id_albaran_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.albaran_id_albaran_seq OWNER TO postgres;

--
-- Name: albaran_id_albaran_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.albaran_id_albaran_seq OWNED BY public.albaran.id_albaran;


--
-- Name: albaran_pedido_recepcion; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.albaran_pedido_recepcion (
    id_albaran_pedido_recepcion integer NOT NULL,
    id_albaran integer,
    id_pedido_recepcion integer
);


ALTER TABLE public.albaran_pedido_recepcion OWNER TO postgres;

--
-- Name: albaran_pedido_recepcion_id_albaran_pedido_recepcion_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.albaran_pedido_recepcion_id_albaran_pedido_recepcion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.albaran_pedido_recepcion_id_albaran_pedido_recepcion_seq OWNER TO postgres;

--
-- Name: albaran_pedido_recepcion_id_albaran_pedido_recepcion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.albaran_pedido_recepcion_id_albaran_pedido_recepcion_seq OWNED BY public.albaran_pedido_recepcion.id_albaran_pedido_recepcion;


--
-- Name: historial_precio; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.historial_precio (
    id_historial_precio uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    precio numeric(10,2) NOT NULL,
    fecha timestamp with time zone DEFAULT now() NOT NULL,
    id_producto_proveedor uuid
);


ALTER TABLE public.historial_precio OWNER TO postgres;

--
-- Name: inventario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.inventario (
    id_inventario uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    cantidad_actual integer DEFAULT 0 NOT NULL,
    cantidad_minima integer DEFAULT 0 NOT NULL,
    cantidad_maxima integer,
    ubicacion_almacen public.inventario_ubicacion_almacen_enum NOT NULL,
    fecha_entrada timestamp with time zone DEFAULT now() NOT NULL,
    fecha_caducidad timestamp with time zone NOT NULL,
    id_producto_proveedor uuid
);


ALTER TABLE public.inventario OWNER TO postgres;

--
-- Name: movimiento; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.movimiento (
    id_movimiento integer NOT NULL,
    tipo public.tipo_movimiento NOT NULL,
    cantidad integer NOT NULL,
    descripcion text,
    fecha timestamp without time zone DEFAULT now() NOT NULL,
    inventario uuid NOT NULL,
    id_usuario uuid NOT NULL,
    CONSTRAINT "CHK_38fd245d69f28d96aa569e18e0" CHECK ((cantidad > 0))
);


ALTER TABLE public.movimiento OWNER TO postgres;

--
-- Name: movimiento_id_movimiento_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.movimiento_id_movimiento_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.movimiento_id_movimiento_seq OWNER TO postgres;

--
-- Name: movimiento_id_movimiento_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.movimiento_id_movimiento_seq OWNED BY public.movimiento.id_movimiento;


--
-- Name: pedido; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pedido (
    id_pedido uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    fecha_pedido timestamp with time zone DEFAULT now() NOT NULL,
    fecha_entrega timestamp with time zone,
    coste_total numeric(10,2) DEFAULT '0'::numeric NOT NULL,
    estado public.pedido_estado_enum DEFAULT 'pendiente'::public.pedido_estado_enum NOT NULL,
    id_usuario uuid
);


ALTER TABLE public.pedido OWNER TO postgres;

--
-- Name: pedido_productos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pedido_productos (
    id_pedido_producto uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    cantidad numeric(10,2) NOT NULL,
    precio_unitario numeric(10,2) NOT NULL,
    observaciones text,
    id_pedido uuid,
    id_producto_proveedor uuid NOT NULL
);


ALTER TABLE public.pedido_productos OWNER TO postgres;

--
-- Name: producto; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.producto (
    id_producto uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    nombre character varying(100) NOT NULL,
    marca character varying(100),
    descripcion text,
    unidad public.producto_unidad_enum,
    path_img character varying(200),
    tipo public.producto_tipo_enum,
    codigo character varying(50)
);


ALTER TABLE public.producto OWNER TO postgres;

--
-- Name: producto_alergeno; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.producto_alergeno (
    id_producto uuid NOT NULL,
    alergeno public.producto_alergeno_alergeno_enum NOT NULL
);


ALTER TABLE public.producto_alergeno OWNER TO postgres;

--
-- Name: producto_proveedor; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.producto_proveedor (
    id_producto_proveedor uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    marca character varying(100),
    codigo_barras character varying(130),
    precio_unitario numeric(10,2),
    id_producto uuid,
    id_proveedor integer
);


ALTER TABLE public.producto_proveedor OWNER TO postgres;

--
-- Name: proveedor; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.proveedor (
    id_proveedor integer NOT NULL,
    nombre character varying(100) NOT NULL,
    contacto character varying(100),
    telefono character varying(50)
);


ALTER TABLE public.proveedor OWNER TO postgres;

--
-- Name: proveedor_id_proveedor_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.proveedor_id_proveedor_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.proveedor_id_proveedor_seq OWNER TO postgres;

--
-- Name: proveedor_id_proveedor_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.proveedor_id_proveedor_seq OWNED BY public.proveedor.id_proveedor;


--
-- Name: recepcion; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.recepcion (
    id_recepcion integer NOT NULL,
    fecha_recepcion date DEFAULT ('now'::text)::date NOT NULL,
    observaciones text,
    id_usuario_receptor uuid NOT NULL
);


ALTER TABLE public.recepcion OWNER TO postgres;

--
-- Name: recepcion_id_recepcion_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.recepcion_id_recepcion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.recepcion_id_recepcion_seq OWNER TO postgres;

--
-- Name: recepcion_id_recepcion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.recepcion_id_recepcion_seq OWNED BY public.recepcion.id_recepcion;


--
-- Name: recepcion_pedido; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.recepcion_pedido (
    id_recepcion_pedido integer NOT NULL,
    fecha_vinculacion date DEFAULT ('now'::text)::date NOT NULL,
    id_recepcion integer,
    id_pedido uuid
);


ALTER TABLE public.recepcion_pedido OWNER TO postgres;

--
-- Name: recepcion_pedido_id_recepcion_pedido_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.recepcion_pedido_id_recepcion_pedido_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.recepcion_pedido_id_recepcion_pedido_seq OWNER TO postgres;

--
-- Name: recepcion_pedido_id_recepcion_pedido_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.recepcion_pedido_id_recepcion_pedido_seq OWNED BY public.recepcion_pedido.id_recepcion_pedido;


--
-- Name: recepcion_producto; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.recepcion_producto (
    id_recepcion_producto integer NOT NULL,
    cantidad_recibida integer NOT NULL,
    observaciones text,
    fecha_recepcion date DEFAULT ('now'::text)::date NOT NULL,
    id_recepcion integer,
    id_pedido_producto uuid
);


ALTER TABLE public.recepcion_producto OWNER TO postgres;

--
-- Name: recepcion_producto_id_recepcion_producto_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.recepcion_producto_id_recepcion_producto_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.recepcion_producto_id_recepcion_producto_seq OWNER TO postgres;

--
-- Name: recepcion_producto_id_recepcion_producto_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.recepcion_producto_id_recepcion_producto_seq OWNED BY public.recepcion_producto.id_recepcion_producto;


--
-- Name: usuario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuario (
    id_usuario uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    nombre character varying(100) NOT NULL,
    username character varying(100) NOT NULL,
    password character varying(255) NOT NULL,
    rol public.rol_usuario DEFAULT 'admin'::public.rol_usuario NOT NULL,
    email character varying(150) NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    cial_profesor character varying(100),
    numero_clase character varying(50),
    aula character varying(50)
);


ALTER TABLE public.usuario OWNER TO postgres;

--
-- Name: albaran id_albaran; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.albaran ALTER COLUMN id_albaran SET DEFAULT nextval('public.albaran_id_albaran_seq'::regclass);


--
-- Name: albaran_pedido_recepcion id_albaran_pedido_recepcion; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.albaran_pedido_recepcion ALTER COLUMN id_albaran_pedido_recepcion SET DEFAULT nextval('public.albaran_pedido_recepcion_id_albaran_pedido_recepcion_seq'::regclass);


--
-- Name: movimiento id_movimiento; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.movimiento ALTER COLUMN id_movimiento SET DEFAULT nextval('public.movimiento_id_movimiento_seq'::regclass);


--
-- Name: proveedor id_proveedor; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proveedor ALTER COLUMN id_proveedor SET DEFAULT nextval('public.proveedor_id_proveedor_seq'::regclass);


--
-- Name: recepcion id_recepcion; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recepcion ALTER COLUMN id_recepcion SET DEFAULT nextval('public.recepcion_id_recepcion_seq'::regclass);


--
-- Name: recepcion_pedido id_recepcion_pedido; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recepcion_pedido ALTER COLUMN id_recepcion_pedido SET DEFAULT nextval('public.recepcion_pedido_id_recepcion_pedido_seq'::regclass);


--
-- Name: recepcion_producto id_recepcion_producto; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recepcion_producto ALTER COLUMN id_recepcion_producto SET DEFAULT nextval('public.recepcion_producto_id_recepcion_producto_seq'::regclass);


--
-- Data for Name: albaran; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.albaran (id_albaran, n_albaran, concordancia, fecha) FROM stdin;
\.


--
-- Data for Name: albaran_pedido_recepcion; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.albaran_pedido_recepcion (id_albaran_pedido_recepcion, id_albaran, id_pedido_recepcion) FROM stdin;
\.


--
-- Data for Name: historial_precio; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.historial_precio (id_historial_precio, precio, fecha, id_producto_proveedor) FROM stdin;
\.


--
-- Data for Name: inventario; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.inventario (id_inventario, cantidad_actual, cantidad_minima, cantidad_maxima, ubicacion_almacen, fecha_entrada, fecha_caducidad, id_producto_proveedor) FROM stdin;
e8baf7ee-c725-466c-8c48-e6dfa0164e86	9	5	100	Almacen A	2025-12-10 12:21:34.801304+00	2026-01-09 12:21:34.797134+00	29b33544-a4b2-4a41-aad1-e10d6a044e68
aee3ff74-d854-4db8-91eb-0e84d539ac78	2	5	100	Almacen A	2025-12-10 12:21:34.811619+00	2026-01-09 12:21:34.805864+00	b008589b-6d7f-4cf7-bfa1-3c4450c550c0
b986d7eb-70f0-4538-bbeb-acbea5c40885	5	5	100	Almacen A	2025-12-10 12:21:34.836268+00	2026-01-09 12:21:34.831466+00	ee9db882-a5f6-4f32-a4e4-b8f4849094f8
0c1caa0d-7e9d-4cd0-bf4c-c8c2610f0384	10	5	100	Almacen A	2025-12-10 12:21:34.846721+00	2026-01-09 12:21:34.842441+00	b0b2a124-f956-4430-92aa-0f2eb61c196d
5b346065-a3ce-43a3-8ab4-97d51c3c6d77	2	5	100	Almacen A	2025-12-10 12:21:34.857426+00	2026-01-09 12:21:34.852062+00	64a87249-5c34-4015-b6ac-7262029bb578
5f8f1d08-280f-43dc-95a1-ac6bffeb1a1c	5	5	100	Almacen A	2025-12-10 12:21:34.86832+00	2026-01-09 12:21:34.863076+00	f85127ab-d1c1-4885-9fb3-6e60aef56ce7
04eb4031-4d9e-4e3a-bf85-2e7d09482507	7	5	100	Almacen A	2025-12-10 12:21:34.880149+00	2026-01-09 12:21:34.874493+00	74d5df86-5904-47eb-94c0-b1f1736bf130
67e8b62d-6df9-45bc-b6a0-28b974e587c7	3	5	100	Almacen A	2025-12-10 12:21:34.908826+00	2026-01-09 12:21:34.901556+00	48ebed38-bbf5-4662-bcb7-233d7739ab35
c08be1ae-201d-4fe9-9f9e-fb0b8fa2cb72	4	5	100	Almacen A	2025-12-10 12:21:34.92158+00	2026-01-09 12:21:34.915961+00	f85127ab-d1c1-4885-9fb3-6e60aef56ce7
23d38ca1-f1a6-4f8e-ae60-16c57ae7ef59	8	5	100	Almacen A	2025-12-10 12:21:34.934024+00	2026-01-09 12:21:34.928242+00	bcd1b155-02eb-4cf2-9f7e-176a4c71dca5
3feb4f04-f23a-49d1-8dc7-3db109308861	2	5	100	Almacen A	2025-12-10 12:21:34.945881+00	2026-01-09 12:21:34.939581+00	c3455298-5438-44dd-8ba0-5405781d5270
ac2d954a-f77e-4f97-a4dc-9fb58b8f69d4	19	5	100	Almacen A	2025-12-10 12:21:34.790886+00	2026-01-09 12:21:34.7845+00	c3455298-5438-44dd-8ba0-5405781d5270
\.


--
-- Data for Name: movimiento; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.movimiento (id_movimiento, tipo, cantidad, descripcion, fecha, inventario, id_usuario) FROM stdin;
\.


--
-- Data for Name: pedido; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pedido (id_pedido, fecha_pedido, fecha_entrega, coste_total, estado, id_usuario) FROM stdin;
9d3d5288-2c8b-4273-97b1-ccf03047272e	2025-12-10 12:21:34.589097+00	2025-12-17 12:21:34.586039+00	394.28	pendiente	21f7d1ce-b73e-4377-a92d-b6653468bf14
a250a668-e05c-4e73-8258-e3dcc5e1ed0b	2025-12-10 12:21:34.601411+00	2025-12-17 12:21:34.598329+00	834.31	pendiente	21f7d1ce-b73e-4377-a92d-b6653468bf14
e2e8fc6e-3d27-4d89-a823-ce83dd6ddc47	2025-12-10 12:21:34.542023+00	2025-12-17 12:21:34.537707+00	220.32	recibido	21f7d1ce-b73e-4377-a92d-b6653468bf14
27bdb072-d612-421b-8c9d-6bdd6959aceb	2025-12-10 12:21:34.557734+00	2025-12-17 12:21:34.554252+00	848.12	recibido	21f7d1ce-b73e-4377-a92d-b6653468bf14
5830a2a0-0555-46e6-aac0-ce9441b4b092	2025-12-10 12:21:34.573614+00	2025-12-17 12:21:34.570203+00	461.65	recibido	21f7d1ce-b73e-4377-a92d-b6653468bf14
\.


--
-- Data for Name: pedido_productos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pedido_productos (id_pedido_producto, cantidad, precio_unitario, observaciones, id_pedido, id_producto_proveedor) FROM stdin;
92384107-c5fb-48b0-8ed2-ae84466d9c8a	10.00	49.71	Test order item	a250a668-e05c-4e73-8258-e3dcc5e1ed0b	48ebed38-bbf5-4662-bcb7-233d7739ab35
21aa0f72-3967-44bd-b04a-3107341b75d6	1.00	17.76	Test order item	a250a668-e05c-4e73-8258-e3dcc5e1ed0b	8f67d67e-2b85-4c9c-b19b-d3b6abbd21d6
1f4cb051-dbee-4b4e-9199-ddc4ae0c5dda	6.00	11.29	Test order item	a250a668-e05c-4e73-8258-e3dcc5e1ed0b	a71c7db2-cdcc-4fb8-a23e-f0c5f6d93c63
1e12d474-37ee-4a60-83da-86799f57a9d0	6.00	38.34	Test order item	a250a668-e05c-4e73-8258-e3dcc5e1ed0b	e5128f67-399a-4b04-bf0f-f823595542aa
4be1e193-3fb2-45ee-aa82-89c5d221af7a	1.00	21.67	Test order item	a250a668-e05c-4e73-8258-e3dcc5e1ed0b	c08d57c1-ab13-45b8-832d-0f92b2d05cdb
ee7938d6-019c-475f-a22a-4424146b3f78	9.00	12.15	Test order item	e2e8fc6e-3d27-4d89-a823-ce83dd6ddc47	c3455298-5438-44dd-8ba0-5405781d5270
42653aeb-b019-428b-ab82-4dcdbfe400f3	9.00	6.01	Test order item	e2e8fc6e-3d27-4d89-a823-ce83dd6ddc47	29b33544-a4b2-4a41-aad1-e10d6a044e68
b02628bd-1dfd-437c-8717-71aeb49437c4	2.00	28.44	Test order item	e2e8fc6e-3d27-4d89-a823-ce83dd6ddc47	b008589b-6d7f-4cf7-bfa1-3c4450c550c0
2db81cbb-f55d-424d-a22f-9ff20491d22b	5.00	19.35	Test order item	27bdb072-d612-421b-8c9d-6bdd6959aceb	ee9db882-a5f6-4f32-a4e4-b8f4849094f8
1edcbbcd-a38c-42a9-ac1f-9ecdeff2f29e	10.00	19.65	Test order item	27bdb072-d612-421b-8c9d-6bdd6959aceb	b0b2a124-f956-4430-92aa-0f2eb61c196d
4a327381-57ef-48e8-8c6d-0b75d22953fd	2.00	42.25	Test order item	27bdb072-d612-421b-8c9d-6bdd6959aceb	64a87249-5c34-4015-b6ac-7262029bb578
63da45e9-e395-4e4f-8379-d9532e47523d	5.00	26.72	Test order item	27bdb072-d612-421b-8c9d-6bdd6959aceb	f85127ab-d1c1-4885-9fb3-6e60aef56ce7
6867a0dd-d7b7-4372-9865-67857982fbc6	7.00	48.11	Test order item	27bdb072-d612-421b-8c9d-6bdd6959aceb	74d5df86-5904-47eb-94c0-b1f1736bf130
3d301aef-b2e1-457e-89e8-a421160c992c	3.00	49.71	Test order item	5830a2a0-0555-46e6-aac0-ce9441b4b092	48ebed38-bbf5-4662-bcb7-233d7739ab35
f0864cf1-2774-41be-87b8-68567b16c1fd	4.00	26.72	Test order item	5830a2a0-0555-46e6-aac0-ce9441b4b092	f85127ab-d1c1-4885-9fb3-6e60aef56ce7
db88e57b-4301-45fa-981b-928e3707b3c8	8.00	8.68	Test order item	5830a2a0-0555-46e6-aac0-ce9441b4b092	bcd1b155-02eb-4cf2-9f7e-176a4c71dca5
4e4347b3-c043-4faf-bc79-7923afed72ac	2.00	12.15	Test order item	5830a2a0-0555-46e6-aac0-ce9441b4b092	c3455298-5438-44dd-8ba0-5405781d5270
34701184-2797-4a71-b705-b1643d9b408c	5.00	12.15	Test order item	9d3d5288-2c8b-4273-97b1-ccf03047272e	c3455298-5438-44dd-8ba0-5405781d5270
f84a879b-955a-4c9c-8b71-aa1b8d960e2d	7.00	25.19	Test order item	9d3d5288-2c8b-4273-97b1-ccf03047272e	39f4db61-fb9d-4d3a-9cf0-c4947ad195da
110b39b9-50b5-4c26-b50e-328987dc6486	8.00	19.65	Test order item	9d3d5288-2c8b-4273-97b1-ccf03047272e	b0b2a124-f956-4430-92aa-0f2eb61c196d
\.


--
-- Data for Name: producto; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.producto (id_producto, nombre, marca, descripcion, unidad, path_img, tipo, codigo) FROM stdin;
d1f9aa8d-db72-4237-8d31-f34ae038899d	perly	perly	Dairies,Fermented foods,Fermented milk products,Snacks,Desserts,Dairy desserts,Fermented dairy desserts,Plain fermented dairy desserts,Plain fermented dairy desserts with cream	g	uploads/productos/d1f9aa8d-db72-4237-8d31-f34ae038899d.jpg	lacteo	6111242100992
685494c4-15dc-493f-90dc-03019e8b6a35	Lait	Jaouda	Dairies,Meals,Milks (liquid and powder),Milks,Semi-skimmed milks	ml	uploads/productos/685494c4-15dc-493f-90dc-03019e8b6a35.jpg	lacteo	6111266962187
2458c8d9-32ca-4d3e-9ad5-3321773d822c	Fromage blanc nature	MILKY FOOD PROFESSIONAL	Dairies,Fermented foods,Fermented milk products,Cheeses,Desserts,Dairy desserts,Fermented dairy desserts,Fromages blancs - petit suisses and skyr,Plain fermented dairy desserts,fr:Fromages blancs,f...	kg	uploads/productos/2458c8d9-32ca-4d3e-9ad5-3321773d822c.jpg	lacteo	6111246721261
236e3f1a-d5e6-4aa4-a2a8-072ea10657a7	uht jaouda 1L	Jaouda	Dairies,Milks,Homogenized milks,UHT Milks,Whole milks,Cow milks,Whole milk UHT	l	uploads/productos/236e3f1a-d5e6-4aa4-a2a8-072ea10657a7.jpg	lacteo	6111242101180
8f8eae28-c12f-48fe-93c5-b55ee3853ad4	Jben	Jaouda	en:Dairies, en:Fermented foods, en:Fermented milk products, en:Spreads, en:Cheeses, en:Salted spreads, en:Cheese spreads, en:Fromage frais nature à 21%de matière grasse	g	uploads/productos/8f8eae28-c12f-48fe-93c5-b55ee3853ad4.jpg	lacteo	6111242106949
cc27555f-7f21-4ff9-aadf-25dcfa97fa9d	Cheddar	la Hollandaise	Dairies, Fermented foods, Fermented milk products, Cheeses, Cow cheeses, Cheeses from the United Kingdom, Cheeses from England, Cheddar cheese, en:cheddar-slices	g	uploads/productos/cc27555f-7f21-4ff9-aadf-25dcfa97fa9d.jpg	lacteo	6111203006653
7c8c71af-39f1-4508-ac01-d1bd2cadc304	Cream cheese	Original	Dairies, Fermented foods, Fermented milk products, Cheeses, Cream cheeses	kg	uploads/productos/7c8c71af-39f1-4508-ac01-d1bd2cadc304.jpg	lacteo	6111246721278
a53d420c-2a0f-4406-acc8-6559c6a3f0ac	Assil	Danone	Dairies,Fermented foods,Fermented milk products,Desserts,Dairy desserts,Fermented dairy desserts,Yogurts	g	uploads/productos/a53d420c-2a0f-4406-acc8-6559c6a3f0ac.jpg	lacteo	6111032001003
fcb22b39-0e47-4e1f-9c44-0c93db26195f	Jamila رايبي	Danone	Beverages and beverages preparations,Beverages,Dairies,Fermented foods,Fermented milk products,Desserts,Dairy desserts,Dairy drinks,Fermented dairy desserts,Fermented drinks,Fermented dairy dessert...	g	uploads/productos/fcb22b39-0e47-4e1f-9c44-0c93db26195f.jpg	bebida	6111032006619
8515f5b7-2261-4898-84e0-c468658e58aa	raibi jaoda	Jaouda	Dairies, Fermented foods, Fermented milk products, Desserts, Dairy desserts, Fermented dairy desserts, Yogurts, fr:Yaourt à boire de grenadine, en:dairy-drinks	g	uploads/productos/8515f5b7-2261-4898-84e0-c468658e58aa.jpg	bebida	6111242100930
c0d1c6fb-25dd-4bcd-91d2-1e1eefeeaa78	NATURAL YOGURT	Milbona Lidl	Dairies,Fermented foods,Fermented milk products,Desserts,Dairy desserts,Fermented dairy desserts,Yogurts,Greek-style yogurts	kg	uploads/productos/c0d1c6fb-25dd-4bcd-91d2-1e1eefeeaa78.jpg	lacteo	4056489148739
f90d9320-fadc-4e6d-85ed-875866b0f041	Ghilal Yaourt zr3	Jaouda	Dairies, Fermented foods, Fermented milk products, Desserts, Dairy desserts, Fermented dairy desserts, Yogurts, en:stirred-yogurts	g	uploads/productos/f90d9320-fadc-4e6d-85ed-875866b0f041.jpg	lacteo	6111242102002
d2cd520e-c2a6-4a93-a200-753e2b5a7b8d	Sourdough White Ciabattin	Jason's	Plant-based foods and beverages,Plant-based foods,Cereals and potatoes,Breads,White breads,Sourdough-bread	g	uploads/productos/d2cd520e-c2a6-4a93-a200-753e2b5a7b8d.jpg	verdura	5025125000006
01fb0ec3-3264-4a99-a266-93c535bbecd3	Proper Sourdough	Jason's Sourdough	Plant-based foods and beverages,Plant-based foods,Breads,Sourdough-bread	g	uploads/productos/01fb0ec3-3264-4a99-a266-93c535bbecd3.jpg	verdura	5025125000112
42159924-7b5b-456f-ba4d-31a61723bbcc	Jasons Sourdough	Jasons	Plant-based foods and beverages,Plant-based foods,Cereals and potatoes,Cereals and their products,Breads,Sourdough breads,Sourdough sliced breads	g	uploads/productos/42159924-7b5b-456f-ba4d-31a61723bbcc.jpg	verdura	5025125000129
e806c890-a356-49b6-914c-bdc6068312eb	Krisprolls complets sans sucres ajoutés	Krisprolls	Plant-based foods and beverages,Plant-based foods,Cereals and potatoes,Cereals and their products,Breads,Toasts,Toasted bread rolls	g	uploads/productos/e806c890-a356-49b6-914c-bdc6068312eb.jpg	verdura	7311070032611
890824c6-c31f-4ba3-acec-4008a1a72084	SPAGHETTI N° 5	BARILLA NORGE ASbarilla	Spaghetti	g	uploads/productos/890824c6-c31f-4ba3-acec-4008a1a72084.jpg	verdura	8076800195057
c939f5dc-f952-4a12-8c6d-8144ca634c9c	Salade & Compagnie Manhattan Poulet Roti	Sodebo	Meals,Pasta dishes,Prepared salads,Meals with meat,Pasta salads,Poultry meals,Salads with meat,Meals with chicken,Pasta salad with meat,Pasta salad with chicken	g	uploads/productos/c939f5dc-f952-4a12-8c6d-8144ca634c9c.jpg	otro	3242274030056
55968085-7a2e-47e1-b9cb-beb61e28433a	Pesto Classic Basil	Saclà	Condiments, Sauces, Pasta sauces, Pestos, Green pestos	g	uploads/productos/55968085-7a2e-47e1-b9cb-beb61e28433a.jpg	condimento	8001060375109
b72f1290-0834-438f-83ce-894cb3e79f54	Penne Rigate N°73	Barilla	Alimentos e bebidas à base de plantas,Alimentos à base de plantas,Cereais e Batatas,Cereais e seus produtos,Massa alimentícia,en:Cereal pastas,Massas secas,en:Durum wheat pasta,en:Dry durum wheat p...	g	uploads/productos/b72f1290-0834-438f-83ce-894cb3e79f54.jpg	verdura	8076802085738
b6f5b5ff-44a6-4a42-8891-b0840e4a0cb4	Organic Lightly Salted Wholegrain Low Fat Rice Cakes	Kallo	Organic lightly salted wholegrain rice cakes	g	uploads/productos/b6f5b5ff-44a6-4a42-8891-b0840e4a0cb4.jpg	verdura	5013665100065
ef10043e-1b5e-4c14-8584-ca054bcae679	Rice Krispies	Kellogg’s	Plant-based foods and beverages, Plant-based foods, Breakfasts, Cereals and potatoes, Cereals and their products, Breakfast cereals	g	uploads/productos/ef10043e-1b5e-4c14-8584-ca054bcae679.jpg	verdura	5059319029702
d3447ecf-29d5-4432-9c58-9fd1481f80e1	Smoky Spanish-Style Grains & Rice	Merchant Gourmet	Plant-based foods and beverages, Plant-based foods, Cereals and potatoes, Seeds, Cereals and their products, Cereal grains, Rices	g	uploads/productos/d3447ecf-29d5-4432-9c58-9fd1481f80e1.jpg	verdura	5018095004341
60ea80ae-1e81-4cc9-aab2-91bbe9dead90	Belgian Dark Chocolate Rice Cake Thins imp	Kallø	Aliments et boissons à base de végétaux,Aliments d'origine végétale,Céréales et pommes de terre,Céréales et dérivés,Galettes de céréales soufflées,Galettes de riz soufflé,en:Rice cake	g	uploads/productos/60ea80ae-1e81-4cc9-aab2-91bbe9dead90.jpg	verdura	5013665103028
dca23f4f-c97e-4a40-8eaf-efc7f7661e12	Tilda Steamed Brown Basmati Rice	Tilda	Plant-based foods and beverages,Plant-based foods,Cereals and potatoes,Rices,Aromatic rices,Indica rices,Long grain rices,Brown rices,Basmati rices,Brown Basmati rices	g	uploads/productos/dca23f4f-c97e-4a40-8eaf-efc7f7661e12.jpg	verdura	5011157888132
3b7737a6-0ae5-45a7-b364-685505c688ed	Ketchup star 310 g	Star	en:Condiments, en:Sauces, en:Tomato sauces, en:Ketchup, en:Groceries	unidad	uploads/productos/3b7737a6-0ae5-45a7-b364-685505c688ed.jpg	condimento	6111184004730
77fb678a-b226-430d-a1c1-5cc1c10e502d	Tomato Ketchup	Heinz	Ketchup	ml	uploads/productos/77fb678a-b226-430d-a1c1-5cc1c10e502d.jpg	condimento	50457236
368aea5c-4df4-4de0-97ed-61a8265da8c5	Tomato Ketchup	Heinz	Tomato Ketchup	g	uploads/productos/368aea5c-4df4-4de0-97ed-61a8265da8c5.jpg	condimento	87157215
8228eaa3-b2a6-4f4f-952b-9b4237991f81	Tomato Ketchup	Heinz	Condiments, Sauces, Tomato sauces, Ketchup, Tomato Ketchup, Groceries	g	uploads/productos/8228eaa3-b2a6-4f4f-952b-9b4237991f81.jpg	condimento	50457250
\.


--
-- Data for Name: producto_alergeno; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.producto_alergeno (id_producto, alergeno) FROM stdin;
\.


--
-- Data for Name: producto_proveedor; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.producto_proveedor (id_producto_proveedor, marca, codigo_barras, precio_unitario, id_producto, id_proveedor) FROM stdin;
f8bae023-143f-4723-a5b4-9b3a7949e2b1	perly	6111242100992	39.48	d1f9aa8d-db72-4237-8d31-f34ae038899d	20
48ebed38-bbf5-4662-bcb7-233d7739ab35	perly	6111242100992	49.71	d1f9aa8d-db72-4237-8d31-f34ae038899d	16
74d5df86-5904-47eb-94c0-b1f1736bf130	Jaouda	6111266962187	48.11	685494c4-15dc-493f-90dc-03019e8b6a35	17
5a6ccf19-49f4-4c92-8af6-c789807d1fc7	MILKY FOOD PROFESSIONAL	6111246721261	39.63	2458c8d9-32ca-4d3e-9ad5-3321773d822c	20
46a63cc8-5774-41c4-8352-b4a86ab017d9	Jaouda	6111242101180	18.78	236e3f1a-d5e6-4aa4-a2a8-072ea10657a7	16
f85127ab-d1c1-4885-9fb3-6e60aef56ce7	Jaouda	6111242101180	26.72	236e3f1a-d5e6-4aa4-a2a8-072ea10657a7	18
9635bb0d-d00e-46d0-8263-78a82fe94a91	Jaouda	6111242106949	8.61	8f8eae28-c12f-48fe-93c5-b55ee3853ad4	19
e5128f67-399a-4b04-bf0f-f823595542aa	Jaouda	6111242106949	38.34	8f8eae28-c12f-48fe-93c5-b55ee3853ad4	20
ef21bd2a-b024-47e7-8ee1-a417d1d56f44	la Hollandaise	6111203006653	30.30	cc27555f-7f21-4ff9-aadf-25dcfa97fa9d	16
d124886b-27a2-4fb8-bb95-d63e4a146cca	Original	6111246721278	29.14	7c8c71af-39f1-4508-ac01-d1bd2cadc304	20
d8ef8488-3a70-4bec-9d0c-a3c64022dc21	Original	6111246721278	18.89	7c8c71af-39f1-4508-ac01-d1bd2cadc304	19
c3455298-5438-44dd-8ba0-5405781d5270	Danone	6111032001003	12.15	a53d420c-2a0f-4406-acc8-6559c6a3f0ac	18
acbf43c0-7d84-4031-b484-7de9ac813b7a	Danone	6111032006619	24.56	fcb22b39-0e47-4e1f-9c44-0c93db26195f	19
bcd1b155-02eb-4cf2-9f7e-176a4c71dca5	Jaouda	6111242100930	8.68	8515f5b7-2261-4898-84e0-c468658e58aa	16
56f88c5e-aecd-45d3-a253-98d4a8ef7dad	Milbona Lidl	4056489148739	10.51	c0d1c6fb-25dd-4bcd-91d2-1e1eefeeaa78	19
607c1a0b-18e8-4ea3-a6d5-9dac7b50f7c9	Jaouda	6111242102002	33.06	f90d9320-fadc-4e6d-85ed-875866b0f041	16
75b077a0-7c28-46d3-84ce-a01b66f070a7	Jason's	5025125000006	41.17	d2cd520e-c2a6-4a93-a200-753e2b5a7b8d	17
29b33544-a4b2-4a41-aad1-e10d6a044e68	Jason's Sourdough	5025125000112	6.01	01fb0ec3-3264-4a99-a266-93c535bbecd3	20
fc7d9eee-22a9-4efa-a4e5-76b013917bb6	Jason's Sourdough	5025125000112	9.97	01fb0ec3-3264-4a99-a266-93c535bbecd3	16
9f51d26a-83fa-44b8-9cab-a7d92d1a831b	Jasons	5025125000129	10.79	42159924-7b5b-456f-ba4d-31a61723bbcc	16
e5c536e8-856f-474a-a9e6-37adbf141827	Jasons	5025125000129	4.02	42159924-7b5b-456f-ba4d-31a61723bbcc	20
287973ac-4c62-4533-a9a4-705a81d8976a	Krisprolls	7311070032611	30.07	e806c890-a356-49b6-914c-bdc6068312eb	17
8b2cc145-3aa4-4f39-96e0-fdfabd8246ad	Krisprolls	7311070032611	8.49	e806c890-a356-49b6-914c-bdc6068312eb	16
ba6de5d6-4ea8-45ab-a478-8a915f262b3d	BARILLA NORGE ASbarilla	8076800195057	15.09	890824c6-c31f-4ba3-acec-4008a1a72084	20
8a4ec3de-e8d3-4219-8714-c0ec785a7dbd	Sodebo	3242274030056	2.63	c939f5dc-f952-4a12-8c6d-8144ca634c9c	18
18e81148-12f8-4065-b82b-dd8f93252b7f	Saclà	8001060375109	16.52	55968085-7a2e-47e1-b9cb-beb61e28433a	18
34f3fb80-b825-4d69-9ca6-423f5891a112	Saclà	8001060375109	44.80	55968085-7a2e-47e1-b9cb-beb61e28433a	16
7e5c60f6-1f05-46cc-bfd4-e1962641bfae	Barilla	8076802085738	35.09	b72f1290-0834-438f-83ce-894cb3e79f54	16
8f67d67e-2b85-4c9c-b19b-d3b6abbd21d6	Barilla	8076802085738	17.76	b72f1290-0834-438f-83ce-894cb3e79f54	18
1bff72fe-725c-49b7-820c-4d243192cea6	Kallo	5013665100065	40.53	b6f5b5ff-44a6-4a42-8891-b0840e4a0cb4	18
a2452771-ae3b-46ee-a7f4-4de1ceaf4889	Kallo	5013665100065	28.48	b6f5b5ff-44a6-4a42-8891-b0840e4a0cb4	16
f1d57930-e365-4886-86e6-ad3d5a265d73	Kellogg’s	5059319029702	11.43	ef10043e-1b5e-4c14-8584-ca054bcae679	16
0f329d15-9260-43d3-9f4b-5440da9e06cd	Merchant Gourmet	5018095004341	48.86	d3447ecf-29d5-4432-9c58-9fd1481f80e1	20
ee9db882-a5f6-4f32-a4e4-b8f4849094f8	Merchant Gourmet	5018095004341	19.35	d3447ecf-29d5-4432-9c58-9fd1481f80e1	17
b0b2a124-f956-4430-92aa-0f2eb61c196d	Kallø	5013665103028	19.65	60ea80ae-1e81-4cc9-aab2-91bbe9dead90	18
b008589b-6d7f-4cf7-bfa1-3c4450c550c0	Kallø	5013665103028	28.44	60ea80ae-1e81-4cc9-aab2-91bbe9dead90	20
a71c7db2-cdcc-4fb8-a23e-f0c5f6d93c63	Tilda	5011157888132	11.29	dca23f4f-c97e-4a40-8eaf-efc7f7661e12	18
c08d57c1-ab13-45b8-832d-0f92b2d05cdb	Tilda	5011157888132	21.67	dca23f4f-c97e-4a40-8eaf-efc7f7661e12	16
12aa403a-0b31-49b6-b4f0-7522dda2c1dd	Star	6111184004730	39.78	3b7737a6-0ae5-45a7-b364-685505c688ed	19
39f4db61-fb9d-4d3a-9cf0-c4947ad195da	Star	6111184004730	25.19	3b7737a6-0ae5-45a7-b364-685505c688ed	18
fc609c8c-0435-424f-b37c-d229346808bf	Heinz	50457236	14.74	77fb678a-b226-430d-a1c1-5cc1c10e502d	17
64a87249-5c34-4015-b6ac-7262029bb578	Heinz	87157215	42.25	368aea5c-4df4-4de0-97ed-61a8265da8c5	20
7797b0ce-b925-4a1c-b1a0-8cba7d41fad5	Heinz	87157215	44.60	368aea5c-4df4-4de0-97ed-61a8265da8c5	17
ffb7715f-243f-4532-86d3-b3722fa1dbd6	Heinz	50457250	6.46	8228eaa3-b2a6-4f4f-952b-9b4237991f81	20
\.


--
-- Data for Name: proveedor; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proveedor (id_proveedor, nombre, contacto, telefono) FROM stdin;
16	Distribuciones Garcia	Juan Garcia	600111222
17	Alimentos del Sur	Maria Lopez	600333444
18	Logistica Norte	Pedro Martinez	600555666
19	Importaciones Globales	Ana Rodriguez	600777888
20	Suministros Central	Luis Sanchez	600999000
\.


--
-- Data for Name: recepcion; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.recepcion (id_recepcion, fecha_recepcion, observaciones, id_usuario_receptor) FROM stdin;
4	2025-12-10	Auto generated reception	21f7d1ce-b73e-4377-a92d-b6653468bf14
5	2025-12-10	Auto generated reception	21f7d1ce-b73e-4377-a92d-b6653468bf14
6	2025-12-10	Auto generated reception	21f7d1ce-b73e-4377-a92d-b6653468bf14
\.


--
-- Data for Name: recepcion_pedido; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.recepcion_pedido (id_recepcion_pedido, fecha_vinculacion, id_recepcion, id_pedido) FROM stdin;
4	2025-12-10	4	e2e8fc6e-3d27-4d89-a823-ce83dd6ddc47
5	2025-12-10	5	27bdb072-d612-421b-8c9d-6bdd6959aceb
6	2025-12-10	6	5830a2a0-0555-46e6-aac0-ce9441b4b092
\.


--
-- Data for Name: recepcion_producto; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.recepcion_producto (id_recepcion_producto, cantidad_recibida, observaciones, fecha_recepcion, id_recepcion, id_pedido_producto) FROM stdin;
9	9	Received in good condition	2025-12-10	4	ee7938d6-019c-475f-a22a-4424146b3f78
10	9	Received in good condition	2025-12-10	4	42653aeb-b019-428b-ab82-4dcdbfe400f3
11	2	Received in good condition	2025-12-10	4	b02628bd-1dfd-437c-8717-71aeb49437c4
12	5	Received in good condition	2025-12-10	5	2db81cbb-f55d-424d-a22f-9ff20491d22b
13	10	Received in good condition	2025-12-10	5	1edcbbcd-a38c-42a9-ac1f-9ecdeff2f29e
14	2	Received in good condition	2025-12-10	5	4a327381-57ef-48e8-8c6d-0b75d22953fd
15	5	Received in good condition	2025-12-10	5	63da45e9-e395-4e4f-8379-d9532e47523d
16	7	Received in good condition	2025-12-10	5	6867a0dd-d7b7-4372-9865-67857982fbc6
17	3	Received in good condition	2025-12-10	6	3d301aef-b2e1-457e-89e8-a421160c992c
18	4	Received in good condition	2025-12-10	6	f0864cf1-2774-41be-87b8-68567b16c1fd
19	8	Received in good condition	2025-12-10	6	db88e57b-4301-45fa-981b-928e3707b3c8
20	2	Received in good condition	2025-12-10	6	4e4347b3-c043-4faf-bc79-7923afed72ac
\.


--
-- Data for Name: usuario; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.usuario (id_usuario, nombre, username, password, rol, email, activo, cial_profesor, numero_clase, aula) FROM stdin;
21f7d1ce-b73e-4377-a92d-b6653468bf14	Admin User	admin	$2b$10$9vgtHMBevFDDQ3rJEWTYV.CyX1qz3eo1FDZkpQgVubJAi29p9xUDu	alumno	admin@example.com	t	\N	\N	\N
2c654a79-c9f9-4f78-a87a-02549d70caa3	Chef User	chef	$2b$10$4WLG9pEk0QtG3/W6k6OjPesGwAN2q6YunIFQKiWo771keKjpJtZpC	alumno	chef@example.com	t	\N	\N	\N
\.


--
-- Name: albaran_id_albaran_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.albaran_id_albaran_seq', 1, false);


--
-- Name: albaran_pedido_recepcion_id_albaran_pedido_recepcion_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.albaran_pedido_recepcion_id_albaran_pedido_recepcion_seq', 1, false);


--
-- Name: movimiento_id_movimiento_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.movimiento_id_movimiento_seq', 1, false);


--
-- Name: proveedor_id_proveedor_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.proveedor_id_proveedor_seq', 20, true);


--
-- Name: recepcion_id_recepcion_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.recepcion_id_recepcion_seq', 6, true);


--
-- Name: recepcion_pedido_id_recepcion_pedido_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.recepcion_pedido_id_recepcion_pedido_seq', 6, true);


--
-- Name: recepcion_producto_id_recepcion_producto_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.recepcion_producto_id_recepcion_producto_seq', 21, true);


--
-- Name: proveedor PK_08b53b5334d1fba1a43d61b80b9; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proveedor
    ADD CONSTRAINT "PK_08b53b5334d1fba1a43d61b80b9" PRIMARY KEY (id_proveedor);


--
-- Name: producto_proveedor PK_22197fc836bd55a14bd1899b363; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.producto_proveedor
    ADD CONSTRAINT "PK_22197fc836bd55a14bd1899b363" PRIMARY KEY (id_producto_proveedor);


--
-- Name: pedido_productos PK_2904cbf6247465e190a5fa9fd22; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedido_productos
    ADD CONSTRAINT "PK_2904cbf6247465e190a5fa9fd22" PRIMARY KEY (id_pedido_producto);


--
-- Name: producto_alergeno PK_554f73d8a5b47f0bbbeb82e7c37; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.producto_alergeno
    ADD CONSTRAINT "PK_554f73d8a5b47f0bbbeb82e7c37" PRIMARY KEY (id_producto, alergeno);


--
-- Name: movimiento PK_5733482b859babd5bcdd5ec735b; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.movimiento
    ADD CONSTRAINT "PK_5733482b859babd5bcdd5ec735b" PRIMARY KEY (id_movimiento);


--
-- Name: recepcion_producto PK_6e1bc97b1cce5708b4026afb634; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recepcion_producto
    ADD CONSTRAINT "PK_6e1bc97b1cce5708b4026afb634" PRIMARY KEY (id_recepcion_producto);


--
-- Name: pedido PK_72dab98a1e27f9a1fabc394f64b; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedido
    ADD CONSTRAINT "PK_72dab98a1e27f9a1fabc394f64b" PRIMARY KEY (id_pedido);


--
-- Name: albaran PK_9789f44b6804d3dda08e268dbac; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.albaran
    ADD CONSTRAINT "PK_9789f44b6804d3dda08e268dbac" PRIMARY KEY (id_albaran);


--
-- Name: recepcion_pedido PK_b374c10901642866b5be1fca213; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recepcion_pedido
    ADD CONSTRAINT "PK_b374c10901642866b5be1fca213" PRIMARY KEY (id_recepcion_pedido);


--
-- Name: historial_precio PK_bfa2c1de0a0dfd3173f073b469d; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historial_precio
    ADD CONSTRAINT "PK_bfa2c1de0a0dfd3173f073b469d" PRIMARY KEY (id_historial_precio);


--
-- Name: albaran_pedido_recepcion PK_c32f167acf53cf195a565714b5f; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.albaran_pedido_recepcion
    ADD CONSTRAINT "PK_c32f167acf53cf195a565714b5f" PRIMARY KEY (id_albaran_pedido_recepcion);


--
-- Name: inventario PK_d026f8a15da0fe506783e4ccb7f; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventario
    ADD CONSTRAINT "PK_d026f8a15da0fe506783e4ccb7f" PRIMARY KEY (id_inventario);


--
-- Name: usuario PK_dd52716c2652e0e23c15530c695; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT "PK_dd52716c2652e0e23c15530c695" PRIMARY KEY (id_usuario);


--
-- Name: producto PK_e6f07eaa38082ffd9e20e961691; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.producto
    ADD CONSTRAINT "PK_e6f07eaa38082ffd9e20e961691" PRIMARY KEY (id_producto);


--
-- Name: recepcion PK_e810bcbcd758c3d429ee27f353a; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recepcion
    ADD CONSTRAINT "PK_e810bcbcd758c3d429ee27f353a" PRIMARY KEY (id_recepcion);


--
-- Name: recepcion_producto UQ_21ff707b8ade18f2a96d83512eb; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recepcion_producto
    ADD CONSTRAINT "UQ_21ff707b8ade18f2a96d83512eb" UNIQUE (id_recepcion, id_pedido_producto);


--
-- Name: recepcion_pedido UQ_5fc97759bc07dac971193e2fcaf; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recepcion_pedido
    ADD CONSTRAINT "UQ_5fc97759bc07dac971193e2fcaf" UNIQUE (id_recepcion, id_pedido);


--
-- Name: usuario UQ_6ccff37176a6978449a99c82e10; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT "UQ_6ccff37176a6978449a99c82e10" UNIQUE (username);


--
-- Name: producto_proveedor UQ_f6aa9d6c7ae13bf7f0032ade9b6; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.producto_proveedor
    ADD CONSTRAINT "UQ_f6aa9d6c7ae13bf7f0032ade9b6" UNIQUE (id_producto, id_proveedor);


--
-- Name: pedido_productos FK_19b82cbcb3060d69a4bb20389c6; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedido_productos
    ADD CONSTRAINT "FK_19b82cbcb3060d69a4bb20389c6" FOREIGN KEY (id_producto_proveedor) REFERENCES public.producto_proveedor(id_producto_proveedor);


--
-- Name: albaran_pedido_recepcion FK_29f520f477f151b182f8f08dba5; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.albaran_pedido_recepcion
    ADD CONSTRAINT "FK_29f520f477f151b182f8f08dba5" FOREIGN KEY (id_albaran) REFERENCES public.albaran(id_albaran) ON DELETE CASCADE;


--
-- Name: pedido_productos FK_31d240c66d8f8fcf528bf720ca2; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedido_productos
    ADD CONSTRAINT "FK_31d240c66d8f8fcf528bf720ca2" FOREIGN KEY (id_pedido) REFERENCES public.pedido(id_pedido) ON DELETE CASCADE;


--
-- Name: producto_proveedor FK_32543faa5308635e794626293c8; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.producto_proveedor
    ADD CONSTRAINT "FK_32543faa5308635e794626293c8" FOREIGN KEY (id_producto) REFERENCES public.producto(id_producto) ON DELETE CASCADE;


--
-- Name: recepcion_pedido FK_4e25b09cfbb6317b2c935483c02; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recepcion_pedido
    ADD CONSTRAINT "FK_4e25b09cfbb6317b2c935483c02" FOREIGN KEY (id_pedido) REFERENCES public.pedido(id_pedido) ON DELETE CASCADE;


--
-- Name: pedido FK_512f2a53c873366a90180938ee5; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedido
    ADD CONSTRAINT "FK_512f2a53c873366a90180938ee5" FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario) ON DELETE CASCADE;


--
-- Name: producto_proveedor FK_5c7f15676bf949ca579e3172c57; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.producto_proveedor
    ADD CONSTRAINT "FK_5c7f15676bf949ca579e3172c57" FOREIGN KEY (id_proveedor) REFERENCES public.proveedor(id_proveedor) ON DELETE CASCADE;


--
-- Name: albaran_pedido_recepcion FK_815ed3def436dc1adfad377932f; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.albaran_pedido_recepcion
    ADD CONSTRAINT "FK_815ed3def436dc1adfad377932f" FOREIGN KEY (id_pedido_recepcion) REFERENCES public.recepcion_pedido(id_recepcion_pedido) ON DELETE CASCADE;


--
-- Name: recepcion FK_a57be17aca995f9b7ec36b1cfac; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recepcion
    ADD CONSTRAINT "FK_a57be17aca995f9b7ec36b1cfac" FOREIGN KEY (id_usuario_receptor) REFERENCES public.usuario(id_usuario) ON DELETE SET NULL;


--
-- Name: historial_precio FK_ad830a78a9e2432583e3d8cb342; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historial_precio
    ADD CONSTRAINT "FK_ad830a78a9e2432583e3d8cb342" FOREIGN KEY (id_producto_proveedor) REFERENCES public.producto_proveedor(id_producto_proveedor) ON DELETE CASCADE;


--
-- Name: recepcion_pedido FK_d037d84131a8f3d34ac2be0c5ea; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recepcion_pedido
    ADD CONSTRAINT "FK_d037d84131a8f3d34ac2be0c5ea" FOREIGN KEY (id_recepcion) REFERENCES public.recepcion(id_recepcion) ON DELETE CASCADE;


--
-- Name: inventario FK_d131b3b90db15522a8310cca6dc; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventario
    ADD CONSTRAINT "FK_d131b3b90db15522a8310cca6dc" FOREIGN KEY (id_producto_proveedor) REFERENCES public.producto_proveedor(id_producto_proveedor) ON DELETE CASCADE;


--
-- Name: recepcion_producto FK_df4b1729645feb65cba4436b65b; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recepcion_producto
    ADD CONSTRAINT "FK_df4b1729645feb65cba4436b65b" FOREIGN KEY (id_pedido_producto) REFERENCES public.pedido_productos(id_pedido_producto) ON DELETE CASCADE;


--
-- Name: recepcion_producto FK_e3d0aa3357635ab27236484133e; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recepcion_producto
    ADD CONSTRAINT "FK_e3d0aa3357635ab27236484133e" FOREIGN KEY (id_recepcion) REFERENCES public.recepcion(id_recepcion) ON DELETE CASCADE;


--
-- Name: producto_alergeno FK_eccac5dc928041fa3171faa706c; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.producto_alergeno
    ADD CONSTRAINT "FK_eccac5dc928041fa3171faa706c" FOREIGN KEY (id_producto) REFERENCES public.producto(id_producto) ON DELETE CASCADE;


--
-- Name: movimiento FK_fbe5523fe513e4a0b76e1e476e2; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.movimiento
    ADD CONSTRAINT "FK_fbe5523fe513e4a0b76e1e476e2" FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict Y8bNLrCvrCtdeh1DR1KN3SRqY5lIATB61gXZcJZXdHc56wBD6ztEQKc13hfQj1F

