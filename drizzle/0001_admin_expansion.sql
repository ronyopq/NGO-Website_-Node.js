-- Media library, navigation menus and a WordPress-style trash for posts.
-- Safe to run repeatedly.

ALTER TABLE stories ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE stories ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

CREATE TABLE IF NOT EXISTS media (
  id serial PRIMARY KEY,
  url text NOT NULL,
  storage_key text,
  provider varchar(20) NOT NULL DEFAULT 'supabase',
  filename varchar(240) NOT NULL,
  mime_type varchar(120) NOT NULL DEFAULT 'application/octet-stream',
  size integer NOT NULL DEFAULT 0,
  width integer,
  height integer,
  alt varchar(240),
  title varchar(240),
  caption text,
  folder varchar(80) NOT NULL DEFAULT 'uploads',
  uploaded_by_id integer,
  uploaded_by_name varchar(120),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media_blobs (
  media_id integer PRIMARY KEY,
  data text NOT NULL
);

CREATE TABLE IF NOT EXISTS menu_items (
  id serial PRIMARY KEY,
  location varchar(40) NOT NULL DEFAULT 'primary',
  label varchar(160) NOT NULL,
  href text NOT NULL DEFAULT '#',
  parent_id integer,
  sort_order integer NOT NULL DEFAULT 0,
  target varchar(20) NOT NULL DEFAULT '_self',
  enabled boolean NOT NULL DEFAULT true,
  highlight boolean NOT NULL DEFAULT false,
  description varchar(240),
  image text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS menu_items_location_idx ON menu_items (location, sort_order);
CREATE INDEX IF NOT EXISTS media_created_at_idx ON media (created_at DESC);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS image text;
