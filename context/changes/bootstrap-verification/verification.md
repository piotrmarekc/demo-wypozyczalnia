---
bootstrapped_at: 2026-12-01T10:09:00Z
starter_id: spring
starter_name: Spring Boot
project_name: wypozyczalnia-sprzetu-firmowego
language_family: java
package_manager: maven
cwd_strategy: subdir-then-move
bootstrapper_confidence: verified
phase_3_status: ok
audit_command: "null"
---

## Hand-off

```yaml
starter_id: spring
package_manager: maven
project_name: wypozyczalnia-sprzetu-firmowego
hints:
  language_family: java
  team_size: small
  deployment_target: self-host
  ci_provider: github-actions
  ci_default_flow: manual-promotion
  bootstrapper_confidence: verified
  path_taken: custom
  quality_override: false
  self_check_answers: {typed: true, from_official_starter: true, conventions: true, docs_current: true, can_judge_agent: true}
  has_auth: false
  has_payments: false
  has_realtime: false
  has_ai: false
  has_background_jobs: false
```

Why this stack: zob. `context/foundation/tech-stack.md` (Spring Boot + PostgreSQL 16 + Flyway + Testcontainers w `backend/`, Angular w `frontend/`, niezmiennik #1 egzekwowany przez `EXCLUDE USING gist`).

## Pre-scaffold verification

| Signal | Value | Severity | Notes |
| --- | --- | --- | --- |
| npm package | not run | n/a | karta `spring` to curl do start.spring.io, nie CLI `create-*` |
| GitHub repo | not run | n/a | `docs_url` karty to docs.spring.io, nie GitHub |
| start.spring.io metadata | domyślny Boot 4.2.0; dostępne 4.0.x–4.2.x | fresh | Boot 3.x odrzucany (HTTP 400: "compatibility range is >=4.0.0") |
| @angular/cli (karta `angular`) | latest 22.3.0, v21-lts 21.2.31 | fresh | 22.x wymaga Node ^24.15.0, lokalnie Node 24.14.0 → użyto 21 |

## Scaffold log

Dwa przebiegi, bo stack ma dwie aplikacje (karta `spring` + karta `angular`), a docelowa struktura to `backend/` + `frontend/` zamiast korzenia repo.

**Przebieg 1, backend (karta `spring`, nadpisane parametry)**

**Resolved invocation**: `curl -sf https://start.spring.io/starter.tgz -d dependencies=web,data-jpa,validation,postgresql,flyway,testcontainers,actuator -d type=maven-project -d javaVersion=21 -d bootVersion=4.2.0 -d groupId=com.example -d artifactId=wypozyczalnia -d packageName=com.example.wypozyczalnia -d baseDir=backend -o be.tgz`, potem `tar -xzf be.tgz`
**Strategy**: subdir-then-move w wariancie `baseDir=backend` (katalog docelowy to podkatalog, nie korzeń)
**Exit code**: 0
**Files moved**: 11 śledzonych w git (backend/**; `HELP.md` ignorowany)
**Conflicts (.scaffold siblings)**: none
**.gitignore handling**: osobny `backend/.gitignore` + nowy `.gitignore` w korzeniu
**.bootstrap-scaffold cleanup**: nie dotyczy (baseDir)
**Nadpisania względem karty**: zależności `web,devtools` → `web,data-jpa,validation,postgresql,flyway,testcontainers,actuator`; bootVersion przypięty do 4.2.0.

**Przebieg 2, frontend (karta `angular`)**

**Resolved invocation**: `NG_CLI_ANALYTICS=false npx -y @angular/cli@21 new frontend --defaults --interactive=false --routing --style=scss --ssr=false --skip-git`
**Strategy**: native (CLI tworzy podkatalog `frontend/`)
**Exit code**: 0 (pierwsza próba z `@angular/cli@latest` = 22.3.0: exit 3, "requires Node v24.15.0")
**Files written by CLI**: 23 + node_modules
**Pre-existing files preserved**: context/**, demo/**, backend/**

**Ręczne uzupełnienia**: `docker-compose.yml` (postgres:16-alpine, healthcheck), `application.properties` (datasource na compose, `ddl-auto=validate`), Testcontainers `postgres:latest` → `postgres:16-alpine`.

**Build**: `./mvnw -q -DskipTests package` → exit 0 (powtórzony po zmianach konfiguracji: `clean package` exit 0), `target/wypozyczalnia-0.0.1-SNAPSHOT.jar` (22.7 s). `npm run build` → exit 0, 214.34 kB initial (4.0 s). `docker compose up -d --wait` → healthy.

## Post-scaffold audit

- java: `null` w `audit_commands` → no built-in audit tool for java, pominięte.
- frontend (dodatkowo, js): `npm audit` → critical 0, high 0, moderate 10, low 0.

## Hints recorded but not acted on

- `ci_provider: github-actions`, `ci_default_flow: manual-promotion`: brak plików CI (v1 ich nie generuje).
- `deployment_target: self-host`: Dockerfile nie generowany; lokalnie docker compose tylko dla bazy.
- `team_size: small`: informacyjnie.

## Next steps

`/pmc-agents-md` (reguły projektu, w tym niezmiennik braku nakładających się wypożyczeń).
