# MedFriend - Nx monorepo

Patient health-records app. This repo contains:

| Part | Folder | State |
|---|---|---|
| Angular web app (login + patient, doctor, admin screens) | `apps/web` | **Built**, runs on dummy data |
| Node.js / NestJS backend | `apps/api` | **Folder structure only** (empty folders, no code) |
| Python AI service | `apps/ai-service` | **Folder structure only** (empty folders, no code) |
| Postgres 16 + pgvector | `infra/db` + `docker-compose.yml` | Docker build + init SQL |

![Architecture](docs/architecture.png)

More: [upload / AI pipeline diagram](docs/upload-ai-pipeline.png). SVG versions are next to the PNGs in `docs/`.

## Run it

```bash
npm install
npx nx serve web            # http://localhost:4200
```

Demo accounts (dummy data, password `Demo@1234`):

| Role | Email |
|---|---|
| Patient | demo.patient@medfriend.app |
| Doctor | demo.doctor@medfriend.app |
| Admin | admin@medfriend.app |

Database (needs Docker):

```bash
cp .env.example .env        # set POSTGRES_PASSWORD
docker compose up -d db     # Postgres 16 with the pgvector extension
```

Other commands: `npx nx build web`, `npm run db:down`.

## Angular structure (`apps/web/src/app`)

Every component has its own `.ts`, `.html` and `.css` file (no inline templates or styles).

```
app/
  core/                      singletons used app-wide
    auth/                    AuthService (mock), guards
    layout/                  shell, sidebar, topbar
    mock/                    dummy data (users, health, people)
    services/                health-data, upload, chat, share, care, doctor, admin, profile
  features/                  one folder per screen, lazy loaded
    auth/                    login, register
    patient/                 dashboard, records, record-detail, upload, alerts,
                             assistant, share, care-team  (+ patient.routes.ts)
    doctor/                  patients, patient-detail      (+ doctor.routes.ts)
    admin/                   doctors                       (+ admin.routes.ts)
    profile/
    shared-view/             public /shared/:token page
  shared/                    reusable, no business logic
    components/              icon, badge, stat-card, page-header, empty-state,
                             line-chart, auth-layout, chat-panel
    models/  pipes/  utils/
```

## Moving from dummy data to the real API

Components only talk to the services in `core/services` and `core/auth`. Replace the signal/mock
internals of those services with `HttpClient` calls; the components do not change.
Rules the real API must enforce: a doctor can see a patient only if the doctor is verified **and** the
patient's consent link is ACTIVE; a share link is a graph-only snapshot (no doctor, hospital or file
details); the browser never calls the AI service directly.

## Backend and AI service folders

`apps/api` (NestJS layout: `src/modules/*/{dto,entities,services,controllers}`, `common`, `config`,
`database`, `queue`, `storage`, `integrations/ai-service`) and `apps/ai-service` (FastAPI layout:
`app/{api,core,db,schemas,ocr,extraction,embeddings,retrieval,llm,rules,prompts}`, `tests`) contain only
`.gitkeep` files, as requested.

## Notes

- The login screen has a "Demo accounts" box; remove it when the real API is connected.
- The database schema was checked on Postgres 16 with the `vector` column stubbed as `real[]`.
  The real pgvector build (`docker compose up -d db`) has not been run in the sandbox this was made in.
