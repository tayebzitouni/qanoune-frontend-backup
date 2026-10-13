# Qanoune staging deployment

## 1. Purpose

This procedure deploys verified Qanoune changes to <https://staging.qanoune.com> while keeping production read-only and unchanged.

## 2. Branch

Deploy only the verified feature branch:

```powershell
git branch --show-current
```

Expected output: `feature/lovable-qanoun-ui`.

## 3. Local repository

Frontend repository:

```text
C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\Qanoun\frontend
```

## 4. Staging architecture

| Component                     | Current staging value                  |
| ----------------------------- | -------------------------------------- |
| Public URL                    | `https://staging.qanoune.com`          |
| VPS                           | `root@72.62.187.140`                   |
| Frontend container            | `qanoune-staging-frontend`             |
| Frontend host port            | `127.0.0.1:3100`                       |
| Backend container             | `qanoune-staging-backend`              |
| Backend host port             | `127.0.0.1:5100`                       |
| PostgreSQL container          | `qanoune-staging-postgres`             |
| Database                      | `qanoune_staging`                      |
| Docker network                | `qanoune-staging_staging`              |
| Staging application directory | `/opt/qanoune-staging`                 |
| Deployment kit                | `/root/staging-kit`                    |
| Installer                     | `/root/staging-kit/install-staging.sh` |

The compose project is `qanoune-staging`. Staging e-mail and payment credentials are disabled placeholders. Never replace them with real credentials for a UI review deployment.

## 5. Production safety

Never modify `/opt/qanoune`, production source, production containers, production nginx, production databases, production DNS, production credentials, or production data. Never run production migrations, restart production containers, run `docker compose down` against production, or copy private production rows into staging. Production checks in this procedure are read-only.

## 6. Local pre-deploy checks

First understand the working tree:

```powershell
git branch --show-current
git status --short
```

The commands supported by the current `package.json` are:

```powershell
corepack yarn install
corepack yarn tsc --noEmit
corepack yarn test:unit
corepack yarn lint
corepack yarn build
```

The staging installer normalizes Windows CRLF line endings in its staging copy before building. Do not weaken that protection. A local lint failure must still be reviewed and reported; do not hide it by skipping verification.

## 7. Archive creation

The existing frontend archives use a flat repository-root layout and a filename containing the seven-character commit SHA, for example `frontend-7cb9a20.tar.gz`. The archive metadata identifies the full Git commit, confirming that `git archive` is the established format.

After committing and pushing the verified branch:

```powershell
$deploySha = git rev-parse --short=7 HEAD
$frontendArchive = "C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\frontend-$deploySha.tar.gz"
git archive --format=tar.gz --output=$frontendArchive HEAD
git archive --format=tar HEAD | git get-tar-commit-id
```

`git archive` includes only committed files, so `.git`, `.next`, `node_modules`, untracked QA profiles, `.env.local`, and other local secrets are excluded. Confirm the contents before upload:

```powershell
tar -tzf $frontendArchive | Select-Object -First 30
```

## 8. Upload procedure

Upload the archive to `/root` without supplying credentials on the command line:

```powershell
scp $frontendArchive root@72.62.187.140:/root/
```

The backend archive already used by the verified installer is `/root/backend-3a37e10.tar.gz`. A frontend-only deployment must not replace it.

## 9. VPS source refresh

Inspect the live installer before each deployment, then refresh staging source with the new frontend archive explicitly selected:

```bash
ssh root@72.62.187.140
cd /root/staging-kit
sed -n '1,260p' install-staging.sh
FE_ARCHIVE=/root/frontend-<sha>.tar.gz \
BE_ARCHIVE=/root/backend-3a37e10.tar.gz \
bash install-staging.sh source
```

The source phase extracts into `/opt/qanoune-staging/src/frontend` and `/opt/qanoune-staging/src/backend`, copies the staging compose file, retains the existing staging-only secret file, and writes the staging frontend environment override.

## 10. Installer phases

- `preflight`: first-install collision, archive, disk and DNS checks. Existing staging containers make some checks intentionally fail, so it is not the normal redeploy command.
- `source`: refreshes the source archives and staging environment files.
- `db`: creates and initializes the staging database. **Never run this for a normal UI deployment.**
- `app`: normalizes line endings, applies staging-only Dockerfile/environment protections, builds and recreates the staging backend/frontend, and scans the frontend bundle for a production API base.
- `nginx`: first-install nginx configuration only. Do not run for a normal UI deployment.
- `tls`: first-install certificate setup only. Do not run for a normal UI deployment.
- `verify`: read-only production/staging health and isolation checks.
- `rollback`: removes the staging stack. Do not run during a normal deployment.

For a normal frontend deployment use only `source`, detached `app`, and `verify`.

## 11. Detached build procedure

Before starting, perform the duplicate-process check in the next section. Then launch exactly one detached build:

```bash
cd /root/staging-kit
deploy_log=/root/staging-deploy-<sha>.log
deploy_pid=/root/staging-deploy-<sha>.pid
nohup env FE_ARCHIVE=/root/frontend-<sha>.tar.gz \
  BE_ARCHIVE=/root/backend-3a37e10.tar.gz \
  bash install-staging.sh app \
  </dev/null >"$deploy_log" 2>&1 &
echo $! >"$deploy_pid"
cat "$deploy_pid"
```

Monitor without starting another build:

```bash
pid=$(cat /root/staging-deploy-<sha>.pid)
ps -p "$pid" -o pid,ppid,etime,stat,cmd
tail -n 100 -f /root/staging-deploy-<sha>.log
```

