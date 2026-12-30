# Lab 02: DAST Baseline Scanning

## Contents

1. [Overview](#overview)
2. [Objectives](#objectives)
3. [Project Structure](#project-structure)
4. [Technologies](#technologies)
5. [Architecture](#architecture)
6. [Implementation](#implementation)
7. [Scan Results](#scan-results)
8. [Evidence](#evidence)
9. [Security Considerations](#security-considerations)
10. [Phase Status](#phase-status)

---

## Overview

A basic Dynamic Application Security Testing (DAST) workflow using **OWASP ZAP Baseline Scan** against a locally hosted **bWAPP** (Buggy Web Application) instance.

The application and scanner are orchestrated with Docker Compose, using a shared application definition to avoid duplicating service configuration across testing workflows.

> **Scope:** Passive baseline scanning only. No active scanning or exploitation is performed.

## Objectives

- Deploy bWAPP locally with Docker Compose.
- Keep the vulnerable application accessible only through localhost.
- Define the application service once and reuse it through Compose `include`.
- Run an OWASP ZAP Baseline Scan.
- Generate and preserve an HTML scan report.
- Capture execution and report evidence.

## Project Structure

```text
labs/02-dast-and-container-security/
├── compose/
│   ├── app.yaml
│   └── dast-baseline.yaml
├── scripts/
│   └── run-dast-baseline.sh
├── evidence/
│   ├── 01-bwapp-portal.png
│   ├── 02-dast-baseline-execution.png
│   └── 03-dast-baseline-report.png
└── reports/
    └── bwapp-baseline.html
```

## Technologies

Docker, Docker Compose, OWASP ZAP, bWAPP, Bash.

## Architecture

| Service | Role |
|---|---|
| bWAPP | Intentionally vulnerable web application |
| ZAP Baseline | One-time scanner that accesses bWAPP through the shared Docker network |

```mermaid
flowchart LR
    U[Local Machine] -->|127.0.0.1:8080| B[bWAPP]
    subgraph N[External Docker network: dast-lab]
        Z[ZAP Baseline] -->|http://bwapp/| B
    end
    Z --> R[reports/bwapp-baseline.html]
```

## Implementation

### 1. Shared application definition

**File:** `compose/app.yaml`

The bWAPP service is defined once and reused by other Compose workflows through `include`.

| Key | Purpose |
|---|---|
| `image` | Uses the bWAPP Docker image |
| `container_name` | Names the container `bwapp` |
| `ports` | Binds the application to localhost only |
| `networks` | Connects the application to the shared external network |

### 2. DAST baseline configuration

**File:** `compose/dast-baseline.yaml`

- Includes the shared application definition and defines the ZAP Baseline scanner.
- Targets `http://bwapp/`, using the Docker service name instead of the host's localhost address.
- Saves the HTML report to `reports/bwapp-baseline.html`.
- Runs the scanner as a one-time container that is removed after execution.

### 3. Execution script

**File:** `scripts/run-dast-baseline.sh`

| Element | Purpose |
|---|---|
| `set -euo pipefail` | Handles command failures and unset variables |
| `SCRIPT_DIR` | Locates the script independently of the current working directory |
| `docker compose run --rm` | Runs the scanner and removes its temporary container |

### 4. Prerequisites and execution

Docker Desktop with WSL integration and Docker Compose are required.

Run all commands from the repository root.

Create the shared network once, if it does not exist:

```bash
docker network create dast-lab
```

Validate the Compose configuration:

```bash
docker compose \
  -f labs/02-dast-and-container-security/compose/dast-baseline.yaml \
  config
```

Run the scan:

```bash
./labs/02-dast-and-container-security/scripts/run-dast-baseline.sh
```

```mermaid
flowchart LR
    A[Create network] --> B[Validate config] --> C[Run script] --> D[HTML report]
```

## Scan Results

The completed baseline scan discovered **59 URLs** and reported:

| Result | Count |
|---|---|
| PASS | 52 |
| WARN-NEW | 16 |
| FAIL-NEW | 0 |
| FAIL-INPROG | 0 |
| INFO | 0 |

### Notable findings

- Missing Anti-clickjacking Header.
- Missing X-Content-Type-Options Header.
- Directory Browsing.
- Server Version Information Disclosure.
- Missing Content Security Policy (CSP).
- Cookies missing HttpOnly or SameSite attributes.
- PHP Source Code Disclosure.
- Apache version information associated with known vulnerabilities.
- Application Error Disclosure.

The PHP source disclosure alert was associated with `http://bwapp/passwords/wp-config.bak`. It indicates potential exposure of sensitive application source code and requires remediation.

> **Important:** Baseline results are not proof that the application is secure. Findings should be reviewed, and a passive scan does not provide comprehensive vulnerability coverage.

## Evidence

**bWAPP application portal**

![bWAPP application portal](evidence/01-bwapp-portal.png)

**Baseline scan execution and terminal results**

![Baseline scan execution](evidence/02-dast-baseline-execution.png)

**Generated ZAP HTML report**

![ZAP HTML report](evidence/03-dast-baseline-report.png)

Full report: [reports/bwapp-baseline.html](reports/bwapp-baseline.html)

## Security Considerations

- bWAPP is intentionally vulnerable and must remain isolated.
- It is bound to `127.0.0.1`, not exposed on external interfaces.
- The scan is restricted to the local bWAPP lab.
- No active scanning or exploitation is included in this phase.
- Scan findings must be reviewed before drawing security conclusions.

## Phase Status

**Completed:** bWAPP deployment, shared Compose configuration, DAST Baseline execution, HTML report generation and evidence collection.

Further testing workflows are outside the scope of this phase.
