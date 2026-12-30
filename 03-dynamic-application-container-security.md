# Dynamic Application and Container Security

> **DevSecOps principle:** Security should be integrated throughout the software lifecycle, not treated as a final check before production.

## Contents

1. [DAST in CI/CD](#1-dast-in-cicd)
2. [DAST Architecture](#2-dast-architecture)
3. [Scope, Targets and Exclusions](#3-scope-targets-and-exclusions)
4. [DAST Scan Modes](#4-dast-scan-modes)
5. [OWASP ZAP](#5-owasp-zap)
6. [Container Fundamentals](#6-container-fundamentals)
7. [Container Threats and Defenses](#7-container-threats-and-defenses)
8. [Container Image Layers and Security](#8-container-image-layers-and-security)
9. [Image Scanning and Risk Prioritization](#9-image-scanning-and-risk-prioritization)
10. [Trivy](#10-trivy)
11. [Container Image Scanning](#11-container-image-scanning)
12. [Dependency Scanning](#12-dependency-scanning)

---

## 1. DAST in CI/CD

**Dynamic Application Security Testing (DAST)** tests a running application from the outside (black-box). It needs no source code; it interacts through HTTP/HTTPS requests and analyzes the responses.

### SAST vs. DAST

| Comparison | SAST | DAST |
|---|---|---|
| Examines | Source code | Running application |
| Runs the application | No | Yes |
| Testing stage | During development / before deployment | After deployment to a test environment |
| Requires | Source code | Live, network-reachable target |
| Main limitation | Cannot fully observe runtime behavior | Cannot see internal source code |
| Main question | Is the code written securely? | Does the running application behave securely? |

### Why DAST matters

- **Real-world validation:** Tests actual application behavior.
- **Runtime vulnerabilities:** Detects problems caused by application configuration and component interactions.
- **Attacker's perspective:** Simulates external requests and observes responses.
- **Pre-production security gate:** Helps determine whether a release is safe to proceed.
- **Complements SAST:** Validates whether potential code weaknesses are actually exposed at runtime.
- **Staging environment:** Allows testing without risking production systems.

### DAST in a CI/CD pipeline

```mermaid
flowchart TD
    A[Build] --> B[Unit Tests]
    B --> C[Deploy to Staging]
    C --> D[DAST Scan]
    D --> E{Security Gate}
    E -->|Pass| F[Production]
    E -->|Fail| G[Fix Vulnerabilities]
    G --> C
```

**Example:** SAST identifies a potentially unsafe input-handling function; DAST tests the deployed endpoint to determine whether malicious input actually triggers unexpected behavior.

---

## 2. DAST Architecture

Several components work together to discover and test an application's attack surface.

| Component | Responsibility |
|---|---|
| Target Application | The running application being tested |
| DAST Scanner | Coordinates and manages the scan |
| Crawler / Spider | Discovers pages, links, forms and endpoints |
| Attack Engine | Sends test payloads and malicious inputs |
| Reporting Module | Collects findings and generates reports |

```mermaid
flowchart TD
    S[DAST Scanner] --> C[Crawler / Spider]
    S --> A[Attack Engine]
    C --> W[Running Web Application]
    A --> W
    W --> R[Response Analysis]
    R --> P[Vulnerability Report]
```

### Five stages of a DAST scan

| Stage | Description |
|---|---|
| 1. Discovery | Identifies pages, APIs, forms, parameters and endpoints |
| 2. Crawling | Maps the application's attack surface |
| 3. Attacking | Sends test payloads, malformed inputs and injection attempts |
| 4. Analysis | Examines status codes, headers, timing, content and error messages |
| 5. Reporting | Produces findings with severity, evidence and remediation guidance |

**Example:** The crawler discovers `/login`, `/products` and `/api/users`; the attack engine tests relevant inputs for injection vulnerabilities and observes the responses.

---

## 3. Scope, Targets and Exclusions

**Scope** defines exactly which assets are authorized for security testing. A DAST scanner must only test approved targets.

**Common targets:** web applications, REST APIs, login pages, administrative portals, microservice endpoints, staging environments.

### In scope vs. out of scope

| In Scope | Out of Scope |
|---|---|
| Approved web application | Production databases |
| Authorized API endpoints | Third-party services |
| Test login area | External systems without permission |
| Test administrative portal | Unapproved infrastructure |

### Common exclusions

Excluded because scanning them may trigger unwanted actions.

| Endpoint / Function | Why exclude it? |
|---|---|
| Logout | May terminate the scanner's session |
| Password reset | May modify account credentials |
| Delete operations | May permanently remove data |
| Payment operations | May trigger real transactions |
| Third-party domains | Outside the approved scope |
| File uploads | May introduce risky side effects |

### Scope definition workflow

```mermaid
flowchart TD
    N0["Define Scope"] --> N1["Select Approved Targets"]
    N1["Select Approved Targets"] --> N2["Configure Exclusions"]
    N2["Configure Exclusions"] --> N3["Validate Credentials and Access"]
    N3["Validate Credentials and Access"] --> N4["Run Scan"]
```

**Example:** In an e-commerce staging app, `/products` and `/api/cart` may be included, while actual payment processing and external payment-provider domains are excluded.

---

## 4. DAST Scan Modes

Scanners support different modes depending on required depth and acceptable risk.

### Passive scanning

Observes traffic without intentionally modifying requests or injecting attack payloads.

- Low impact; does not actively attack the application.
- Analyzes responses, headers and observed behavior.
- Useful for initial discovery and security baselines.
- **Example:** Detecting missing security headers or cookies without attempting exploitation.

### Active scanning

Sends specially crafted requests and payloads to identify vulnerabilities.

- Actively tests application inputs.
- May modify application state.
- Can trigger errors or unexpected behavior.
- Requires authorization and a controlled environment.
- **Example:** Testing a search parameter with SQL injection payloads to check safe input handling.

### Authenticated scanning

Allows the scanner to log in and test protected areas.

- Uses valid credentials and maintains an authenticated session.
- Discovers protected pages and APIs.
- Helps test role-based access and authorization boundaries.
- **Example:** Scanning an admin dashboard inaccessible to unauthenticated visitors.

### Comparison

| Feature | Passive | Active | Authenticated |
|---|---|---|---|
| Observes traffic | Yes | Yes | Yes |
| Sends attack payloads | No | Yes | Depends on scan configuration |
| Requires credentials | Not necessarily | Not necessarily | Yes |
| Risk | Low | Higher | Depends on permitted actions |
| Main purpose | Discovery | Vulnerability detection | Protected-area coverage |

> **Important:** Authenticated scanning is not necessarily a separate attack technique. It describes the scanner's access state and can be combined with passive or active scanning.

---

## 5. OWASP ZAP

**OWASP ZAP (Zed Attack Proxy)** is an open-source web application security testing tool. It acts as an intermediary between tester and target, inspecting HTTP/HTTPS traffic and performing security testing.

**Capabilities:** spider crawling, passive scanning, active scanning, authentication support, API testing, automated security reports, CI/CD integration.

### Scan types

| Scan Type | Crawling | Passive | Active | Impact | Side effects | Typical use |
|---|---|---|---|---|---|---|
| Baseline Scan | Spidering | Yes | No | Lower | Minimal | CI/CD baseline checks |
| Full Scan | Yes | Yes | Yes | Higher | Possible | Controlled security testing |

**API Scan:** tests API endpoints using supported API definitions.

### Understanding findings

A report commonly includes: alert name, risk level, affected URL, evidence, description, recommended solution, references.

| Risk Level | Meaning |
|---|---|
| High | Potentially serious vulnerability |
| Medium | Security weakness requiring investigation |
| Low | Lower-impact security issue |
| Informational | Useful observation, not necessarily a vulnerability |

**Example:** A missing `Content-Security-Policy` header does not automatically mean the app is exploitable, but it is a hardening opportunity.

> **Important:** Findings must be validated. Automated tools can produce false positives and cannot determine every vulnerability's real-world impact.

---

## 6. Container Fundamentals

A **container** is a lightweight, isolated environment that packages an application and its dependencies, so it runs consistently across development, testing, staging and production.

| Property | Description |
|---|---|
| Lightweight | Does not require a complete guest OS per container |
| Image-based | Created from container images |
| Isolated | Uses OS-level isolation mechanisms |
| Portable | Provides consistent execution environments |
| Disposable | Can be replaced and recreated easily |

### Image vs. Container

| Image | Container |
|---|---|
| Blueprint or template | Running instance |
| Generally immutable | Has a writable runtime layer |
| Contains application files and dependencies | Executes the packaged application |
| Can create multiple containers | Exists as an instance of an image |

```mermaid
flowchart TD
    N0["Container Image"] --> N1["Container Runtime"]
    N1["Container Runtime"] --> N2["Running Container"]
    N2["Running Container"] --> N3["Writable Layer"]
```

### Container vs. Virtual Machine

| Comparison | Virtual Machine | Container |
|---|---|---|
| Operating system | Full guest OS | Shares host kernel |
| Isolation | Hypervisor-based | OS-level |
| Startup | Generally slower | Generally faster |
| Size | Usually larger | Usually smaller |
| Resource usage | Higher | More efficient |

> **Key concept:** Containers virtualize the operating system environment rather than the underlying hardware.

### How isolation works (Linux kernel features)

| Feature | Role |
|---|---|
| Namespaces | Isolate process IDs, networking, mounts and other resources |
| Control Groups (cgroups) | Control and limit resource consumption |
| Capabilities | Divide root privileges into smaller permission units |
| Seccomp | Restricts the system calls a process can make |

**Example:** Two containers run separate web apps on the same host with isolated process and network environments.

---

## 7. Container Threats and Defenses

Security must cover the whole lifecycle: `Build -> Store -> Deploy -> Run`. A vulnerable image or insecure runtime configuration can expose an application, its host or an entire cluster.

| Threat Category | Description | Example |
|---|---|---|
| Image | Vulnerabilities inside images | Outdated OpenSSL package |
| Registry | Risks in image storage and distribution | Pulling a compromised image |
| Configuration | Insecure container settings | Running as root |
| Runtime | Attacks against running containers | Container escape |

### Example attack chain

```mermaid
flowchart TD
    N0["Compromised Image"] --> N1["Container Deployment"]
    N1["Container Deployment"] --> N2["Privilege Escalation"]
    N2["Privilege Escalation"] --> N3["Container Escape"]
    N3["Container Escape"] --> N4["Host or Cluster Compromise"]
```

### Preventive controls

| Control | Purpose |
|---|---|
| Minimal base images | Reduce unnecessary components |
| Image vulnerability scanning | Detect known CVEs |
| Image signing | Verify image authenticity and integrity |
| Secret management | Prevent credential exposure |
| Non-root execution | Reduce privileges |
| Seccomp | Restrict system calls |
| AppArmor / SELinux | Enforce mandatory access controls |
| Network restrictions | Limit unnecessary communication |
| Runtime monitoring | Detect suspicious behavior |

### Runtime security: Falco

Open-source tool that monitors system activity and detects suspicious behavior, such as:

- Unexpected shell execution inside a container.
- Unauthorized access to sensitive files.
- Unexpected process creation.
- Suspicious system calls.

**Example:** A web app container unexpectedly launches a shell, and runtime monitoring generates an alert.

---

## 8. Container Image Layers and Security

An image consists of multiple layers; each adds filesystem changes (application files, libraries, packages, dependencies).

```mermaid
flowchart TD
    N0["Base Image"] --> N1["OS Packages"]
    N1["OS Packages"] --> N2["Application Dependencies"]
    N2["Application Dependencies"] --> N3["Application Code"]
    N3["Application Code"] --> N4["Final Image"]
    N4["Final Image"] --> N5["Running Container"]
```

### Why layers matter

A vulnerability in any layer can affect the final image:

- An outdated base image may contain vulnerable OS packages.
- An application dependency may have a known CVE.
- Unnecessary utilities may increase the attack surface.
- Credentials may remain recoverable from previous layers.

### Base image security

The base image is the foundation of the container image. An outdated or unsupported one can introduce vulnerable OS packages, unsupported software versions, unnecessary utilities and unpatched libraries.

**Example:** Secure source code can still be vulnerable because the base image contains an outdated OpenSSL version.

### Image bloat

Unnecessary files, packages and tools included in an image.

| Component | Production requirement |
|---|---|
| Runtime libraries | Usually required |
| Application code | Required |
| Compilers | Usually unnecessary |
| Debugging utilities | Usually unnecessary |
| Development dependencies | Usually unnecessary |

**Increases:** attack surface, maintenance effort, patching requirements, image size, misconfiguration opportunities.

### Deleted does not mean gone

Docker images use layered filesystems, so data added in one layer and deleted in a later one may still exist in the earlier layer.

```mermaid
flowchart TD
    N0["Layer N: add API key (stored in this layer)"] --> N1["Layer N+1: delete API key (hidden in final filesystem)"]
    N1["Layer N+1: delete API key (hidden in final filesystem)"] --> N2["Key may still be recoverable from Layer N"]
```

Secrets must **never** be embedded in image layers. Use dedicated secret-management solutions or secure runtime injection.

### Docker image history

Shows the instructions and layers used to build an image. Helps identify unexpected build instructions, unnecessary layers and credentials exposed in build metadata.

### Trace findings to their origin

| Finding Origin | Recommended Action |
|---|---|
| Base image | Update to a supported version |
| OS package | Patch or remove it |
| Application dependency | Upgrade the dependency |
| Unnecessary utility | Remove it from the production image |
| Embedded secret | Remove it and rotate the exposed credential |

### Secure image-building practices

- Use trusted and maintained base images; prefer minimal ones.
- Install only required runtime packages.
- Keep dependencies updated.
- Never embed secrets.
- Separate build and runtime environments.
- Scan the final image before deployment.
- Rebuild when important security updates become available.

---

## 9. Image Scanning and Risk Prioritization

Image scanning identifies known vulnerabilities in packages, dependencies and OS components before deployment.

```mermaid
flowchart TD
    N0["Container Image"] --> N1["Extract Image Layers"]
    N1["Extract Image Layers"] --> N2["Identify Installed Packages"]
    N2["Identify Installed Packages"] --> N3["Match Against Vulnerability Database"]
    N3["Match Against Vulnerability Database"] --> N4["Security Report"]
```

### What a scanner identifies

| Attribute | Description |
|---|---|
| Affected Package | Component containing the vulnerability |
| Installed Version | Currently installed version |
| CVE ID | Unique vulnerability identifier |
| CVSS Score | Technical severity score |
| Exploit Status | Whether exploitation is known |
| Fixed Version | Version containing an available fix |

### CVE vs. CVSS

- **CVE (Common Vulnerabilities and Exposures):** Standardized identifier for a publicly known cybersecurity vulnerability, e.g. `CVE-2021-44228`.
- **CVSS (Common Vulnerability Scoring System):** Framework for assessing technical severity, scored 0.0 to 10.0.

| CVSS Score | Severity |
|---|---|
| 0.0 | None |
| 0.1–3.9 | Low |
| 4.0–6.9 | Medium |
| 7.0–8.9 | High |
| 9.0–10.0 | Critical |

### Risk prioritization

The highest CVSS score does not always mean the highest business risk.

| Factor | Question |
|---|---|
| Severity | How technically serious is it? |
| Exploitability | Can an attacker realistically exploit it? |
| Exposure | Is the affected component reachable? |
| Asset Criticality | How important is the affected system? |

**Example:** Vulnerability A is Critical in an isolated development container; B is High in an internet-facing production API. B may deserve immediate attention because of exposure and business impact.

### Remediation strategies

| Strategy | Action |
|---|---|
| Patch | Apply an available security fix |
| Reduce | Remove unnecessary components |
| Replace | Switch to a safer package or base image |
| Control | Apply compensating controls until a permanent fix is available |

### Secure image workflow

```mermaid
flowchart TD
    N0["Build Image"] --> N1["Generate SBOM"]
    N1["Generate SBOM"] --> N2["Scan Image"]
    N2["Scan Image"] --> N3["Prioritize Findings"]
    N3["Prioritize Findings"] --> N4["Fix Vulnerabilities"]
    N4["Fix Vulnerabilities"] --> N5["Rebuild Image"]
    N5["Rebuild Image"] --> N6["Verify and Promote"]
```

**SBOM (Software Bill of Materials):** Inventory of the software components in an application or image. It helps teams know what they use and identify affected systems when new vulnerabilities are disclosed.

---

## 10. Trivy

**Trivy** is an open-source security scanner by Aqua Security that detects vulnerabilities and misconfigurations.

| Target | Purpose |
|---|---|
| Container Images | Vulnerable OS packages and application dependencies |
| Filesystems | Scan files and installed packages |
| Git Repositories | Vulnerabilities and exposed secrets |
| Dependencies | Vulnerable third-party libraries |
| Kubernetes | Cluster and workload misconfigurations |
| Infrastructure as Code | Insecure configuration in Terraform, Kubernetes manifests and other supported IaC files |

```mermaid
flowchart TD
    N0["Scan Target"] --> N1["Identify Components"]
    N1["Identify Components"] --> N2["Compare Against Vulnerability Database"]
    N2["Compare Against Vulnerability Database"] --> N3["Analyze Findings"]
    N3["Analyze Findings"] --> N4["Generate Report"]
```

**Capabilities:** vulnerability, misconfiguration and secret detection; SBOM generation; multiple output formats; CI/CD integration; severity-based filtering; exit-code configuration for pipeline gates.

### Trivy in DevSecOps

| Pipeline Stage | Trivy Usage |
|---|---|
| Development | Scan dependencies and repositories |
| Build | Scan generated container images |
| Pre-deployment | Enforce vulnerability policies |
| Deployment | Validate images before promotion |
| Continuous security | Periodically rescan images |

---

## 11. Container Image Scanning

### Example: Comparing two NGINX images

Scanning `nginx:1.18` against `nginx:latest` may reveal different installed package versions, CVEs, fixed versions and severities.

> **Important:** A newer tag does not automatically guarantee a secure image. Always scan the actual image digest and review its findings.

### Scan result fields

| Field | Meaning |
|---|---|
| Library | Affected package |
| Vulnerability ID | CVE identifier |
| Severity | Vulnerability severity |
| Installed Version | Current package version |
| Fixed Version | Version containing the fix |
| Title / Description | Vulnerability details |

### Severity filtering

| Filter | Purpose |
|---|---|
| Critical only | Identify the most severe findings |
| High and Critical | Prioritize important vulnerabilities |
| All severities | Complete security overview |

### CI/CD security gates

A **security gate** is a pipeline condition that decides whether a build or deployment can continue.

```mermaid
flowchart TD
    A[Build Container Image] --> B[Trivy Scan]
    B --> C{High or Critical Findings?}
    C -->|No| D[Continue Pipeline]
    C -->|Yes| E[Fail Pipeline]
    E --> F[Remediate and Rebuild]
```

The **exit code** communicates scan results to the pipeline; a non-zero code can indicate that the configured security policy was violated.

---

## 12. Dependency Scanning

A **dependency** is an external library, package or module an application relies on. **Dependency scanning** identifies known vulnerabilities in these components; even secure application code can be weakened by a vulnerable one.

**Examples:** Log4j and Spring Framework (Java), Requests (Python), Express (Node.js).

### Why it matters

- Third-party libraries may contain known vulnerabilities.
- Developers may use outdated versions.
- Vulnerabilities can affect applications indirectly.
- Dependencies may introduce transitive dependencies.

### Direct vs. transitive

- **Direct:** A library explicitly added to the project.
- **Transitive:** A library required by another dependency.

```mermaid
flowchart TD
    A[Your Application] -->|direct| B[Spring Framework]
    B -->|transitive| C[Logging Library]
    C -->|transitive| D[Additional Library]
```

Your application may be exposed through an indirect dependency you never added yourself.

### Log4j

A Java logging framework. A dependency scanner can identify the affected package, installed version, related CVEs, severity and available remediation versions.

| Comparison | Log4j 1.x Issues | Log4Shell |
|---|---|---|
| Affected branch | Log4j 1.x | Specific Log4j 2.x versions |
| Example | Version 1.2.17 | CVE-2021-44228 |
| Status | End-of-life, known security issues | Critical vulnerability |
| Remediation | Migrate to a supported logging framework (e.g. a supported Log4j 2 release) | Upgrade to a fixed Log4j 2 release |

> They share the same logging ecosystem but are not the same vulnerability. Migrating from 1.x is not just changing the version number; review compatibility and configuration.

### Remediation

| Action | Description |
|---|---|
| Update | Upgrade to a secure supported version |
| Remove | Delete unused dependencies |
| Replace | Use a safer alternative |
| Validate | Test application compatibility after changes |
| Rescan | Confirm the vulnerability is resolved |

### Dependency scanning in CI/CD

```mermaid
flowchart TD
    A[Developer Pushes Code] --> B[Dependency Resolution]
    B --> C[Dependency Scan]
    C --> D{Security Policy Passed?}
    D -->|Yes| E[Build Application]
    D -->|No| F[Fix Vulnerable Dependencies]
    F --> B
```

> **Key takeaway:** Dependency security is ongoing. A dependency that is safe today may become vulnerable when a new CVE is disclosed.
.
