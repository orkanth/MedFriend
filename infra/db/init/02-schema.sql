-- MedFriend core schema. Embedding size 384 matches the default AI-service embedder
-- (all-MiniLM-L6-v2). If you switch to bge-m3 (1024) change it here AND in EMBEDDING_DIM.

CREATE TYPE user_role       AS ENUM ('PATIENT', 'DOCTOR', 'ADMIN');
CREATE TYPE user_status     AS ENUM ('ACTIVE', 'SUSPENDED');
CREATE TYPE link_status     AS ENUM ('PENDING', 'ACTIVE', 'REVOKED');
CREATE TYPE doc_type        AS ENUM ('LAB_REPORT', 'PRESCRIPTION', 'DISCHARGE_SUMMARY', 'IMAGING', 'OTHER');
CREATE TYPE doc_status      AS ENUM ('UPLOADED', 'PROCESSING', 'READY', 'FAILED');
CREATE TYPE alert_severity  AS ENUM ('INFO', 'WATCH', 'URGENT');

CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         citext UNIQUE NOT NULL,
  phone         text,
  password_hash text NOT NULL,
  role          user_role   NOT NULL,
  full_name     text NOT NULL,
  status        user_status NOT NULL DEFAULT 'ACTIVE',
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE patients (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dob         date,
  sex         text,
  blood_group text,
  allergies   text[] NOT NULL DEFAULT '{}',
  conditions  text[] NOT NULL DEFAULT '{}'
);

CREATE TABLE hospitals (
  id      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name    text NOT NULL,
  address text
);

CREATE TABLE doctors (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  speciality      text,
  registration_no text,
  verified_at     timestamptz            -- NULL = unverified, cannot see any patient
);

CREATE TABLE doctor_hospital (
  doctor_id   uuid REFERENCES doctors(id)   ON DELETE CASCADE,
  hospital_id uuid REFERENCES hospitals(id) ON DELETE CASCADE,
  PRIMARY KEY (doctor_id, hospital_id)
);

-- Consent: a doctor can only see a patient while an ACTIVE link exists.
CREATE TABLE patient_doctor_links (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id  uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id   uuid NOT NULL REFERENCES doctors(id)  ON DELETE CASCADE,
  hospital_id uuid REFERENCES hospitals(id),
  status      link_status NOT NULL DEFAULT 'PENDING',
  granted_at  timestamptz,
  revoked_at  timestamptz,
  UNIQUE (patient_id, doctor_id)
);

CREATE TABLE documents (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id     uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  type           doc_type   NOT NULL DEFAULT 'OTHER',
  title          text,
  file_key       text NOT NULL,           -- object-store key (S3 / MinIO)
  mime           text,
  report_date    date,
  doctor_id      uuid REFERENCES doctors(id),     -- optional
  hospital_id    uuid REFERENCES hospitals(id),   -- optional
  status         doc_status NOT NULL DEFAULT 'UPLOADED',
  ocr_confidence real,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX documents_patient_idx ON documents (patient_id, report_date DESC);

-- Vector store for chat / RAG
CREATE TABLE document_chunks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  patient_id  uuid NOT NULL REFERENCES patients(id)  ON DELETE CASCADE,
  page        int,
  chunk_index int  NOT NULL,
  content     text NOT NULL,
  embedding   vector(384) NOT NULL
);
CREATE INDEX chunks_patient_idx    ON document_chunks (patient_id);
CREATE INDEX chunks_embedding_hnsw ON document_chunks USING hnsw (embedding vector_cosine_ops);

-- Structured lab values: graphs, trends and alerts come from here (NOT from the vector store)
CREATE TABLE observations (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id        uuid NOT NULL REFERENCES patients(id)  ON DELETE CASCADE,
  document_id       uuid REFERENCES documents(id) ON DELETE SET NULL,
  loinc_code        text,
  name              text NOT NULL,
  value_num         numeric NOT NULL,
  unit              text,
  ref_low           numeric,
  ref_high          numeric,
  flag              text,                 -- LOW | NORMAL | HIGH
  observed_at       date NOT NULL,
  confirmed_by_user boolean NOT NULL DEFAULT false,
  confidence        real                  -- extraction confidence 0..1
);
CREATE INDEX observations_trend_idx ON observations (patient_id, name, observed_at);

CREATE TABLE medications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id  uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  document_id uuid REFERENCES documents(id) ON DELETE SET NULL,
  drug        text NOT NULL,
  dose        text,
  frequency   text,
  start_date  date,
  end_date    date
);

CREATE TABLE alerts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id  uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  document_id uuid REFERENCES documents(id) ON DELETE SET NULL,
  severity    alert_severity NOT NULL,
  type        text NOT NULL,              -- RANGE | TREND | GAP
  message     text NOT NULL,
  seen_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE chat_sessions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  patient_id    uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  mode          text NOT NULL DEFAULT 'PATIENT',
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE chat_messages (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role       text NOT NULL,               -- user | assistant
  content    text NOT NULL,
  citations  jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Shared dashboards: immutable snapshot of graph data only (no doctor / hospital info)
CREATE TABLE share_links (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  token_hash text UNIQUE NOT NULL,        -- store only the hash of the random token
  snapshot   jsonb NOT NULL,
  tests      text[] NOT NULL DEFAULT '{}',
  show_name  boolean NOT NULL DEFAULT false,
  pin_hash   text,                         -- optional 4-digit PIN (bcrypt)
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  view_count int NOT NULL DEFAULT 0
);

CREATE TABLE audit_log (
  id            bigserial PRIMARY KEY,
  actor_user_id uuid REFERENCES users(id),
  action        text NOT NULL,
  patient_id    uuid,
  resource      text,
  ip            inet,
  at            timestamptz NOT NULL DEFAULT now()
);
