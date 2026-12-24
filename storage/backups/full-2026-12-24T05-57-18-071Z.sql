--
-- PostgreSQL database dump
--

\restrict 64WiNyXLjSY1n5dIKj79n09lGgNrmru0gmo0nc8al2qjbzBA5KQAXTk2u7GEdAR

-- Dumped from database version 15.19 (Debian 15.19-0+deb12u1)
-- Dumped by pg_dump version 15.19 (Debian 15.19-0+deb12u1)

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

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admin_sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.admin_sessions (
    id integer NOT NULL,
    user_id integer NOT NULL,
    token_hash character varying(128) NOT NULL,
    ip character varying(80),
    user_agent text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    revoked_at timestamp with time zone
);


--
-- Name: admin_sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.admin_sessions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: admin_sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.admin_sessions_id_seq OWNED BY public.admin_sessions.id;


--
-- Name: admin_users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.admin_users (
    id integer NOT NULL,
    full_name character varying(160) NOT NULL,
    username character varying(80) NOT NULL,
    email character varying(180) NOT NULL,
    password_hash text NOT NULL,
    role_id integer NOT NULL,
    department_id integer,
    job_title character varying(120),
    phone character varying(60),
    avatar_url text,
    status character varying(24) DEFAULT 'active'::character varying NOT NULL,
    must_change_password boolean DEFAULT false NOT NULL,
    two_factor_secret character varying(64),
    two_factor_enabled boolean DEFAULT false NOT NULL,
    password_changed_at timestamp with time zone,
    expires_at timestamp with time zone,
    failed_attempts integer DEFAULT 0 NOT NULL,
    locked_until timestamp with time zone,
    last_login_at timestamp with time zone,
    last_login_ip character varying(80),
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: admin_users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.admin_users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: admin_users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.admin_users_id_seq OWNED BY public.admin_users.id;


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_logs (
    id integer NOT NULL,
    user_id integer,
    username character varying(120),
    action character varying(120) NOT NULL,
    module character varying(80) NOT NULL,
    record_id character varying(120),
    result character varying(24) DEFAULT 'success'::character varying NOT NULL,
    ip character varying(80),
    meta jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: backups; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.backups (
    id integer NOT NULL,
    name character varying(200) NOT NULL,
    type character varying(40) NOT NULL,
    status character varying(24) DEFAULT 'completed'::character varying NOT NULL,
    size_bytes integer DEFAULT 0 NOT NULL,
    checksum character varying(80),
    storage character varying(60) DEFAULT 'local-private'::character varying NOT NULL,
    file_name character varying(240) NOT NULL,
    verified_at timestamp with time zone,
    created_by integer,
    created_by_name character varying(120),
    trigger character varying(40) DEFAULT 'manual'::character varying NOT NULL,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: backups_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.backups_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: backups_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.backups_id_seq OWNED BY public.backups.id;


--
-- Name: content_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.content_items (
    id integer NOT NULL,
    type character varying(60) NOT NULL,
    title character varying(220) NOT NULL,
    slug character varying(220),
    summary text,
    body text,
    image_url text,
    category character varying(80),
    region character varying(80),
    department_id integer,
    status character varying(24) DEFAULT 'published'::character varying NOT NULL,
    data jsonb DEFAULT '{}'::jsonb NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    deleted_at timestamp with time zone,
    created_by integer,
    updated_by character varying(120),
    published_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: content_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.content_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: content_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.content_items_id_seq OWNED BY public.content_items.id;


--
-- Name: departments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.departments (
    id integer NOT NULL,
    name character varying(120) NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: departments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.departments_id_seq OWNED BY public.departments.id;


--
-- Name: donations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.donations (
    id integer NOT NULL,
    donor_name character varying(160) NOT NULL,
    email character varying(180) NOT NULL,
    amount numeric(12,2) NOT NULL,
    currency character varying(8) DEFAULT 'CHF'::character varying NOT NULL,
    programme character varying(160) DEFAULT 'Where it is needed most'::character varying NOT NULL,
    frequency character varying(20) DEFAULT 'one-time'::character varying NOT NULL,
    message text,
    status character varying(24) DEFAULT 'pledged'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: donations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.donations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: donations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.donations_id_seq OWNED BY public.donations.id;


--
-- Name: import_jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.import_jobs (
    id integer NOT NULL,
    kind character varying(60) NOT NULL,
    file_name character varying(240),
    total integer DEFAULT 0 NOT NULL,
    created integer DEFAULT 0 NOT NULL,
    updated integer DEFAULT 0 NOT NULL,
    skipped integer DEFAULT 0 NOT NULL,
    errors jsonb DEFAULT '[]'::jsonb NOT NULL,
    conflict_policy character varying(24) DEFAULT 'skip'::character varying NOT NULL,
    user_id integer,
    username character varying(120),
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: import_jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.import_jobs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: import_jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.import_jobs_id_seq OWNED BY public.import_jobs.id;


--
-- Name: integrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.integrations (
    id integer NOT NULL,
    key character varying(80) NOT NULL,
    name character varying(160) NOT NULL,
    enabled boolean DEFAULT false NOT NULL,
    config jsonb DEFAULT '{}'::jsonb NOT NULL,
    status character varying(40) DEFAULT 'not_configured'::character varying NOT NULL,
    last_checked_at timestamp with time zone,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: integrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.integrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: integrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.integrations_id_seq OWNED BY public.integrations.id;


--
-- Name: login_attempts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.login_attempts (
    id integer NOT NULL,
    username character varying(120) NOT NULL,
    success boolean NOT NULL,
    ip character varying(80),
    user_agent text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: login_attempts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.login_attempts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: login_attempts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.login_attempts_id_seq OWNED BY public.login_attempts.id;


--
-- Name: messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.messages (
    id integer NOT NULL,
    name character varying(160) NOT NULL,
    email character varying(180) NOT NULL,
    organisation character varying(180),
    subject character varying(200) NOT NULL,
    message text NOT NULL,
    handled boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: messages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.messages_id_seq OWNED BY public.messages.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    user_id integer,
    role_slug character varying(120),
    type character varying(60) NOT NULL,
    title character varying(200) NOT NULL,
    body text,
    href character varying(200),
    read boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: page_views; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.page_views (
    id integer NOT NULL,
    path character varying(240) NOT NULL,
    views integer DEFAULT 0 NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: page_views_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.page_views_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: page_views_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.page_views_id_seq OWNED BY public.page_views.id;


--
-- Name: revisions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.revisions (
    id integer NOT NULL,
    entity_type character varying(60) NOT NULL,
    entity_id integer NOT NULL,
    entity_label character varying(220),
    data jsonb NOT NULL,
    user_id integer,
    username character varying(120),
    note character varying(200),
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: revisions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.revisions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: revisions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.revisions_id_seq OWNED BY public.revisions.id;


--
-- Name: roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roles (
    id integer NOT NULL,
    name character varying(120) NOT NULL,
    slug character varying(120) NOT NULL,
    description text,
    permissions jsonb DEFAULT '{}'::jsonb NOT NULL,
    system boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- Name: settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.settings (
    key character varying(120) NOT NULL,
    value jsonb NOT NULL,
    updated_by character varying(120),
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: stories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stories (
    id integer NOT NULL,
    slug character varying(180) NOT NULL,
    title character varying(220) NOT NULL,
    excerpt text NOT NULL,
    body text NOT NULL,
    category character varying(80) DEFAULT 'Story'::character varying NOT NULL,
    country character varying(80) DEFAULT 'Global'::character varying NOT NULL,
    image_url text NOT NULL,
    author character varying(120) DEFAULT 'SAF Communications'::character varying NOT NULL,
    featured boolean DEFAULT false NOT NULL,
    published boolean DEFAULT true NOT NULL,
    published_at timestamp with time zone DEFAULT now() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: stories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.stories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: stories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.stories_id_seq OWNED BY public.stories.id;


--
-- Name: subscribers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.subscribers (
    id integer NOT NULL,
    email character varying(180) NOT NULL,
    source character varying(80) DEFAULT 'website'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: subscribers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.subscribers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: subscribers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.subscribers_id_seq OWNED BY public.subscribers.id;


--
-- Name: user_prefs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_prefs (
    user_id integer NOT NULL,
    theme character varying(12) DEFAULT 'light'::character varying NOT NULL,
    language character varying(12) DEFAULT 'en'::character varying NOT NULL,
    timezone character varying(60) DEFAULT 'Europe/Zurich'::character varying NOT NULL,
    date_format character varying(30) DEFAULT 'dd MMM yyyy'::character varying NOT NULL,
    landing_page character varying(120) DEFAULT '/admin'::character varying NOT NULL,
    widgets jsonb DEFAULT '[]'::jsonb NOT NULL,
    notification_prefs jsonb DEFAULT '{}'::jsonb NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: visit_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.visit_events (
    id integer NOT NULL,
    path character varying(240) NOT NULL,
    visitor_id character varying(64),
    referrer_host character varying(160),
    device character varying(20) DEFAULT 'desktop'::character varying NOT NULL,
    country character varying(60),
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: visit_events_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.visit_events_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: visit_events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.visit_events_id_seq OWNED BY public.visit_events.id;


--
-- Name: workflow_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.workflow_items (
    id integer NOT NULL,
    entity_type character varying(60) NOT NULL,
    entity_id integer NOT NULL,
    title character varying(220) NOT NULL,
    status character varying(24) DEFAULT 'submitted'::character varying NOT NULL,
    submitted_by integer,
    submitted_by_name character varying(120),
    reviewer_id integer,
    decision_by integer,
    decision_by_name character varying(120),
    comment text,
    scheduled_at timestamp with time zone,
    published_at timestamp with time zone,
    history jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: workflow_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.workflow_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: workflow_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.workflow_items_id_seq OWNED BY public.workflow_items.id;


--
-- Name: admin_sessions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_sessions ALTER COLUMN id SET DEFAULT nextval('public.admin_sessions_id_seq'::regclass);


--
-- Name: admin_users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_users ALTER COLUMN id SET DEFAULT nextval('public.admin_users_id_seq'::regclass);


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: backups id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.backups ALTER COLUMN id SET DEFAULT nextval('public.backups_id_seq'::regclass);


--
-- Name: content_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.content_items ALTER COLUMN id SET DEFAULT nextval('public.content_items_id_seq'::regclass);


--
-- Name: departments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.departments ALTER COLUMN id SET DEFAULT nextval('public.departments_id_seq'::regclass);


--
-- Name: donations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.donations ALTER COLUMN id SET DEFAULT nextval('public.donations_id_seq'::regclass);


--
-- Name: import_jobs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.import_jobs ALTER COLUMN id SET DEFAULT nextval('public.import_jobs_id_seq'::regclass);


--
-- Name: integrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.integrations ALTER COLUMN id SET DEFAULT nextval('public.integrations_id_seq'::regclass);


--
-- Name: login_attempts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.login_attempts ALTER COLUMN id SET DEFAULT nextval('public.login_attempts_id_seq'::regclass);


--
-- Name: messages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages ALTER COLUMN id SET DEFAULT nextval('public.messages_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: page_views id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.page_views ALTER COLUMN id SET DEFAULT nextval('public.page_views_id_seq'::regclass);


--
-- Name: revisions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.revisions ALTER COLUMN id SET DEFAULT nextval('public.revisions_id_seq'::regclass);


--
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- Name: stories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stories ALTER COLUMN id SET DEFAULT nextval('public.stories_id_seq'::regclass);


--
-- Name: subscribers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscribers ALTER COLUMN id SET DEFAULT nextval('public.subscribers_id_seq'::regclass);


--
-- Name: visit_events id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_events ALTER COLUMN id SET DEFAULT nextval('public.visit_events_id_seq'::regclass);


--
-- Name: workflow_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.workflow_items ALTER COLUMN id SET DEFAULT nextval('public.workflow_items_id_seq'::regclass);


--
-- Data for Name: admin_sessions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.admin_sessions (id, user_id, token_hash, ip, user_agent, created_at, expires_at, revoked_at) FROM stdin;
1	1	0a8e3e1e8e8481598ce3923282b5a1cbaed95078cb8951311b970ecb995aa657	::ffff:127.0.0.1	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.6778.33 Safari/537.36	2026-12-24 05:50:56.422828+00	2026-12-24 13:50:56.422+00	\N
2	1	75530557c10823d1dd1917414ce72cb8844e055a99527d91524e56c2f43d4e8e	::ffff:127.0.0.1	curl/7.88.1	2026-12-24 05:52:39.223794+00	2026-12-24 13:52:39.223+00	\N
3	1	c339af857ae814f98247a359695a5da58438ceed83039d91d5254210666be20e	::ffff:127.0.0.1	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.6778.33 Safari/537.36	2026-12-24 05:53:07.136386+00	2026-12-24 13:53:07.135+00	\N
4	1	2950ffa24773bc483d20001cec7893a693fc94487b80c4164cc96565ff94c326	::ffff:127.0.0.1	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.6778.33 Safari/537.36	2026-12-24 05:54:06.955218+00	2026-12-24 13:54:06.954+00	\N
5	2	f0708da2b2d5265e3b2474f847cd019f2be739ff91c5e45c71f82f42a108f6e3	::ffff:127.0.0.1	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.6778.33 Safari/537.36	2026-12-24 05:54:42.80879+00	2026-12-24 13:54:42.808+00	\N
6	1	ac6547a6a011d3a50a59bc56f295a4057cc21edbb058b5e842b6b14e8a27416c	::ffff:127.0.0.1	curl/7.88.1	2026-12-24 05:55:08.367076+00	2026-12-24 13:55:08.366+00	\N
7	1	9cbbac543ce51b51b797cad93ef9c8500dd48ce26c2b128e3e457c7e97ecf5d6	::ffff:127.0.0.1	curl/7.88.1	2026-12-24 05:57:02.68808+00	2026-12-24 13:57:02.687+00	\N
8	2	7748af3af0b605416250229ec3c684f082edfc39e12206ebcb5f71996c60fb20	::ffff:127.0.0.1	curl/7.88.1	2026-12-24 05:57:02.812396+00	2026-12-24 13:57:02.811+00	\N
9	4	62336dd8905075180eda5ed374f6fcb1bd39fc17907ae91e312b56cb9f6e35d6	::ffff:127.0.0.1	curl/7.88.1	2026-12-24 05:57:02.913719+00	2026-12-24 13:57:02.913+00	\N
10	1	be3fbf8fcc0e05dd9eaa20b4ab426f64500709b0dd3ac4d5c3d38ce62e0a9503	::ffff:127.0.0.1	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.6778.33 Safari/537.36	2026-12-24 05:57:15.434471+00	2026-12-24 13:57:15.433+00	\N
\.


--
-- Data for Name: admin_users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.admin_users (id, full_name, username, email, password_hash, role_id, department_id, job_title, phone, avatar_url, status, must_change_password, two_factor_secret, two_factor_enabled, password_changed_at, expires_at, failed_attempts, locked_until, last_login_at, last_login_ip, created_at) FROM stdin;
2	QA Author	qa-author	qa-author@example.org	scrypt$fe9c2c3799a4d1f2945ef27e418ea278$bcf02d61fe22c88b38dc550fb6f8309717282fb28372937b5d63765f25183af2a683cfa5f29fe86c8144b5aeb6f0982e9ab965113707a8c34d362803b06ac28e	6	2	Author	\N	\N	active	f	\N	f	\N	\N	0	\N	2026-12-24 05:54:42.805+00	::ffff:127.0.0.1	2026-12-24 05:49:31.627712+00
4	QA Viewer	qa-viewer	qa-viewer@example.org	scrypt$524580d6f1ab77a82cbc93909aa6b057$323c929b950d86b97fe3cbbc0b85c2cf72fcd3bee92f0c1b6b4fec424461b8886b0a00277fad256cf1a3552ff0c9751ac07492149d1c94666849cd083a6e1b83	15	\N	Auditor	\N	\N	active	f	\N	f	\N	\N	0	\N	\N	\N	2026-12-24 05:55:08.576468+00
1	SAF Super Administrator	saf-admin	admin@susagfoundation.org	scrypt$7076c24f18913bc31dcfe11fd45cfdb9$39a3699ff7ef5b7d03d921df3bf7f26f878e40f973ba1061b1a851148aa557ad6c74193534110755a6203cc6b174a6430cd7519f2296e106d2de268f766bf31e	1	\N	Super Administrator	\N	\N	active	f	\N	f	2026-12-24 05:48:33.707+00	\N	0	\N	2026-12-24 05:57:15.43+00	::ffff:127.0.0.1	2026-12-24 05:48:33.708176+00
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.audit_logs (id, user_id, username, action, module, record_id, result, ip, meta, created_at) FROM stdin;
40	1	saf-admin	login.success	security	\N	success	::ffff:127.0.0.1	{}	2026-12-24 05:57:15.436819+00
41	1	saf-admin	backup.downloaded	backups	3	success	::ffff:127.0.0.1	{}	2026-12-24 05:57:17.22785+00
42	1	saf-admin	backup.downloaded	backups	2	success	::ffff:127.0.0.1	{}	2026-12-24 05:57:17.235726+00
\.


--
-- Data for Name: backups; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.backups (id, name, type, status, size_bytes, checksum, storage, file_name, verified_at, created_by, created_by_name, trigger, note, created_at) FROM stdin;
1	Full website backup — 2026-12-24T05-50-59-032Z	full	completed	99284	94b125cd433ccd7241cdc10822f192b0ee1b8e85451f0dc9bca6822fd41e11cd	local-private	full-2026-12-24T05-50-59-032Z.sql	2026-12-24 05:51:02.069+00	1	saf-admin	manual	QA automated verification	2026-12-24 05:50:59.196667+00
2	Full website backup — 2026-12-24T05-53-09-748Z	full	completed	100228	327331f819b3ccf7c8f3fb3949b0694b9243b7f5d4b3d0519dbd1f562272bf6f	local-private	full-2026-12-24T05-53-09-748Z.sql	2026-12-24 05:53:12.779+00	1	saf-admin	manual	QA automated verification	2026-12-24 05:53:09.852168+00
3	Full website backup — 2026-12-24T05-54-09-558Z	full	completed	101192	c3c8d8205a0432a724939d969509f5ff0b57de60c0a59d8cdbbf572d9c68f4d5	local-private	full-2026-12-24T05-54-09-558Z.sql	2026-12-24 05:54:12.594+00	1	saf-admin	manual	QA automated verification	2026-12-24 05:54:09.66119+00
\.


--
-- Data for Name: content_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.content_items (id, type, title, slug, summary, body, image_url, category, region, department_id, status, data, sort_order, deleted_at, created_by, updated_by, published_at, created_at) FROM stdin;
\.


--
-- Data for Name: departments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.departments (id, name, description, created_at) FROM stdin;
1	Global Coordination	\N	2026-12-24 05:48:33.650544+00
2	Communications	\N	2026-12-24 05:48:33.651683+00
3	Programmes	\N	2026-12-24 05:48:33.652416+00
4	Finance	\N	2026-12-24 05:48:33.653352+00
5	Human Resources	\N	2026-12-24 05:48:33.654115+00
6	Fundraising	\N	2026-12-24 05:48:33.654982+00
\.


--
-- Data for Name: donations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.donations (id, donor_name, email, amount, currency, programme, frequency, message, status, created_at) FROM stdin;
\.


--
-- Data for Name: import_jobs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.import_jobs (id, kind, file_name, total, created, updated, skipped, errors, conflict_policy, user_id, username, created_at) FROM stdin;
\.


--
-- Data for Name: integrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.integrations (id, key, name, enabled, config, status, last_checked_at, updated_at) FROM stdin;
1	google-analytics	Google Analytics 4	f	{"apiSecret": "", "measurementId": ""}	not_configured	\N	2026-12-24 05:48:33.656062+00
2	google-maps	Google Maps	f	{"query": "", "apiKey": ""}	not_configured	\N	2026-12-24 05:48:33.657266+00
3	smtp	SMTP Email	f	{"host": "", "port": 587, "secure": true, "password": "", "username": ""}	not_configured	\N	2026-12-24 05:48:33.658105+00
4	newsletter	Newsletter Provider	f	{"apiKey": "", "listId": "", "provider": ""}	not_configured	\N	2026-12-24 05:48:33.658982+00
5	storage	Cloud Storage	f	{"bucket": "", "region": "", "provider": "", "accessKey": "", "secretKey": ""}	not_configured	\N	2026-12-24 05:48:33.659798+00
6	payment	Payment Gateway	f	{"provider": "", "publicKey": "", "secretKey": ""}	not_configured	\N	2026-12-24 05:48:33.66055+00
\.


--
-- Data for Name: login_attempts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.login_attempts (id, username, success, ip, user_agent, created_at) FROM stdin;
15	saf-admin	t	::ffff:127.0.0.1	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.6778.33 Safari/537.36	2026-12-24 05:57:15.429227+00
\.


--
-- Data for Name: messages; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.messages (id, name, email, organisation, subject, message, handled, created_at) FROM stdin;
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notifications (id, user_id, role_slug, type, title, body, href, read, created_at) FROM stdin;
1	\N	administrator	backup	Backup completed: Full website backup — 2026-12-24T05-50-59-032Z	\N	/admin/backups	f	2026-12-24 05:50:59.199401+00
2	\N	administrator	backup	Backup completed: Full website backup — 2026-12-24T05-53-09-748Z	\N	/admin/backups	f	2026-12-24 05:53:09.855175+00
3	\N	content-manager	approval	Content submitted for approval: QA Project — Climate Rice Pilot	Submitted by saf-admin.	/admin/approvals	f	2026-12-24 05:53:19.193591+00
4	\N	administrator	backup	Backup completed: Full website backup — 2026-12-24T05-54-09-558Z	\N	/admin/backups	f	2026-12-24 05:54:09.66419+00
5	\N	content-manager	approval	Content submitted for approval: QA Project — Climate Rice Pilot	Submitted by saf-admin.	/admin/approvals	f	2026-12-24 05:54:18.902578+00
6	\N	administrator	system	Settings updated: identity	Updated by saf-admin.	/admin/settings	f	2026-12-24 05:54:25.003679+00
\.


--
-- Data for Name: page_views; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.page_views (id, path, views, updated_at) FROM stdin;
1	__seeded_blog_posts__	0	2026-12-24 04:30:44.443363+00
\.


--
-- Data for Name: revisions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.revisions (id, entity_type, entity_id, entity_label, data, user_id, username, note, created_at) FROM stdin;
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.roles (id, name, slug, description, permissions, system, created_at) FROM stdin;
1	Super Administrator	super-administrator	Unrestricted access to every module, including backups, roles and destructive operations.	{"*": ["*"]}	t	2026-12-24 05:48:33.634206+00
2	Administrator	administrator	Full day-to-day administration except role/permission changes and backup restore.	{"audit": ["view", "export"], "users": ["view"], "system": ["view", "configure"], "backups": ["view", "create", "export"], "content": ["view", "create", "edit", "delete", "publish", "approve", "export", "import"], "privacy": ["view", "edit", "export"], "website": ["view", "edit", "configure", "manage_settings"], "security": ["view"], "settings": ["view", "edit", "manage_settings", "export", "import"], "analytics": ["view", "export"], "approvals": ["view", "approve"], "dashboard": ["view"], "appearance": ["view", "edit", "configure", "manage_settings"], "integrations": ["view", "configure"]}	t	2026-12-24 05:48:33.636566+00
3	Website Manager	website-manager	Owns website identity, appearance, navigation and publishing.	{"audit": ["view"], "system": ["view"], "content": ["view", "create", "edit", "delete", "publish", "approve", "export"], "website": ["view", "edit", "configure", "manage_settings"], "analytics": ["view"], "approvals": ["view", "approve"], "dashboard": ["view"], "appearance": ["view", "edit", "configure", "manage_settings"]}	t	2026-12-24 05:48:33.637787+00
4	Content Manager	content-manager	Creates and reviews content. Cannot change global settings or manage users.	{"audit": ["view"], "content": ["view", "create", "edit", "delete", "publish", "approve", "export", "import"], "website": ["view"], "analytics": ["view"], "approvals": ["view", "approve"], "dashboard": ["view"]}	t	2026-12-24 05:48:33.638768+00
5	Editor	editor	Publishes and edits content submitted by authors.	{"content": ["view", "create", "edit", "delete", "publish", "export"], "analytics": ["view"], "approvals": ["view", "approve"], "dashboard": ["view"]}	t	2026-12-24 05:48:33.639697+00
6	Author	author	Writes content and submits it for approval. Cannot publish.	{"content": ["view", "create", "edit", "export"], "approvals": ["view"], "dashboard": ["view"]}	t	2026-12-24 05:48:33.640734+00
7	Project Manager	project-manager	Manages projects, thematic areas and impact statistics.	{"content": ["view", "create", "edit", "export"], "analytics": ["view"], "dashboard": ["view"]}	t	2026-12-24 05:48:33.641747+00
8	Donation Manager	donation-manager	Manages donation records and campaigns. Cannot touch payment gateway credentials.	{"content": ["view", "create", "edit"], "privacy": ["view"], "analytics": ["view", "export"], "dashboard": ["view"]}	t	2026-12-24 05:48:33.642969+00
9	Finance Manager	finance-manager	Reviews donation records, exports financial data and approves financial operations.	{"analytics": ["view", "export"], "approvals": ["view", "approve"], "dashboard": ["view"]}	t	2026-12-24 05:48:33.644212+00
10	HR Manager	hr-manager	Manages careers, team members and departments.	{"users": ["view"], "content": ["view", "create", "edit"], "dashboard": ["view"]}	t	2026-12-24 05:48:33.645287+00
11	Marketing Manager	marketing-manager	Manages subscribers, campaigns and content performance reporting.	{"content": ["view", "edit"], "privacy": ["view"], "analytics": ["view", "export"], "dashboard": ["view"]}	t	2026-12-24 05:48:33.646228+00
12	SEO Manager	seo-manager	Manages metadata, redirects and search reporting.	{"content": ["view", "edit"], "website": ["view", "edit"], "analytics": ["view", "export"], "dashboard": ["view"]}	t	2026-12-24 05:48:33.647228+00
13	Media Manager	media-manager	Uploads and organises images and documents.	{"content": ["view", "create", "edit"], "website": ["view"], "dashboard": ["view"]}	t	2026-12-24 05:48:33.648135+00
14	Support Manager	support-manager	Handles contact messages, FAQ entries and enquiries.	{"content": ["view", "create", "edit"], "privacy": ["view"], "analytics": ["view"], "dashboard": ["view"]}	t	2026-12-24 05:48:33.648976+00
15	Viewer / Auditor	viewer-auditor	Read-only access for audits and board reporting.	{"content": ["view", "export"], "analytics": ["view"], "dashboard": ["view"]}	t	2026-12-24 05:48:33.649779+00
\.


--
-- Data for Name: settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.settings (key, value, updated_by, updated_at) FROM stdin;
appearance	{"bodyFont": "Poppins", "textColor": "#1C1917", "accentColor": "#39B295", "borderColor": "#EBEAEA", "headingFont": "Poppins", "baseFontSize": "16px", "borderRadius": "8px", "headingColor": "#1C1917", "primaryColor": "#971512", "surfaceColor": "#FAF9F5", "containerWidth": "1440px", "secondaryColor": "#236C5A", "sectionSpacing": "100px", "backgroundColor": "#FFFFFF"}	system	2026-12-24 05:48:33.710542+00
header	{"showSearch": true, "showTopBar": true, "contactHref": "/contact-us", "contactLabel": "Contact Us", "stickyHeader": true, "showSocialIcons": true}	system	2026-12-24 05:48:33.711399+00
footer	{"background": "#151312", "donateHref": "/donation", "donateLabel": "Donate", "copyrightText": "© 2026 Sustainable Agriculture Foundation. All rights reserved.", "showNewsletter": true}	system	2026-12-24 05:48:33.712132+00
homepage	{"cta": true, "hero": true, "sdgs": true, "about": true, "blogs": true, "impact": true, "videos": true, "ourWork": true, "partners": true, "directorQuote": true, "visionMission": true, "globalPresence": true}	system	2026-12-24 05:48:33.712811+00
email	{"fromName": "Sustainable Agriculture Foundation", "fromEmail": "no-reply@susagfoundation.org", "notifyBackup": true, "notifySecurity": true, "adminAlertEmail": "info@susagfoundation.org", "notifyNewMessage": true, "notifyNewDonation": true}	system	2026-12-24 05:48:33.713806+00
security	{"lockMinutes": 15, "sessionHours": 8, "passwordPolicy": {"minLength": 10, "requireUpper": true, "requireNumber": true, "requireSymbol": true}, "maxFailedAttempts": 5, "twoFactorRequired": false, "forceLogoutMinutes": 0, "allowNewRegistrations": false}	system	2026-12-24 05:48:33.714757+00
backup	{"schedule": "weekly", "retainCount": 10, "includeMedia": true, "remoteTarget": "", "scheduleHour": 2, "storageTarget": "local-private", "includeContent": true, "includeDatabase": true}	system	2026-12-24 05:48:33.715578+00
performance	{"paginateSize": 20, "lazyLoadImages": true, "cacheTtlMinutes": 10}	system	2026-12-24 05:48:33.716302+00
privacy	{"cookieConsent": false, "cookieMessage": "We use cookies to improve your experience of our website.", "anonymiseOnErase": true, "privacyPolicyUrl": "/about-us", "dataRetentionMonths": 24}	system	2026-12-24 05:48:33.716962+00
__bootstrap_v1__	{"at": "2026-12-24T05:48:33.718Z"}	system	2026-12-24 05:48:33.718362+00
identity	{"email": "info@susagfoundation.org", "phone": "+41 61 323 23 23", "address": "Basel, Switzerland", "logoUrl": "https://dashboard.susagfoundation.org/wp-content/uploads/2025/02/saf-logo.svg", "siteName": "Sustainable Agriculture Foundation", "copyright": "© 2026", "mapsQuery": "Basel, Switzerland", "faviconUrl": "/icon.svg", "officeHours": "Monday – Friday, 09:00 – 17:00 CET (QA edit)", "siteTagline": "Our 45-year legacy as a Swiss-based Foundation", "registration": "Registered in Switzerland as a not-for-profit association.", "logoFooterUrl": "https://dashboard.susagfoundation.org/wp-content/uploads/2025/02/saf-logo-footer.svg", "organizationName": "Sustainable Agriculture Foundations International Association (SAFIA)", "organizationDescription": "SAF delivers demand-led innovations in agriculture, ensuring sustainable market access for smallholder farmers across Asia and Africa."}	saf-admin	2026-12-24 05:54:24.996+00
\.


--
-- Data for Name: stories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.stories (id, slug, title, excerpt, body, category, country, image_url, author, featured, published, published_at, created_at) FROM stdin;
32	saf-africa-expands-healthy-diets-targeting-1-5-million-people-in-selected-counties-in-kenya	SAF-Africa expands healthy diets targeting 1.5 million people in selected counties in Kenya	We are excited to kick off the MIND (Market Innovations & Demand Generation for Healthy Diets) project to improve access to affordable, nutritious fruits and vegetables in Kenya. The project aims to reach over 1.5 million people across Kiambu, Bungoma and Trans Nzoia counties over the next five years. The project will strengthen existing county…	We are excited to kick off the MIND (Market Innovations & Demand Generation for Healthy Diets) project to improve access to affordable, nutritious fruits and vegetables in Kenya. The project aims to reach over 1.5 million people across Kiambu, Bungoma and Trans Nzoia counties over the next five years.\n\nThe project will strengthen existing county market systems and links between producers, food vendors and consumers, helping nutritious foods reach more households while creating new opportunities for local businesses and communities. It aims to improve nutrition outcomes for households in Kenya.\n\nAcross urban markets, peri-urban areas and farming communities, the work will focus on practical ways to improve the availability, affordability of fruits and vegetables, and strengthen the market systems that communities already rely on for nutrient-dense foods for daily consumption. Building on experience from our existing programmes, SAF-Africa will assess and refine market-based approaches aligned to our mission to build healthier, nutritious, resilient and inclusive food systems.\n\nThe project is supported by the Gates Foundation and the UK’s Foreign, Commonwealth & Development Office (FCDO). Together, we are investing in a future where healthy diets is not a privilege, but a reality for everyone.	Blog	Africa	https://dashboard.susagfoundation.org/wp-content/uploads/2026/12/Mind-Project-Launch-2.png	SAF Communications	f	t	2026-12-06 00:00:00+00	2026-12-24 04:30:44.78782+00
33	saf-africa-shares-nutrition-and-food-systems-lessons-at-mnf2026	SAF-Africa Shares Nutrition and Food Systems Lessons at MNF2026	How can nutrition programmes deliver lasting impact in a changing food system? This question featured prominently at the Micronutrient Forum’s 7th Global Conference (MNF2026), held in Accra, Ghana, from 28 September to 2 October 2026, under the theme “Nutrition at the Frontiers of a Changing Environment.” The conference brought together actors working across nutrition, agriculture,…	How can nutrition programmes deliver lasting impact in a changing food system? This question featured prominently at the Micronutrient Forum’s 7th Global Conference (MNF2026), held in Accra, Ghana, from 28 September to 2 October 2026, under the theme “Nutrition at the Frontiers of a Changing Environment.” The conference brought together actors working across nutrition, agriculture, health and food systems to explore how countries can sustain nutrition progress amid climate change, conflict and changing development financing.\n\nSustainable Agriculture Foundation-Africa (SAF-Africa) participated through conference sessions, learning exchanges and two e-poster presentations showcasing lessons from its Nutrition in City Ecosystems (NICE) Project in Kenya. The presentations explored how to strengthen nutritional knowledge among peri-urban farmers and how multi-stakeholder platforms can advance local nutrition policy. Drawing on experience in Busia and Bungoma, the project shared lessons on connecting nutrition priorities with local food systems and strengthening collaboration among county stakeholders.\n\nA key message from the conference was that improving nutrition requires action beyond the health sector. Climate resilience, local food production, markets, food safety and local governance all influence the availability and accessibility of nutritious foods. Discussions also highlighted opportunities for private-sector engagement in improving diets and food safety, alongside the importance of evidence and local leadership in sustaining nutrition programmes. These priorities resonate with SAF-Africa’s work to connect agriculture, food systems and nutrition through locally grounded approaches.\n\nThe engagement also created opportunities to exchange experiences with other organisations and identify potential areas for collaboration, particularly in nutrition, food safety and access to nutritious foods. SAF-Africa will draw on these shared lessons to inform programme development, strengthen relevant partnerships and pursue opportunities to mobilise resources for future nutrition initiatives. The experience in Accra reinforced the importance of integrated, evidence-informed approaches that connect local action with wider food systems transformation.	Blog	Africa	https://dashboard.susagfoundation.org/wp-content/uploads/2026/11/Africa-B1.jpg	SAF Communications	f	t	2026-11-18 00:00:00+00	2026-12-24 04:30:44.78782+00
34	finance-is-the-backbone-of-our-impact-rhoda-waweru	“Finance is the backbone of our impact.” — Rhoda Waweru	Rhoda Waweru became SAF-Africa’s Finance and Operations Manager in May 2026. In this interview, we asked her about the significance of her role in strengthening the organization’s ability to deliver impact for smallholder farmers. Rhoda also speaks about transparency, financial stewardship, and what sustainability really means for the communities SAF-Africa serves. What are you most…	Rhoda Waweru became SAF-Africa’s Finance and Operations Manager in May 2026. In this interview, we asked her about the significance of her role in strengthening the organization’s ability to deliver impact for smallholder farmers. Rhoda also speaks about transparency, financial stewardship, and what sustainability really means for the communities SAF-Africa serves.\n\nWhat are you most proud of in terms of strengthening SAF-Africa’s ability to deliver impact for smallholder farmers and agricultural communities?\n\nWhat I’m most proud of is the direct testimonies from smallholder farmers and agricultural communities about how SAF-Africa has impacted their livelihoods. I particularly remember this coming through at the organization’s official unveiling. Listening to farmers sharing their experiences firsthand was a defining moment for me. It reinforced that the collaboration between the programs and the operations team is not just a back-office process, but an enabler to run the programs smoothly and reach the people who need them most. The impact is what brings me the most fulfillment in my career journey.\n\nHow does your function help SAF-Africa turn its vision into tangible outcomes for farmers, agri- entrepreneurs, women, and youth across the regions we serve?\n\nThe finance function helps the organization turn its vision into tangible outcomes by acting as the engine that enables other departments to deliver effectively. It starts with ensuring that every transaction complies with donor regulations, statutory requirements, and internal policies and procedures. With this in place, donor resources are safeguarded and allocated efficiently across projects so that more value reaches the farmers and other stakeholders.\n\nWhat role does sound financial management play in ensuring these innovations reach more communities and remain sustainable over time?\n\nSound financial management plays a pivotal role in ensuring SAF-Africa achieves its mission of scaling sustainable and climate-smart agriculture solutions. It is the vehicle that ensures donor funds are utilized efficiently and strictly for their intended purposes, building the trust and credibility needed to attract continued and new projects. Practically, this means tracking budgets monthly to catch variances early, maintaining transparency and accountability for every shilling spent on an activity, and guiding the right investment decisions. This discipline ensures donor confidence and demonstrates the organization’s financial integrity.\n\nDuring your interim role, what financial or operational improvements are you most excited about, and how have they strengthened the organization’s effectiveness?\n\nDuring my time as Interim Finance Manager, several improvements stand out that I’m proud of. First, continuous sensitization of financial policies across the organization helped build a stronger culture of compliance, with staff better understanding and consistently applying procedures. Second, I worked closely with the finance team to systematically address audit  ecommendations, which led to improvements such as asset tagging and a reduction in repeat audit findings, reflecting  stronger internal controls and better follow-through on corrective actions. Third, the finance team improved the turnaround time for staff to advance retirements, which not only eased pressure on staff but also strengthened our financial accountability by ensuring funds advanced were reconciled and accounted for more promptly. Together, these improvements have strengthened the organization’s financial discipline, reduced risk exposure, and made the finance function more responsive to the needs of staff and programs alike.\n\nDonors, partners, and communities place significant trust in organizations like SAF-Africa. How do transparency, accountability, and strong financial controls contribute to maintaining that trust?\n\nTransparency and accountability are core to SAF-Africa’s vision, and when combined with strong financial controls, they create a powerful foundation of trust that attracts and retains donors, partners, and stakeholders. Transparency ensures that financial information is open, accurate, and accessible to those who need it, while accountability ensures that we take ownership of how\nresources are used and are answerable for outcomes. Strong financial controls tie these together in practice; they ensure that resources are expended strictly for their intended purposes, reduce the risk of financial mismanagement, and provide assurance that every shilling is traceable and justified. Ultimately, this combination doesn’t just satisfy compliance requirements — it\ndemonstrates to donors, partners, and communities that SAF-Africa is a credible and responsible steward of the resources entrusted to us, which is essential for sustaining long-term partnerships and funding.\n\nWhat does sustainability look like for you?\n\nFrom a finance perspective, sustainability means ensuring that SAF-Africa’s resources are managed prudently and strategically so that the organization remains a going concern, well beyond the life of any single donor-funded project. This includes maintaining healthy reserves to cushion against funding gaps, diversifying our income sources to reduce over-reliance on any one donor, and ensuring that our assets and systems are robust enough to continue supporting program delivery even as funding cycles change. Equally important is building strong financial systems and capacity, both within the finance function and across the wider organization, so that good financial practices are institutionalized rather than dependent on any one individual. For the communities we serve, this translates into consistency and reliability: programs that aren’t disrupted by short-term funding shocks, and impact that continues to be delivered well into the future. Ultimately, sustainability isn’t just about keeping the organization financially afloat; it’s about ensuring our financial health directly underpins our ability to deliver on our mission over the\nlong term.\n\nWhat opportunities excite you most about supporting SAF-Africa’s next phase of growth and impact?\n\nAs I step into this new role, what excites me most is the opportunity to continuously strengthen SAF-Africa’s financial processes and procedures in support of delivering sustainable financial goals. I’m particularly looking forward to building on the systems and controls already in place, and refining them to ensure they keep pace with the organization’s growth and evolving donor requirements. Equally exciting is the opportunity to support the finance function in building a stronger, more resilient team, investing in capacity building, mentorship, and cross-training so that the team is well-equipped to handle increasing complexity and is not dependent on any single individual. Together, these efforts will ensure that as SAF-Africa grows, our financial foundation grows with it, strong enough to support the organization’s expanding impact for farmers, agri-\nentrepreneurs, women, and youth.\n\nWhat lessons have you learned about leadership, resilience, and stewardship during your journey to inspire young careers?\n\nOn leadership, I’ve learned that it’s less about authority and more about supporting and developing the people around you, creating an environment where team members can grow, take ownership, and perform at their best. On resilience, I’ve learned the importance of remaining calm under pressure, especially in a finance role where deadlines, audits, and donor reporting can be\ndemanding; staying composed allows you to think clearly and make sound decisions even in moments when the pressure is high. And finally, on stewardship, I’ve learned that organizational funds must always be treated as a trust, not a personal resource; every decision I make is guided by the responsibility to safeguard resources on behalf of donors, the organization, and ultimately the\ncommunities we serve.\n\nWhat financial trends or opportunities in the agriculture and development sectors excite you most, particularly in unlocking sustainable impact for farmers, women, and youth?\n\nWhat excites me most are opportunities around strengthened grant management and financial compliance, particularly as donors increasingly demand greater transparency, value for money, and demonstrable impact from the resources they invest. I see this as an opportunity rather than just a  requirement. Organizations that build strong compliance and financial management systems are better positioned to access larger and more diverse funding. This, in turn, allows us to channel more resources directly toward farmers, women, and youth in a sustainable and accountable way.\n\nDo you have an example of how financial planning has helped SAF-Africa deliver stronger results or greater efficiency?\n\nFinancial planning is central to every successfully completed project at SAF-Africa. We take it seriously because it’s the approach that smoothens our delivery and ensures donor funds are well spent and impact is achieved. In practice, this is driven through structured budgeting at the start of each project and monthly tracking of budget versus actuals. This structured approach to managing resources doesn’t just keep us compliant — it ensures that every shilling is directed toward activities that move us closer to our goals, ultimately helping SAF-Africa achieve stronger results and greater efficiency in project delivery.\n\nWhat do you love doing outside your work routine?\n\nI love swimming and spending quality time with my family. Reading is also one of my hobbies. I’m currently reading Atomic Habits by James Clear. The author emphasizes the importance of small, consistent improvements, which he calls for marginal gains and which compound over time.	Blog	Africa	https://dashboard.susagfoundation.org/wp-content/uploads/2026/07/Blog-Image-to-use-scaled.webp	SAF Communications	f	t	2026-04-26 00:00:00+00	2026-12-24 04:30:44.78782+00
35	transforming-field-officers-into-entrepreneurial-leaders	Transforming field officers into entrepreneurial leaders	Strengthening farmer outreach in Rwanda through the TUBURA Agri-entrepreneurship program  From 4–9 June, SAF-Africa visited Rwanda’s Southern Province to engage with Field Officers and programme leaders under the TUBURA Agri-Entrepreneurship Program, implemented in partnership with One Acre Fund. Through field visits, focus group discussions with 109 Field Officers across Ruhango and Kamonyi Districts, site assessments,…	Strengthening farmer outreach in Rwanda through the TUBURA Agri-entrepreneurship program \n\nFrom 4–9 June, SAF-Africa visited Rwanda’s Southern Province to engage with Field Officers and programme leaders under the TUBURA Agri-Entrepreneurship Program, implemented in partnership with One Acre Fund. Through field visits, focus group discussions with 109 Field Officers across Ruhango and Kamonyi Districts, site assessments, and consultations with departmental leads, the team explored how a new Field Officer-led Demand Activation and Farmer Outreach Model is strengthening farmer engagement and improving access to agricultural products and services. The initiative aims to transform Field Officers into entrepreneurial market leaders capable of driving farmer adoption, building trust, and creating more sustainable last-mile delivery systems.\n\nThis initiative is reimaging 60 Field Officers from input distributors into commercially driven leaders of farmer outreach and demand creation. Through focused mentorship they are gaining the skills and tools to drive farmer acquisition, product adoption, repayment, and retention while improving site-level performance. The program targets full certification, at least 90% coaching compliance, and strong, validated outreach plans across all sites. Ultimately, resulting to higher farmer conversion, stronger retention and repeat purchases, and improved contribution margins fueling sustainable growth and better farmer livelihoods.\n\n“Field Officers play a vital role in connecting farmers to agricultural services, yet many are expected to balance extension support, sales, credit management, inventory oversight, data collection, and farmer training with limited access to market intelligence, and site level performance management systems. The TUBURA Agri-Entrepreneurship Program was designed to address this gap.” Comments Jane Chapia, Project Coordinator, TUBURA.\n\n“SAF-Africa’s approach combines training, coaching, and performance monitoring through a three-stage capability-building model. The first phase focuses on entrepreneurial mindset, commercial strategy, demand planning, and market intelligence. The second strengthens farmer outreach, sales funnel management, and demonstration-to-sales conversion. The final phase focuses on site-level performance optimization through adaptive coaching, data use, and unit economics tracking.” Adds Faith Mbuguah, SAF-A’s Agri-entrepreneurship Development Lead.\n\nField visits have already revealed important insights. Farmer adoption is often influenced less by awareness than by affordability, trust, and timing. Field Officers who build strong relationships are more successful at converting interest into purchases and retaining customers, while weak engagement often leads farmers to seek alternatives elsewhere. The program also reinforces an important lesson: strong commercial strategies only succeed when paired with effective farmer outreach framework and consistent farmer engagement.\n\nTo support implementation, Field Officers will participate in intensive two phased bootcamps, biweekly coaching sessions, quarterly learning reviews, and real-time KPI tracking. These systems help translate training into measurable performance improvements. By strengthening frontline agricultural leadership, this initiative is building a more responsive, commercially sustainable, and farmer-centered “last-mile” delivery model. \n\nSAF-A will kick off with an outreach-focused Field Officer’s bootcamp, then move into operationalizing those systems on the ground. From there it’s field-based coaching and handholding to tighten outreach quality, build follow-up discipline, and get conversion management right.	Blog	Africa	https://dashboard.susagfoundation.org/wp-content/uploads/2026/06/Tubura-1-scaled.jpg	SAF Communications	f	t	2026-04-26 00:00:00+00	2026-12-24 04:30:44.78782+00
36	highland-farmers-learn-regenerative-agriculture-hands-on	Highland farmers learn regenerative agriculture hands on	Regenerative agriculture doesn’t just happen; it all starts with training. The training forms part of the Central Highlands Ecoregion Foodscape (CHEF), a landscape initiative led by The Nature Conservancy (TNC) and implemented in partnership with Sustainable Agriculture Foundation Africa (SAF-A) and other stakeholders to advance regenerative agriculture, landscape water conservation, biodiversity conservation and resilient livelihoods…	Regenerative agriculture doesn’t just happen; it all starts with training. The training forms part of the Central Highlands Ecoregion Foodscape (CHEF), a landscape initiative led by The Nature Conservancy (TNC) and implemented in partnership with Sustainable Agriculture Foundation Africa (SAF-A) and other stakeholders to advance regenerative agriculture, landscape water conservation, biodiversity conservation and resilient livelihoods across Kenya’s Central Highlands.\n\nOn a cool highland morning in Harambee Kio Farm, Ol Kalou Sub-county, Nyandarua County, 31 smallholders converged on a local farm for purpose-driven training. Their day had a clear goal: to establish a regenerative agriculture demonstration farm for potato production. The training forms part of the Central Highland Ecoregion Foodscape project (CHEF).\n\n“Our aim is to give farmers a living, on-the-ground reference point”, says SAF-A agronomist Samson Mwangi. “The demo farm is a place where they can return, observe, and measure the difference that regenerative practices make”. Samson facilitated the training, which also attracted representatives from Equity Group Foundation and Real IPM. “This mixed participation illustrates the increasing multi-stakeholder interest in what regenerative agriculture can deliver for smallholders,” he comments.\n\nGetting so many farmers to show up on a chilly April morning, ready and engaged, is no small feat. Credit for that goes to local Farmers’ Hub manager Zachary Kariuki. His mobilization of the community made the day possible. “The farm was an inspiring backdrop for this training”, says Zachary. “Mature avocado orchards flank the potato plots, and a shelter houses rows of beehives. It’s a quiet but powerful illustration of what an integrated, regenerative farm can look like when different activities run in harmony.” At the heart of the training lay the establishment of the demonstration farm. Samson Mwangi guided farmers through the practical steps of setting up a potato demo plot on regenerative principles. Topics included soil preparation, preservation of organic matter, and planting techniques that work with the land rather than against it. Samson explained each step so that smallholders can replicate everything in their own fields. For many attending, it was the first time they had received structured, expert guidance on a practice they had long attempted by instinct alone.\n\nAfter setting up the demo, Samson broadened the conversation. In the avocado orchard, he led a hands-on pruning session. This showed farmers how strategic pruning improves canopy airflow, reduces disease pressure, encourages better fruit set, and ultimately lifts yields.\n\nThe training also addressed biodiversity, a theme that runs through everything CHEF promotes. Samson drew connections between diverse planting systems, soil health, and farm resilience. “SAF-A wants farmers to understand that regenerative agriculture is not a single technique but a whole-farm philosophy”, he explains. “Over time, companion crops, cover crops, and varied species work together to build a living, productive system.”\n\nThe farm’s impressive apiary was a lesson in itself. Housing multiple Langstroth hives in a purpose-built shelter, illustrates how beekeeping integrates naturally into a regenerative farming system. The bees ensure pollination that boosts avocado and potato yields and supports local biodiversity. They also provide an additional source of household income. “For farmers looking to diversify, it’s an inspiring model”, Samson Mwangi adds.\n\nA guest speaker Simon Mwangi Wakaruhiu from the local Water Resource Users Association (WRUA) added a vital dimension to the day by addressing efficient water management. Nyandarua’s highland landscape forms a critical water catchment for the wider region. How local farmers manage water has consequences far beyond their own fields. The WRUA speaker helped participants connect their daily farming decisions to the bigger picture of watershed health and long-term water security. Where biodiversity meets income- generation:\n\nThe potato demo established during this training will continue to serve as a live learning site for the wider Harambee Kio farming community. As the season progresses, farmers will be able to observe, compare, and apply the regenerative practices demonstrated. “This will make the training day much more than a one-off event”, declares Samson. “We want it to be the beginning of a sustained learning journey”. CHEF combines SAF-A technical expertise,  community trust built by a dedicated Hub manager, and a project vision broad enough to connect soil health, water stewardship, biodiversity, and farmer livelihoods into a single,\ncoherent story. In Harambee Kio, that story is off to a good start. \n\n“At The Nature Conservancy, we view demonstration farms as catalysts for landscape-scale change. Through the Central Highlands Ecoregion Foodscape (CHEF), we are working with partners to empower farmers with practical solutions that restore soil health, protect critical water resources, enhance biodiversity, and strengthen livelihoods. These learning sites show that regenerative agriculture can simultaneously deliver benefits for people and nature, creating more resilient food systems across Kenya’s Central Highlands.” Concludes Bernice Sainepo, Foodscape Director, Central Highlands Ecoregion Foodscape (CHEF), The Nature Conservancy.	Blog	Global	https://dashboard.susagfoundation.org/wp-content/uploads/2026/05/image.png	SAF Communications	f	t	2026-05-17 00:00:00+00	2026-12-24 04:30:44.78782+00
37	see-it-learn-it-and-farm-it	See it, Learn it and, Farm it. 	CHEF’s new 7 Centers of Excellence (CoE) launch in Kenya’s highlands. On 1 April 2026, SAF-Africa and partners launched seven farmer-led Centers of Excellence in Nyandarua County, Kenya, converting agroecological concepts into actionable farming practices and giving smallholders a front-row seat to innovations that restore land, protect water, and put money in their pockets. SAF-A…	CHEF’s new 7 Centers of Excellence (CoE) launch in Kenya’s highlands.\n\nOn 1 April 2026, SAF-Africa and partners launched seven farmer-led Centers of Excellence in Nyandarua County, Kenya, converting agroecological concepts into actionable farming practices and giving smallholders a front-row seat to innovations that restore land, protect water, and put money in their pockets. \n\nSAF-A believes in agroecology as a “tool” to protect nature, conserve the richness of biodiversity, and restore degraded ecosystems. Centres of Excellence (CoEs) will help us demonstrate these innovations to smallholder farmers. They will see how a wide range of innovations work and transfer the learning onto their farms. We gathered at KIMNA farmers’ hub to officially launch 7 CoEs that will serve smallholders famers under our CHEF project. \n\nThese CoEs will serve as farmer-led demonstration sites where innovations are tested, showcased, and scaled. They will act as last-mile delivery points, integrate production, sustainability, and market access, while enabling hands-on learning, access to quality inputs, and stronger linkages to markets. Beyond that, the CoEs will foster continuous knowledge sharing, capacity building, and the growth of Agri-Entrepreneur-led agribusinesses to benefit smallholder farmers across the Central Highland region.” comments Glory Kibiti, CHEF project coordinator.\n\nEach CoE trains farmers in practical soil health: composting to restore microbes, cover crops to prevent erosion, minimum tillage to retain moisture, agroforestry to recycle nutrients, and contour farming to slow runoff. Water is systematically harvested, stored, and efficiently distributed through water pans, roof catchments, storage tanks, and drip irrigation systems, alongside conservation measures such as indigenous tree planting (e.g., bamboo for aquifer recharge) and runoff control. The goal: farm without depleting. “We’re teaching farmers to use soil and land sustainably and regeneratively,” says Mathews, project agronomist.\n\nThe centres will run multiple enterprises side by side: you will find capsicum in greenhouses, cabbage seedling production, fodder, maize, potato, cauliflower, broccoli, carrots, and avocado trees. Crop diversification cushions farmers from weather shocks and market swings. Combined with animal husbandry: dairy, rabbits, sheep, and poultry – the system creates year-round cash flow and nutrition.\n\nBeyond demos, the centres act as delivery points. Farmers access certified seed and seedlings, disease-free planting material through soil sterilization, and training on post-harvest handling. The same sites link producers to buyers, turning learning into sales. They’re designed to grow Agri-Entrepreneur-led agribusinesses that serve the wider community.\n\n“We’re proud to have partnered with The Nature Conservancy, County Government of Nyandarua, Equity, and NPCK on a shared mission: to empower communities to restore land, protect water, and enhance biodiversity,” says Faith Mbuguah, SAF-Africa’s Head of Agri-Entrepreneurship.	Blog	Africa	https://dashboard.susagfoundation.org/wp-content/uploads/2026/04/image-13.png	SAF Communications	f	t	2026-04-26 00:00:00+00	2026-12-24 04:30:44.78782+00
38	welcome-ms-akinyi-linda-koi	Welcome, Ms. Akinyi Linda Koi	Executive Director at SAF-Africa | Effective 1 April 2026 The Board of Directors of the Sustainable Agriculture Foundation – Africa (SAF-Africa) is pleased to announce the appointment of Ms. Akinyi Linda Koi as the Executive Director of the organization, with effect from 1st April 2026. Linda, who previously served as the Interim Executive Director since…	Executive Director at SAF-Africa | Effective 1 April 2026\n\nThe Board of Directors of the Sustainable Agriculture Foundation – Africa (SAF-Africa) is pleased to announce the appointment of Ms. Akinyi Linda Koi as the Executive Director of the organization, with effect from 1st April 2026.\n\nLinda, who previously served as the Interim Executive Director since 1st July 2025, following the departure of our former Executive Director, Lucy Kioko now takes on the SAF-Africa leadership at an important moment in the organization’s growth and evolution. SAF-Africa, a non-profit legacy organization, is working to improve farmer incomes and food security by delivering smallholder-relevant innovations, strengthening access to markets, scaling climate-smart agriculture, and advancing the inclusion of women, youth, and disadvantaged groups across Africa. In making this appointment, the Board recognized Linda’s strong professional background in finance leadership and organizational stewardship.\n\nHer track record as a head of finance, building strong institutional frameworks through enforcement of strong governance structures, positions her well to support SAF-Africa’s next phase of institutional strengthening, strategic growth, and programmatic scale. The Board is confident that she will provide the leadership required to advance SAF-Africa’s mission of scaling up collective action on markets and innovations so that farming can better serve smallholder families, rural communities, and nature.\n\nUnder her leadership, SAF-Africa will continue to deepen its work across priority areas including seed systems development, agri-entrepreneurship, climate resilience and inclusive finance solutions, catalytic market-based approaches, and research and development.\n\n As SAF-Africa builds on its legacy and expands its reach across the continent, the Board looks forward to working closely with Linda to strengthen partnerships, accelerate impact, and deliver on the organization’s vision of a world in which smallholders, communities, and nature thrive together.\n\nThe Board warmly welcomes Linda and wishes her every success in this new role.\n\nWarm regards,\n\nMandla Nkomo – Chair, Board of Directors	Blog	Kenya	https://dashboard.susagfoundation.org/wp-content/uploads/2026/04/Welcome-Ms.-Akinyi-Linda-Koi-Website-scaled.jpg	SAF Communications	f	t	2026-04-01 00:00:00+00	2026-12-24 04:30:44.78782+00
39	bangladesh-delegation-at-irri-delegation-consists-members-from-dae-and-saf-bangladesh	Bangladesh Delegation Explores Climate-Smart Rice Technologies at IRRI	Los Baños, Laguna, Philippines | 18-21 February 2026 A six-member delegation from Bangladesh recently visited the International Rice Research Institute (IRRI) in the Philippines to explore innovative technologies and research approaches aimed at strengthening sustainable rice production and climate resilience in Bangladesh. The visit was organized under the Introducing Water Efficient Technologies in the Barind…	Los Baños, Laguna, Philippines | 18-21 February 2026 \n\nA six-member delegation from Bangladesh recently visited the International Rice Research Institute (IRRI) in the Philippines to explore innovative technologies and research approaches aimed at strengthening sustainable rice production and climate resilience in Bangladesh.\n\nThe visit was organized under the Introducing Water Efficient Technologies in the Barind Tract (IWET) project, which is supported by The Coca-Cola Foundation, co-supported by the 2030 Water Resources Group of the World Bank, and implemented by the Sustainable Agriculture Foundation Bangladesh.\n\nThe four-day study tour, held from 18–21 February 2026, included Md. Moktar Hossain, Joint Secretary from the Ministry of Agriculture; Dr. S. M. Hasanuzzaman, Project Director of the RDADP Project under the Department of Agricultural Extension (DAE); Mr. S. M. Aminuzzaman, Deputy Project Director (DPD) of the Agriculture Development Project for Rajshahi Division through Expansion of Modern Technology; two monitoring officers from the project, Md. Naim Hasan and Md. Anik Mehfuj; and Md. Abdur Rouf, Director of Program Development at SAF Bangladesh. The visit aimed to enhance technical knowledge, strengthen institutional collaboration, and identify practical solutions that can improve rice production systems while reducing environmental impact. \n\nDuring the visit, the delegation participated in several technical sessions focused on key themes relevant to sustainable rice production, including:\n\nAlternate Wetting and Drying (AWD) for water-efficient rice cultivation\n\nAccelerating Methane Reduction (AMR) initiatives in rice systems\n\nCarbon credit pilots and digital Monitoring, Reporting, and Verification (MRV) systems\n\nPrecision agriculture technologies, including drones and laser land leveling\n\nDigital decision-support tools designed to support farmers in crop management\n\nThese technologies are increasingly important for countries like Bangladesh, where rice production must adapt to water scarcity, climate change, and rising production costs.\n\nAt IRRI headquarters, the delegation attended presentations by senior scientists on the institute’s global research strategy and its ongoing collaboration with Bangladesh.\n\nKey learning sessions included:\n\nRice Crop Manager, a digital advisory platform that helps farmers make better crop management decisions\n\nDirect Seeded Rice (DSR) technologies for efficient crop establishment\n\nGreenhouse Gas (GHG) measurement systems used to monitor emissions in rice fields\n\nPrecision agriculture solutions, including drone-based monitoring and data collection\n\nThe delegation also visited the Plant Growth Facility and the Grain Quality and Nutrition Center, gaining insights into advanced research on rice breeding, grain quality, and nutrition.\n\nField demonstrations of DSR technology, drone applications, and emission monitoring systems provided practical exposure to innovations that can improve productivity while reducing environmental impact.\n\nOne of the highlights of the visit was a tour of the International Rice Genebank, one of the world’s largest repositories of rice genetic resources.\n\nThe facility preserves thousands of rice varieties and wild relatives through advanced seed storage and conservation techniques. These genetic resources play a critical role in developing climate-resilient and high-yielding rice varieties capable of withstanding future environmental challenges.\n\nStrengthening Collaboration for Sustainable Agriculture\n\nThe study tour concluded with a strategic discussion between the delegation and IRRI scientists on potential areas for collaboration.\n\nKey opportunities identified include:\n\nPilot implementation of AWD and Direct Seeded Rice (DSR) technologies in selected areas of Rajshahi Division\n\nCapacity building on methane reduction and GHG monitoring\n\nIntegration of digital advisory tools into agricultural extension services\n\nStrengthening collaboration between DAE, SAF Bangladesh, and IRRI\n\nToward Climate-Resilient Rice Production\n\nThe visit to the International Rice Research Institute provided valuable exposure to cutting-edge technologies and research that can support climate-smart agriculture in Bangladesh.\n\nBy adopting innovations such as water-efficient irrigation, precision farming, and digital advisory systems, Bangladesh can improve rice productivity while reducing environmental impact.\n\nThrough partnerships with global research institutions and development partners, the Sustainable Agriculture Foundation Bangladesh continues to support farmers in adopting sustainable practices that contribute to food security, climate resilience, and long-term agricultural sustainability.	Blog	Bangladesh	https://dashboard.susagfoundation.org/wp-content/uploads/2026/03/WhatsApp-Image-2026-03-11-at-10.10.27-1.jpeg	SAF Communications	f	t	2026-03-11 00:00:00+00	2026-12-24 04:30:44.78782+00
40	beyond-the-field-forging-a-shared-responsibility-model-for-scaling-climate-smart-rice-production-in-bangladesh	Beyond the Field: Forging a Shared Responsibility Model for Scaling Climate-Smart Rice Production in Bangladesh	Roundtable Highlights | 29 January 2026 | Hosted by 2030 WRG & SAF Bangladesh | Media Partner: The Business Standard Bangladesh’s rice system sits at the intersection of food security, groundwater stress, and climate risk. While Alternate Wetting and Drying (AWD) has long been recognized as a proven, water-efficient and low-methane practice, its adoption remains…	Roundtable Highlights | 29 January 2026 | Hosted by 2030 WRG & SAF Bangladesh | Media Partner: The Business Standard\n\nBangladesh’s rice system sits at the intersection of food security, groundwater stress, and climate risk. While Alternate Wetting and Drying (AWD) has long been recognized as a proven, water-efficient and low-methane practice, its adoption remains limited—particularly in the drought-prone Barind region. To move beyond pilots and projects, the roundtable “Beyond the Field: Forging a Shared Responsibility Model for Scaling Climate-Smart Rice Production in Bangladesh” convened policymakers, private sector leaders, development partners, financial institutions, farmer groups, and the media to explore how AWD can be scaled through market-driven, multi-stakeholder collaboration, rather than relying solely on government-led promotion\n\nWhy AWD Matters for Bangladesh’s Rice System\n\nRice remains the backbone of Bangladesh’s rural economy and national food security. Yet in drought-prone north-western districts, irrigation-dependent rice cultivation places increasing pressure on groundwater resources. AWD offers a practical pathway to reduce irrigation demand, lower methane emissions, and sustain yields—making it a critical climate-smart solution for Bangladesh’s boro rice system\n\nDespite its proven benefits, AWD adoption remains low nationwide. Fixed-rate irrigation pricing weakens farmers’ incentives to save water, institutional fragmentation slows coordinated action, and knowledge gaps limit farmer confidence. As a result, AWD coverage remains below 10% of irrigated rice land, even after years of development support\n\nGuest Voices: Rice Production and Groundwater Pressure\n\nModerated by Md Abdur Rouf, Director of Program Development, SAF Bangladesh, the session featured a keynote presentation by Syeda Sitwat Shahed, Agriculture Water Workstream Lead at the World Bank’s 2030 Water Resources Group (2030 WRG).\n\nShe noted that Bangladesh is the world’s third-largest rice producer, with rice forming the backbone of food security and the rural economy. Between 2018 and 2025, the Introducing Water Efficient Technologies (IWET) project supported by The Coca-Cola Foundation (TCCF), coordinated by 2030 WRG and implemented by SAF Bangladesh in the Barind Tract in Rajshahi, Chapai Nawabganj, and Naogaon, demonstrated the potential of AWD to reduce groundwater stress while maintaining productivity\n\nAbu Sayed Md Kamruzzaman, Executive Director of Barind Multipurpose Development Authority (BMDA), emphasized the operational barriers to adoption:\n\n“AWD is essential for sustainable rice cultivation, but adoption is constrained by limited farmer training, uneven land levelling, and resistance from private irrigation pump operators.”\n\nHighlighting the climate mitigation potential of AWD, Roksana Akter, Deputy Secretary at the Ministry of Agriculture, stated: “AWD can cut methane emissions from rice cultivation by up to 48%.”\n“If scaled across 4.8 million hectares, it could generate more than six million carbon credits, valued at approximately $125 million.”\n\nReinforcing the urgency of reform, Md Farhad Zamil, Executive Director of SAF Bangladesh, noted: “Rice remains central to Bangladesh’s food security, yet traditional cultivation practices are depleting water resources and increasing climate risks.”\n\nFrom Government Push to Market Pull\n\nOne of the strongest messages from the roundtable was the need to shift AWD scaling from a project-led, government-push model to a market-pull approach. Participants emphasized aligning incentives across the value chain, so that water savings, lower energy costs, and reduced emissions translate into tangible financial benefits for farmers.\n\nDiscussions explored transitioning from fixed-rate irrigation pricing to volumetric or time-based charging models (e.g., prepaid irrigation cards). Such reforms would directly reward farmers for using less water, making AWD an economically rational choice rather than an externally promoted practice\n\nBuilding a Shared Responsibility Model\n\nThe roundtable highlighted that AWD will not scale through extension services alone. Sustainable adoption requires a shared responsibility model involving:\n\nPublic sector leadership to create enabling policies and regulatory reforms\n\nPrivate sector participation to integrate AWD into irrigation services, input supply, and rice value chains\n\nFinancial institutions to offer green finance products linked to water-saving practices\n\nFarmer organizations and service providers to localize training and demonstration\n\nMedia and civil society to sustain public awareness and accountability\n\nParticipants agreed to pursue a multi-stakeholder working group to coordinate post-event actions and maintain momentum beyond the roundtable.\n\nEvent Snapshot\n\nTitle: Beyond the Field: Forging a Shared Responsibility Model for Scaling Climate-Smart Rice Production in Bangladesh\n\nDate & Time: 29 January 2026 | 1:00 PM – 5:00 PM\n\nHosts: 2030 Water Resources Group (2030 WRG) & SAF Bangladesh\n\nMedia Partner: The Business Standard\n\nParticipants: Government agencies, private sector, development partners, farmer groups, financial institutions, and media\n\nTo read more – \n\nhttps://www.tbsnews.net/supplement/climate-smart-rice-shows-impact-scope-scaling-experts-1362871\n\nhttps://www.tbsnews.net/agriculture/water-saving-high-yield-awd-technology-yet-gain-farmer-acceptance-bangladesh-experts?amp	Blog	Bangladesh	https://dashboard.susagfoundation.org/wp-content/uploads/2026/02/MHN_3460-scaled.jpg	SAF Communications	f	t	2026-02-24 00:00:00+00	2026-12-24 04:30:44.78782+00
41	industry-round-table-discussion-on-kenya-china-avocado-trade-assessment	Industry Round-table Discussion on Kenya–China Avocado Trade Assessment 	SAF-A was honoured on Tuesday, 03 February 2026 to participate in an avocado industry Round-table Discussion hosted by Strathmore Agri-food Innovation Center (SAFIC) in Nairobi. This brought together key public- and private-sector stakeholders to deliberate on trade barriers, competitiveness, investment opportunities, and coordinated strategies to expand Kenya’s avocado exports to China. “This was a practical…	SAF-A was honoured on Tuesday, 03 February 2026 to participate in an avocado industry Round-table Discussion hosted by Strathmore Agri-food Innovation Center (SAFIC) in Nairobi. This brought together key public- and private-sector stakeholders to deliberate on trade barriers, competitiveness, investment opportunities, and coordinated strategies to expand Kenya’s avocado exports to China.\n\n“This was a practical opportunity to align all avocado industry experts on a shared, evidence-based view of the Kenya-China avocado export pathways. This platform helped to identify and prioritise the highest-impact constraints and enablers across trade, investments, partnerships and policy reforms. Comments Stephen Okeyo, who manages the Africa-China Ag value chain opportunities research project at SAF-A.\n\n@Joy Wing Mau Group, a leading fresh produce enterprise with an omni-channel distribution network reaching over 20 million customers, spanning 10,000 supermarkets and 5 major e-commerce platforms, and serving an estimated 5 million avocado consumers across China’s Tier 1 cities were present to connect with exporters, including 3 of our Agri-Entrepreneurs whom are willing to explore this opportunity to export to China.\n\nThis forum secured a concrete way forward and understanding of the Chinese avocado market requirements that prepares exporters to supply quality produce to Chinese and cascade these benefits to smallholder producers.	Blog	Africa	https://dashboard.susagfoundation.org/wp-content/uploads/2026/02/IMG_0691_DxO-scaled.jpg	SAF Communications	f	t	2026-02-05 00:00:00+00	2026-12-24 04:30:44.78782+00
42	farmers-hub-conference-2025-rajshahi	Farmers’ Hub Conference 2025 – Rajshahi	Building Climate-Resilient Market Systems in the Barind Tract On 12 January 2026, more than 120 agricultural stakeholders, including 100 Farmers’ Hub entrepreneurs, gathered at the BRAC Learning Center, Paba, Rajshahi, to explore how market-led innovation and water-efficient technologies can transform the drought-prone Barind Tract into a climate-resilient agricultural growth zone. The Farmers’ Hub Conference 2025…	Building Climate-Resilient Market Systems in the Barind Tract\n\nOn 12 January 2026, more than 120 agricultural stakeholders, including 100 Farmers’ Hub entrepreneurs, gathered at the BRAC Learning Center, Paba, Rajshahi, to explore how market-led innovation and water-efficient technologies can transform the drought-prone Barind Tract into a climate-resilient agricultural growth zone.\n\nThe Farmers’ Hub Conference 2025 – Rajshahi was organized by Sustainable Agriculture Foundation Bangladesh under the Introducing Water Efficient Technology (IWET) and Climate Resilient Agricultural Advancement in Barind (CRAAB) projects. The IWET Project is supported by 2030 Water Resources Group and funded by The Coca-Cola Foundation, while the CRAAB Project is supported through a philanthropic grant from HSBC Bangladesh.\n\nAddressing Climate Stress in Bangladesh’s Rice Heartland\n\nThe Barind Tract – covering large parts of north-western Bangladesh- is one of the country’s most climate-vulnerable regions. Declining groundwater levels, recurrent droughts, and rising irrigation costs continue to threaten agricultural productivity and farmer livelihoods. In this context, scaling water-efficient irrigation and strengthening market systems have become critical for sustaining food security and rural incomes.\n\nThe conference provided a platform for farmers, policymakers, private sector actors, development partners, and financial institutions to engage in practical discussions on how market-driven solutions can accelerate climate adaptation in agriculture.\n\nThe Farmers’ Hub Model: Markets at the Center\n\nA central theme of the conference was the Farmers’ Hub model, a decentralized, entrepreneur-led platform designed to connect smallholder farmers to quality seeds, seedlings, saplings, irrigation services, advisory support, and structured markets. By functioning as localized aggregation and service centers, Farmers’ Hubs are helping reduce farmers’ dependence on middlemen, ensure fair farm-gate prices, and improve access to climate-smart agricultural inputs.\n\nDiscussions highlighted how Farmers’ Hubs are not only strengthening backward and forward market linkages but also enabling the last-mile delivery of water-efficient technologies, including Alternate Wetting and Drying (AWD), particularly vital in drought-prone landscapes like Barind.\n\nPolicy and Private Sector Perspectives\n\nSenior officials from the Department of Agricultural Extension (DAE) and the Department of Agricultural Marketing (DAM) emphasized the urgency of scaling water-efficient irrigation technologies to address groundwater depletion in northern Bangladesh. They stressed the need for stronger coordination between extension services, market incentives, and private sector engagement to move climate-smart practices beyond pilot stages.\n\nPrivate sector representatives from A R Malik Seeds, Ispahani Agro Limited, PRAN Agro Limited, Tiger Agro Limited, Lalteer, and BRAC Seeds explored opportunities to collaborate with Farmers’ Hubs through input supply partnerships, aggregation models, quality assurance mechanisms, and structured market arrangements. These discussions underscored the importance of aligning commercial incentives with farmer-centric and climate-resilient outcomes. \n\nA Shared Commitment for Climate-Resilient Growth\n\nThe conference concluded with a shared commitment to:\n\nStrengthen and expand Farmers’ Hub networks\n\nPromote adoption of water-efficient irrigation technologies\n\nDeepen public–private partnerships that place farmers and agri-entrepreneurs at the center of climate-resilient development\n\nBy bringing together diverse stakeholders under one platform, the Farmers’ Hub Conference 2025 – Rajshahi reinforced a collective vision for the Barind Tract: a market-driven, climate-resilient agricultural future led by local entrepreneurs and empowered farmers.\n\nTo read more – https://thebangladeshtoday.com/?p=31958	Blog	Bangladesh	https://dashboard.susagfoundation.org/wp-content/uploads/2026/01/20260112_144206-scaled.jpg	SAF Communications	f	t	2026-01-14 00:00:00+00	2026-12-24 04:30:44.78782+00
43	how-banking-csr-is-transforming-agriculture-in-barind-atn-bangla-features-hsbc-saf-collaboration	How Banking CSR Is Transforming Agriculture in Barind — ATN Bangla Features HSBC–SAF Collaboration	Topic : Banking CSR: Sustainable Agriculture in Barind 📍Dhaka, Bangladesh. The discussion featured Syeda Afzalun Nessa, Head of Sustainability at HSBC Bangladesh, and Abdur Rouf, Director, Program Development at Sustainable Agriculture Foundation (SAF), highlighting their collaborative efforts to mobilize financial and agricultural resources for smallholder farmers. Through strategic CSR partnerships, banks are now playing a…	Topic : Banking CSR: Sustainable Agriculture in Barind\n\n📍Dhaka, Bangladesh.\n\nThe discussion featured Syeda Afzalun Nessa, Head of Sustainability at HSBC Bangladesh, and Abdur Rouf, Director, Program Development at Sustainable Agriculture Foundation (SAF), highlighting their collaborative efforts to mobilize financial and agricultural resources for smallholder farmers. Through strategic CSR partnerships, banks are now playing a transformative role in supporting climate-smart agricultural practices, improved livelihoods, and resilient rural economies.\n\nKey Discussion Highlights : \n\nCSR as a driver of impact: Beyond traditional philanthropy, CSR investments can address systemic challenges in agriculture, from access to finance to climate adaptation.\n\nBarind’s unique challenges: With its recurring drought conditions, Barind demands tailored climate-smart solutions that go beyond subsidized inputs to systemic support.\n\nPartnership in action: The conversation underscored how financial institutions and development organizations can co-create sustainable models that uplift farmers while advancing environmental resilience.\n\nThis segment is a testament to how cross-sector collaboration, which combines banking expertise, sustainability vision, and field-level implementation, can unlock new pathways for inclusive and climate-resilient agriculture in Bangladesh.\n\n🎥 Watch the full interview on YouTube here: https://www.youtube.com/watch?v=ejkL9JJ3mMI	Blog	Bangladesh	https://dashboard.susagfoundation.org/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-11-at-16.43.11.jpeg	SAF Communications	f	t	2025-12-31 00:00:00+00	2026-12-24 04:30:44.78782+00
\.


--
-- Data for Name: subscribers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.subscribers (id, email, source, created_at) FROM stdin;
\.


--
-- Data for Name: user_prefs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.user_prefs (user_id, theme, language, timezone, date_format, landing_page, widgets, notification_prefs, updated_at) FROM stdin;
\.


--
-- Data for Name: visit_events; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.visit_events (id, path, visitor_id, referrer_host, device, country, created_at) FROM stdin;
1	/	rp8a1xwj87emy15cudw	\N	desktop	\N	2026-12-24 05:54:33.591903+00
2	/	rp8a1xwj87emy15cudw	\N	desktop	\N	2026-12-24 05:54:36.842836+00
3	/blogs-and-articles	rp8a1xwj87emy15cudw	\N	desktop	\N	2026-12-24 05:54:38.827071+00
4	/faq	rp8a1xwj87emy15cudw	\N	desktop	\N	2026-12-24 05:54:39.727823+00
\.


--
-- Data for Name: workflow_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.workflow_items (id, entity_type, entity_id, title, status, submitted_by, submitted_by_name, reviewer_id, decision_by, decision_by_name, comment, scheduled_at, published_at, history, created_at) FROM stdin;
\.


--
-- Name: admin_sessions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.admin_sessions_id_seq', 10, true);


--
-- Name: admin_users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.admin_users_id_seq', 4, true);


--
-- Name: audit_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.audit_logs_id_seq', 42, true);


--
-- Name: backups_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.backups_id_seq', 3, true);


--
-- Name: content_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.content_items_id_seq', 3, true);


--
-- Name: departments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.departments_id_seq', 6, true);


--
-- Name: donations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.donations_id_seq', 3, true);


--
-- Name: import_jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.import_jobs_id_seq', 1, true);


--
-- Name: integrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.integrations_id_seq', 6, true);


--
-- Name: login_attempts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.login_attempts_id_seq', 15, true);


--
-- Name: messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.messages_id_seq', 3, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notifications_id_seq', 6, true);


--
-- Name: page_views_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.page_views_id_seq', 1, true);


--
-- Name: revisions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.revisions_id_seq', 1, false);


--
-- Name: roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.roles_id_seq', 15, true);


--
-- Name: stories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.stories_id_seq', 43, true);


--
-- Name: subscribers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.subscribers_id_seq', 5, true);


--
-- Name: visit_events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.visit_events_id_seq', 4, true);


--
-- Name: workflow_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.workflow_items_id_seq', 2, true);


--
-- Name: admin_sessions admin_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_sessions
    ADD CONSTRAINT admin_sessions_pkey PRIMARY KEY (id);


--
-- Name: admin_sessions admin_sessions_token_hash_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_sessions
    ADD CONSTRAINT admin_sessions_token_hash_unique UNIQUE (token_hash);


--
-- Name: admin_users admin_users_email_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_email_unique UNIQUE (email);


--
-- Name: admin_users admin_users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_pkey PRIMARY KEY (id);


--
-- Name: admin_users admin_users_username_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_username_unique UNIQUE (username);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: backups backups_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.backups
    ADD CONSTRAINT backups_pkey PRIMARY KEY (id);


--
-- Name: content_items content_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.content_items
    ADD CONSTRAINT content_items_pkey PRIMARY KEY (id);


--
-- Name: departments departments_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_name_unique UNIQUE (name);


--
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- Name: donations donations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.donations
    ADD CONSTRAINT donations_pkey PRIMARY KEY (id);


--
-- Name: import_jobs import_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.import_jobs
    ADD CONSTRAINT import_jobs_pkey PRIMARY KEY (id);


--
-- Name: integrations integrations_key_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.integrations
    ADD CONSTRAINT integrations_key_unique UNIQUE (key);


--
-- Name: integrations integrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.integrations
    ADD CONSTRAINT integrations_pkey PRIMARY KEY (id);


--
-- Name: login_attempts login_attempts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.login_attempts
    ADD CONSTRAINT login_attempts_pkey PRIMARY KEY (id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: page_views page_views_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.page_views
    ADD CONSTRAINT page_views_pkey PRIMARY KEY (id);


--
-- Name: revisions revisions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.revisions
    ADD CONSTRAINT revisions_pkey PRIMARY KEY (id);


--
-- Name: roles roles_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_name_unique UNIQUE (name);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: roles roles_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_slug_unique UNIQUE (slug);


--
-- Name: settings settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.settings
    ADD CONSTRAINT settings_pkey PRIMARY KEY (key);


--
-- Name: stories stories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stories
    ADD CONSTRAINT stories_pkey PRIMARY KEY (id);


--
-- Name: stories stories_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stories
    ADD CONSTRAINT stories_slug_unique UNIQUE (slug);


--
-- Name: subscribers subscribers_email_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscribers
    ADD CONSTRAINT subscribers_email_unique UNIQUE (email);


--
-- Name: subscribers subscribers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscribers
    ADD CONSTRAINT subscribers_pkey PRIMARY KEY (id);


--
-- Name: user_prefs user_prefs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_prefs
    ADD CONSTRAINT user_prefs_pkey PRIMARY KEY (user_id);


--
-- Name: visit_events visit_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_events
    ADD CONSTRAINT visit_events_pkey PRIMARY KEY (id);


--
-- Name: workflow_items workflow_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.workflow_items
    ADD CONSTRAINT workflow_items_pkey PRIMARY KEY (id);


--
-- PostgreSQL database dump complete
--

\unrestrict 64WiNyXLjSY1n5dIKj79n09lGgNrmru0gmo0nc8al2qjbzBA5KQAXTk2u7GEdAR

