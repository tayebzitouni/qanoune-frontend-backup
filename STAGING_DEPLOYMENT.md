# Qanoune staging deployment

## Purpose and scope

This runbook deploys verified Qanoune changes to `https://staging.qanoune.com` without modifying production. Production is read-only during this workflow.

The deployment branch is `feature/lovable-qanoun-ui`:

```powershell
git -C C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\Qanoun\frontend branch --show-current
git -C C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\Qanoun\frontend status --short --branch
```

Local repositories:

- Frontend: `C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\Qanoun\frontend`
- Backend: `C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\Qanoun\backend`
- Dashboard: `C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\Qanoun\dashboard`
- Staging kit: `C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\staging-kit`

## Architecture

| Component           | Staging value                                                      |
| ------------------- | ------------------------------------------------------------------ |
| Public URL          | `https://staging.qanoune.com`                                      |
| VPS                 | `72.62.187.140`                                                    |
| Install directory   | `/opt/qanoune-staging`                                             |
| Installer directory | `/root/staging-kit`                                                |
| Compose project     | `qanoune-staging`                                                  |
| Frontend            | `qanoune-staging-frontend`, `127.0.0.1:3100`                       |
| Backend             | `qanoune-staging-backend`, `127.0.0.1:5100`                        |
| Admin dashboard     | `qanoune-staging-dashboard`, `127.0.0.1:4100`, `/admin-dashboard/` |
| PostgreSQL          | `qanoune-staging-postgres`, database `qanoune_staging`             |
| Network             | `qanoune-staging_staging`                                          |

The source phase refreshes `/opt/qanoune-staging/src`, retains the existing isolated database volume, writes staging-only frontend settings, and copies the current staging Compose file. The app phase normalizes Windows line endings in the staging copy, applies the existing Docker build safeguards, then rebuilds the backend and frontend.

## Production safety

Never modify `/opt/qanoune`, production containers, production nginx, production DNS, production databases, production credentials, or production data. Never run production migrations, restart production services, or copy private production rows into staging. Do not merge this branch to `main` as part of a staging deployment.

Normal deployments must not run `bash install-staging.sh db`, `nginx`, `tls`, or `rollback`. The existing staging database is reused. Secrets remain in `/opt/qanoune-staging/.env` and must never be printed, copied into an archive, or committed.

## Local verification

The frontend has no dedicated `typecheck` script. Use the package's real scripts plus TypeScript directly:

```powershell
cd C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\Qanoun\frontend
corepack yarn install
corepack yarn tsc --noEmit
corepack yarn lint
corepack yarn test:unit
corepack yarn build
```

For backend changes, inspect `package.json` and run its existing lint, test, typecheck/build scripts before packaging. Also test affected API flows against the isolated local or staging database as appropriate.

## Archive creation

The deployed archives are exact committed Git trees. This is the verified archive layout used by the installer: files are at archive root, with no repository wrapper directory, `.git`, `node_modules`, `.next`, build output, or untracked secrets.

After committing, substitute the actual short SHA:

```powershell
$FrontendSha = git -C C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\Qanoun\frontend rev-parse --short HEAD
git -C C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\Qanoun\frontend archive --format=tar.gz --output="C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\frontend-$FrontendSha.tar.gz" HEAD

$BackendSha = git -C C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\Qanoun\backend rev-parse --short HEAD
git -C C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\Qanoun\backend archive --format=tar.gz --output="C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\backend-$BackendSha.tar.gz" HEAD

$DashboardSha = git -C C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\Qanoun\dashboard rev-parse --short HEAD
git -C C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\Qanoun\dashboard archive --format=tar.gz --output="C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\dashboard-$DashboardSha.tar.gz" HEAD
```

Upload only the archives required by the change. When the staging Compose file or installer changes, upload that reviewed file separately to `/root/staging-kit`; do not package secrets.

## Upload and source refresh

Examples use the existing authenticated SSH environment and contain no credential material:

```powershell
scp C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\frontend-<sha>.tar.gz root@72.62.187.140:/root/
scp C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\backend-<sha>.tar.gz root@72.62.187.140:/root/
scp C:\Users\tayeb\OneDrive\Desktop\juridi_Qanoun\dashboard-<sha>.tar.gz root@72.62.187.140:/root/
```

Before deployment, inspect the live installer and confirm no deployment is running:

```bash
cd /root/staging-kit
sed -n '1,260p' install-staging.sh
pgrep -af 'install-staging.sh (source|app|verify)' || true
docker ps --format '{{.Names}}\t{{.Status}}' | grep '^qanoune-staging-' || true
```

Run the source phase with the exact uploaded archives. Both variables are required because the source phase unpacks both trees:

```bash
cd /root/staging-kit
nohup env FE_ARCHIVE=/root/frontend-<frontend-sha>.tar.gz BE_ARCHIVE=/root/backend-<backend-sha>.tar.gz DASH_ARCHIVE=/root/dashboard-<dashboard-sha>.tar.gz \
  bash install-staging.sh source </dev/null > /root/qanoune-staging-source.log 2>&1 &
echo $! > /root/qanoune-staging-source.pid
```

Monitor it without launching a duplicate:

```bash
cat /root/qanoune-staging-source.pid
ps -p "$(cat /root/qanoune-staging-source.pid)" -o pid=,stat=,etime=,cmd= || true
tail -n 100 /root/qanoune-staging-source.log
```

Proceed only when the source process has exited successfully and its log has no error.

## Installer phases

