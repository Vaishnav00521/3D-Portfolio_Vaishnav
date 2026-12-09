# Portfolio API (Spring Boot 3, Java 21)

| Endpoint | Purpose |
|---|---|
| `POST /api/contact` | Validates and stores a message, optionally emails it to you |
| `GET /api/stats` | Returns `{ "visits": n }` |
| `POST /api/stats/visit` | Increments and returns the visit counter |
| `GET /actuator/health` | Health check for the container platform |

## Run locally
```
mvn spring-boot:run        # uses in-memory H2
```

## Environment variables
| Variable | Meaning |
|---|---|
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | PostgreSQL (e.g. Supabase). Omit for in-memory H2 |
| `ALLOWED_ORIGINS` | Your site's origin, for CORS (comma separated) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASSWORD`, `NOTIFY_TO` | Optional email notification |

## Connect the frontend
Set `API_URL` (server-side, used by the contact route) and `NEXT_PUBLIC_API_URL` (browser, used by the visit counter) to the deployed API URL.

## Deploy to Azure Container Apps
1. Create a resource group, an Azure Container Registry and a Container App (external ingress, port 8080).
2. Add the secrets and variables named in `.github/workflows/deploy-backend.yml`.
3. Run the **Deploy backend** workflow.
