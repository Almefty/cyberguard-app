# CyberGuard

CyberGuard combines a React/Vite frontend with a Go Gin API and a MySQL-compatible database. The API requires a VirusTotal key for live URL scans. Use only demo credentials and sample data in local testing; do not deploy the sample admin account publicly.

## Requirements

- Go (see the version in `backend/go.mod`), Node.js/npm (see `frontend/package.json`)
- MySQL 8 or MariaDB 10.11; a `mysql` client
- A local database account with permission to create and alter tables and create indexes

## Database setup

Create a database and local-only user with an administrative connection. Replace the example password; keep the database name consistent with `DB_NAME` in `backend/.env`:

```sql
CREATE DATABASE IF NOT EXISTS cyberguard CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'cyberguard'@'localhost' IDENTIFIED BY 'local-demo-password';
GRANT ALL PRIVILEGES ON cyberguard.* TO 'cyberguard'@'localhost';
```

From the repository root:

```sh
cp backend/.env.example backend/.env
# Edit DB_USER=cyberguard and DB_PASSWORD=local-demo-password in backend/.env.
mysql -h 127.0.0.1 -u cyberguard -p cyberguard < backend/migrations/001_initial_database.sql
mysql -h 127.0.0.1 -u cyberguard -p cyberguard < backend/migrations/002_scan_cache.sql
mysql -h 127.0.0.1 -u cyberguard -p cyberguard < backend/migrations/003_session_token_collation.sql
# Optional, LOCAL DEMO ONLY:
mysql -h 127.0.0.1 -u cyberguard -p cyberguard < backend/internal/database/seeder/001_seeder.sql
```

Use a separate database per environment. The seed creates demo `admin` / `Admin1234*` and six categories; **never run it in production**, and remove or change the demo account before exposing any service. Rerunning it does not reset existing passwords or categories. The first migration is non-destructive and creates missing tables only; it does not reconcile an arbitrary preexisting schema. The second is additive and rerunnable for the original scans table. Back up and inspect existing databases before upgrades: neither script is a general schema migration framework. Legacy scans have NULL public IDs and expirations and should not be served as fresh cached results.

## Running locally

```sh
cd backend
# Edit .env first, then:
go run ./cmd/api
```

In another terminal:

```sh
cd frontend
npm ci
npm run dev
```

Frontend uses the real API by default. Vite proxies `/api` to the backend; see `frontend/vite.config.js`. Add `VIRUSTOTAL_API_KEY` to the backend `.env` for real scans; never put it in frontend variables. Set `COOKIE_SECURE=true` when serving over HTTPS. Without an API key, live scans will not work. Do not mistake existing demo/mock data for real results.

## Cleanup and tests

Build the cleanup command with `cd backend && go build -o bin/cleanup ./cmd/cleanup`. Schedule it to run at least every minute with cron or the deployment scheduler, using the backend directory as working directory so `.env` loads. For example, replace both absolute paths in this crontab entry:

`* * * * * cd /absolute/path/to/cyberguard-app/backend && /absolute/path/to/cyberguard-app/backend/bin/cleanup >> /absolute/path/to/cleanup.log 2>&1`

The process deletes expired scans and sessions. A stopped or failing scheduler delays physical deletion; monitor it and rerun after recovery. Never expose logs. For a manual run use `go run ./cmd/cleanup` from `backend/`.

Run `go test ./...` from `backend/` and `npm test && npm run build` from `frontend/`. Integration tests require separate disposable MySQL databases and test DSN variables as documented in the test source; never point them at real data. Configure student identity in `frontend/src/config.js`.

## Integration notes

Completed scans use a cryptographically random public ID and expire after 24 hours in MySQL. Sessions use an opaque token in an HttpOnly cookie, backed by the `sessions` table. The current rate limiter is process-local and conservative; it is not a distributed quota manager. For a public HTTPS deployment set `COOKIE_SECURE=true`, configure a trusted reverse proxy explicitly if needed, secure the database and remove demo accounts. Never place credentials or provider API keys in source control.