When the PID exits, inspect the end of the log and the compose state. Success requires the installer to reach its production-API bundle checks without an `ABORT` or build error; container and HTTP verification are still mandatory.

## 12. Duplicate process prevention

Run before launching `app`:

```bash
ps -eo pid,ppid,etime,cmd | grep -E '[i]nstall-staging\.sh app|[d]ocker (compose|build)|[b]uildx'
```

If a prior PID file exists, inspect it and its log. If SSH drops, reconnect and inspect the same PID/log. Never blindly restart the build.

## 13. Container verification

```bash
docker ps -a --filter name=qanoune-staging \
  --format '{{.Names}}\t{{.Status}}\t{{.Ports}}'
docker inspect -f '{{.Name}}: {{range $k,$v := .NetworkSettings.Networks}}{{$k}} {{end}}' \
  qanoune-staging-postgres qanoune-staging-backend qanoune-staging-frontend
```

All three staging containers must be running; the frontend must become healthy.

## 14. Port verification

```bash
curl -sS -o /dev/null -w 'frontend 3100 -> %{http_code}\n' --max-time 20 http://127.0.0.1:3100/
curl -sS -o /dev/null -w 'backend 5100 -> %{http_code}\n' --max-time 20 http://127.0.0.1:5100/health
```

## 15. Public verification

```bash
curl -sS -o /dev/null -w 'staging -> %{http_code}\n' --max-time 20 https://staging.qanoune.com/
curl -sS -o /dev/null -w 'staging health -> %{http_code}\n' --max-time 20 https://staging.qanoune.com/health
```

Open all changed routes at desktop, tablet, and mobile widths. Confirm the requested UI, interactions, assets, console, and absence of horizontal overflow.

## 16. Frontend bundle safety

The current installer performs this check and stops the staging frontend if it fails:

```bash
docker exec qanoune-staging-frontend sh -c \
  "grep -rlE 'api\.qanoune\.com/(public|api)' /app/.next 2>/dev/null | head -3"
```

Expected output is empty. Confirm the staging API base is present:

```bash
docker exec qanoune-staging-frontend sh -c \
  "grep -rlE 'staging\.qanoune\.com/public/api/v1' /app/.next 2>/dev/null | head -2"
```

## 17. Database safety

Read names only from the backend environment, and inspect counts without altering data:

```bash
docker exec qanoune-staging-backend sh -c \
  'echo DB_HOST=$DB_HOST DB_NAME=$DB_NAME DB_USERNAME=$DB_USERNAME FRONT_HOST=$FRONT_HOST'
docker exec qanoune-staging-postgres psql -U qanoune_staging -d qanoune_staging -Atc \
  "select 'tables', count(*) from information_schema.tables where table_schema='public' union all select 'migrations', count(*) from migrations"
docker exec qanoune-staging-backend sh -c \
  'getent hosts qanoune-postgres || echo "production database host not resolvable (expected)"'
```

Expected database name and user are `qanoune_staging`. Do not run migrations or the installer `db` phase for a UI deployment.

## 18. Production health verification

Read-only checks only:

```bash
curl -sS -o /dev/null -w 'production web -> %{http_code}\n' --max-time 20 https://qanoune.com/
curl -sS -o /dev/null -w 'production API -> %{http_code}\n' --max-time 20 https://api.qanoune.com/health
docker ps --format '{{.Names}}\t{{.Status}}' | grep -E '^qanoune-(frontend|backend|postgres|dashboard)\b'
```

Do not restart, recreate, or edit any production resource.

## 19. Rollback and failure behavior

- Archive creation or upload failure: stop; do not run `source` or `app`.
- SSH disconnect: reconnect, inspect the saved PID and log, and keep monitoring the existing process.
- Docker build failure: stop, preserve the log, diagnose the staging build, and do not touch production.
- Frontend failure: inspect the staging frontend logs and compose status; do not run database, nginx, or TLS phases.
- Backend failure after a frontend-only refresh: inspect staging backend logs and the preserved staging database; do not reset the database.
- Port/public HTTP failure: inspect staging containers and nginx read-only, then stop before any unrelated phase.
- Visual verification failure: leave production unchanged, correct the feature branch, rerun local checks, and deploy a new commit/archive.

The installer `rollback` phase removes the entire staging stack and volume and is not the normal response to a UI failure. Use it only when explicitly authorized.

## 20. Final checklist

- [ ] Correct branch
- [ ] Working tree understood
- [ ] Tests passed
- [ ] Typecheck passed
- [ ] Lint result reviewed
- [ ] Build passed
- [ ] Commit created
- [ ] Feature branch pushed
- [ ] Commit-addressed archive created and inspected
- [ ] Archive uploaded
- [ ] No duplicate deployment process
- [ ] Only `source`, detached `app`, and `verify` run
- [ ] Staging build completed successfully
- [ ] Frontend healthy
- [ ] Backend healthy
- [ ] PostgreSQL healthy/running
- [ ] Port 3100 responds
- [ ] Port 5100 responds
- [ ] `https://staging.qanoune.com` returns 200
- [ ] Changed pages verified visually and interactively
- [ ] No production API base in staging bundle
- [ ] Staging backend still uses `qanoune_staging`
- [ ] Staging network cannot resolve the production database host
- [ ] Production website healthy
- [ ] Production API healthy
- [ ] Production containers untouched

Update this document in the same commit whenever the verified deployment process changes.