- `preflight`: initial read-only port, container, disk, archive, and DNS checks. Existing staging containers make some first-install checks intentionally fail on a re-run; inspect rather than bypass safeguards.
- `source`: unpack frontend/backend/dashboard archives, preserve staging secrets, refresh source, and copy the staging Compose definition.
- `db`: first installation only. Starts staging PostgreSQL and imports schema only. **Never run for normal deployments.**
- `app`: normalize line endings, enforce the staging Dockerfile/environment safeguards, then build and recreate the staging backend/frontend/dashboard.
- `nginx`: first installation only. Do not run for normal deployments.
- `tls`: first installation/certificate setup only. Do not run for normal deployments.
- `verify`: read-only staging, production health, bundle, network, database target, mail, and payment configuration checks.
- `rollback`: removes staging and its database volume. Never run during a normal deployment.

Run the app phase detached so an SSH drop cannot kill the Docker build:

```bash
cd /root/staging-kit
pgrep -af 'install-staging.sh (source|app|verify)' || true
nohup bash install-staging.sh app </dev/null > /root/qanoune-staging-app.log 2>&1 &
echo $! > /root/qanoune-staging-app.pid
```

Inspect the same PID and log after reconnecting:

```bash
ps -p "$(cat /root/qanoune-staging-app.pid)" -o pid=,stat=,etime=,cmd= || true
tail -n 150 /root/qanoune-staging-app.log
```

Do not start another build merely because SSH disconnected. A finished PID plus a successful end of log and healthy containers indicates completion; a non-zero/error log requires diagnosis before any retry.

## Verification

Container and loopback checks:

```bash
docker ps --format '{{.Names}}\t{{.Status}}' | grep -E '^qanoune-staging-(frontend|backend|dashboard|postgres)\b'
curl -fsS -o /dev/null -w 'frontend %{http_code}\n' http://127.0.0.1:3100/
curl -fsS -o /dev/null -w 'backend %{http_code}\n' http://127.0.0.1:5100/health
curl -fsS -o /dev/null -w 'dashboard %{http_code}\n' http://127.0.0.1:4100/
curl -fsS -o /dev/null -w 'public %{http_code}\n' https://staging.qanoune.com/
```

Frontend bundle safety:

```bash
docker exec qanoune-staging-frontend sh -c "grep -rlE 'api\.qanoune\.com/(public|api)' /app/.next 2>/dev/null | head -3 || true"
docker exec qanoune-staging-frontend sh -c "grep -rlE 'staging\.qanoune\.com/public/api/v1' /app/.next 2>/dev/null | head -2"
```

The first command must be empty; the second must find the staging API base. The static legal PDF may still reference the production hostname, but the production API base must not.

Database and network isolation checks are read-only:

```bash
docker inspect -f '{{.Name}}: {{range $k,$v := .NetworkSettings.Networks}}{{$k}} {{end}}' \
  qanoune-staging-postgres qanoune-staging-backend qanoune-staging-frontend qanoune-staging-dashboard
docker exec qanoune-staging-backend sh -c 'echo DB_HOST=$DB_HOST DB_NAME=$DB_NAME DB_USERNAME=$DB_USERNAME FRONT_HOST=$FRONT_HOST'
docker exec qanoune-staging-postgres psql -U qanoune_staging -d qanoune_staging -Atc \
  "select 'tables', count(*) from information_schema.tables where table_schema='public' union all select 'migrations', count(*) from migrations"
docker exec qanoune-staging-backend sh -c 'getent hosts qanoune-postgres || echo not-resolvable'
```

Visually verify the changed routes at 1920, 1440, 1366, 1024, 768, 430, 390, and 375 pixels, including console errors, overflow, interactions, and API requests.

Production checks remain read-only:

```bash
curl -fsS -o /dev/null -w '%{http_code}\n' https://qanoune.com/
curl -fsS -o /dev/null -w '%{http_code}\n' https://api.qanoune.com/health
docker ps --format '{{.Names}}\t{{.Status}}' | grep -E '^qanoune-(frontend|backend|postgres|dashboard)\b'
```

## Failure and rollback behavior

- Upload failure: keep the current staging containers running; re-upload the exact committed archive.
- SSH drop: reconnect, inspect the recorded PID and log, and never launch a duplicate process blindly.
- Source failure: stop before `app`; correct the archive or source issue only.
- Docker build failure: keep production untouched, inspect `/root/qanoune-staging-app.log`, correct the staging source, and redeploy one process.
- Frontend/backend health failure: inspect only the affected staging container logs and configuration. Do not run `db`, `nginx`, or production commands.
- Public HTTP failure: verify loopback first, then inspect the existing staging vhost read-only; do not replace nginx architecture during an app deploy.
- Visual failure: do not declare success. Fix locally, rerun checks, commit, archive, and redeploy.
- Database failure: do not reset or recreate staging. Diagnose connection/configuration and preserve the volume.

## Final checklist

- [ ] Correct branch and working trees understood
- [ ] Typecheck, lint, relevant tests, and builds passed
- [ ] Visual/responsive checks passed
- [ ] Commits created and pushed
- [ ] Exact Git archives created and uploaded
- [ ] No duplicate deployment process running
- [ ] Only required `source`, `app`, and read-only `verify` phases used
- [ ] Staging frontend, backend, dashboard, and PostgreSQL healthy
- [ ] Ports 3100, 4100, and 5100 respond
- [ ] `https://staging.qanoune.com` returns 200
- [ ] Requested UI and flows verified on staging
- [ ] Staging bundle contains no production API base
- [ ] Backend targets only `qanoune_staging`
- [ ] Production website and API healthy (read-only checks)
- [ ] Production containers untouched
