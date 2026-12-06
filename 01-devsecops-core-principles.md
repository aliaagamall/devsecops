# DevSecOps Core Principles and Practices

> - **Course:** [DevSecOps Foundations: Application Security](https://www.coursera.org/learn/devsecops-foundations-application-security)
> - **Certificate:** [Verify on Coursera](https://www.coursera.org/account/accomplishments/verify/UMSGIGITO624)

## Table of Contents

| # | Part | Topics |
|---|---|---|
| 1 | [DevSecOps Foundations](#part-1) | Principles, Security as Code, Shift-Left, Automation |
| 2 | [Secure SDLC](#part-2) | Security in every SDLC phase |
| 3 | [Application Security Testing](#part-3) | SAST, DAST, comparison |
| 4 | [Semgrep](#part-4) | How it works + lab |
| 5 | [SonarQube](#part-5) | Quality gates, install notes |
| 6 | [Vulnerabilities and OWASP](#part-6) | Risk model, OWASP Top 10, retail scenarios |
| 7 | [SCA and Open Source](#part-7) | Dependencies, Log4Shell |
| 8 | [Supply Chain Security](#part-8) | Threats and 3 pillars |
| 9 | [OWASP Dependency-Check](#part-9) | Tool overview + Docker/Maven lab |
| 10 | [Remediation](#part-10) | Discover → Verify |
| 11 | [Practice Project](#part-11) | Proposed exercise |
| 12 | [Revision](#part-12) | Cheat sheet, terminology, self-check |
| 13 | [Practice MCQs](#part-13) | 33 questions covering the whole file |

---

<a id="part-1"></a>

# Part 1: DevSecOps Foundations

## 1.1 Core Principles

DevSecOps integrates security into the **entire** software development and operations lifecycle. Security stops being a final checkpoint and becomes a continuous, shared responsibility.

| Principle | Meaning | Example |
|---|---|---|
| **Shared Responsibility** | Developers, ops, and security engineers all contribute to security. | A developer fixes a flagged SQL injection in their own pull request instead of waiting for the security team. |
| **Continuous Feedback** | Security findings reach developers early and often, and monitoring continues after deployment. | A scanner comments on a pull request within minutes; an alert fires in production when failed logins spike. |
| **Team Alignment** | Dev, Sec, and Ops share goals: security sits next to reliability and delivery speed. | A sprint's "definition of done" includes "no HIGH vulnerabilities", not only "feature works". |

### Traditional vs. DevSecOps

| Aspect | Traditional | DevSecOps |
|---|---|---|
| When | Near the end | Throughout the lifecycle |
| How | Often manual | Frequently automated |
| Who | Separate teams | Shared responsibility |
| Discovery | Late | Early and continuous |
| Cost of fixing | High, disruptive | Lower with early remediation |

> **Example:** A SQL injection found by a pentest one week before launch can delay the release. The same flaw found by a scanner on the pull request is a 5-minute fix.

```mermaid
flowchart TD
    subgraph TRAD["Traditional"]
        T1["Plan"] --> T2["Build"] --> T3["Test"] --> T4["Security review"] --> T5["Release"]
    end
    subgraph DSO["DevSecOps"]
        D1["Plan + Sec"] --> D2["Build + Sec"] --> D3["Test + Sec"] --> D4["Release + Sec"] --> D5["Operate + Sec"]
    end
    classDef cRed fill:#ffebee,stroke:#c62828,color:#000
    classDef cGreen fill:#e8f5e9,stroke:#2e7d32,color:#000
    class T1,T2,T3,T4,T5 cRed
    class D1,D2,D3,D4,D5 cGreen
```

## 1.2 Security as Code

Security policies, rules, and controls are **defined in code** instead of relying only on manual processes. That makes them:

- Version-controlled
- Reviewed through pull requests
- Tested automatically
- Reused across environments
- Integrated into CI/CD

| Tool | Purpose |
|---|---|
| Open Policy Agent (OPA) | Defines and evaluates policies |
| Conftest | Tests configuration files against policies |
| Checkov | Scans IaC for misconfigurations |
| tfsec | Scans Terraform for security issues |
| Terraform / CloudFormation | Define infrastructure as code |

Related testing tools that plug into the same automated workflow: **Semgrep / SonarQube** (code), **OWASP Dependency-Check / Snyk** (dependencies), **Trivy** (vulnerabilities), **OWASP ZAP** (running apps).

> **Example (policy as code with OPA/Rego):** "No S3 bucket may be public". The rule lives in Git, is reviewed like code, and runs on every pull request.
>
> ```rego
> package terraform.s3
>
> deny[msg] {
>   resource := input.resource.aws_s3_bucket[name]
>   resource.acl == "public-read"
>   msg := sprintf("Bucket '%s' must not be public", [name])
> }
> ```

**Key idea:** controls become repeatable, testable, and easier to maintain when they are code.

## 1.3 Shift-Left Security

Move security activities **earlier** in the lifecycle (planning, design, development) instead of waiting for deployment or production.

| SDLC Phase | Security Activity | Example |
|---|---|---|
| Planning | Define security requirements | "Passwords must be hashed; admin requires MFA." |
| Design | Threat modeling, security reviews | Draw the data flow and ask "where can an attacker tamper?" |
| Development | Secure coding, IDE checks | IDE plugin warns about a hardcoded API key as you type. |
| Build | SAST and dependency scans | Pipeline runs Semgrep + Dependency-Check on each push. |
| Testing | DAST and security tests | OWASP ZAP scans the staging URL. |
| Deployment | Validate infra and configs | Block a deploy if a security group opens port 22 to the world. |
| Operations | Monitor and respond | Alert on repeated failed logins. |

**Why shift left?** Earlier detection costs less, developers get feedback while the code is fresh, and fewer issues reach production.

> **Shift-left does not mean "only at the beginning".** Security must continue through production monitoring.

```mermaid
flowchart TD
    A["Plan: requirements"] --> B["Design: threat modeling"] --> C["Develop: secure coding"] --> D["Build: SAST and SCA"] --> E["Test: DAST"] --> F["Deploy: config checks"] --> G["Operate: monitoring"]
    classDef cBlue fill:#e3f2fd,stroke:#1565c0,color:#000
    classDef cOrange fill:#fff3e0,stroke:#ef6c00,color:#000
    class A,B,C cBlue
    class D,E,F,G cOrange
```

*Blue = earlier phases, where shift-left pushes security activities.*

## 1.4 Automation in DevSecOps

Automation makes security checks **repeatable and consistent**.

| Automation | Example |
|---|---|
| Scan source code | Semgrep on every pull request |
| Check dependencies | Dependabot opens a PR to bump a vulnerable library |
| Validate IaC | Checkov fails the pipeline on an unencrypted disk |
| Security gates | Build fails if any CRITICAL finding exists |
| Alerts | Slack message when a gate fails |
| Compliance evidence | Scan reports stored as pipeline artifacts |

> Automation reduces repetitive manual checks but **does not remove the need for human review.**

## 1.5 How the Concepts Fit Together

| Concept | Role |
|---|---|
| DevSecOps | Shared responsibility for security |
| Secure SDLC | Security in each development phase |
| Shift-Left | Moves checks earlier |
| Security as Code | Controls defined in code |
| Automation | Runs checks consistently |
| Continuous Feedback | Sends findings back for remediation |
| Continuous Monitoring | Detects issues after deployment |

```mermaid
flowchart TD
    subgraph DEV["Dev"]
        A["Plan and design"] --> B["Develop"] --> C["Commit"]
    end
    subgraph SEC["Security"]
        D["Build"] --> E["Security testing"] --> F["Review and fix"]
    end
    subgraph OPS["Ops"]
        G["Release"] --> H["Deploy"] --> I["Monitor"]
    end
    C --> D
    F --> G
    I -.->|feedback| A
    classDef cBlue fill:#e3f2fd,stroke:#1565c0,color:#000
    classDef cRed fill:#ffebee,stroke:#c62828,color:#000
    classDef cGreen fill:#e8f5e9,stroke:#2e7d32,color:#000
    class A,B,C cBlue
    class D,E,F cRed
    class G,H,I cGreen
```

---

<a id="part-2"></a>

# Part 2: Secure Software Development Lifecycle

## 2.1 Traditional SDLC vs. Secure SDLC

The **SDLC** stages: Planning and Requirements → Design → Development → Testing → Deployment → Maintenance.

A traditional SDLC focuses on functionality, performance, and delivery. A **Secure SDLC** adds security to *every* phase.

| Phase | Traditional | Secure SDLC |
|---|---|---|
| Planning | Business requirements | Business **and security** requirements |
| Design | Architecture | Threat modeling, security architecture review |
| Development | Implement features | Secure coding, code reviews |
| Testing | Functionality, performance | + SAST, DAST, SCA |
| Deployment | Release | Validate configs, secrets, deployment security |
| Maintenance | Bug fixes, features | Monitor vulnerabilities, patch, incident response |

## 2.2 Security Activities in Each Phase

| Phase | Activities | Example |
|---|---|---|
| **Planning** | Identify sensitive data; define authN/authZ; identify compliance needs; set security acceptance criteria | An online shop identifies that card data and addresses are sensitive and that payments need PCI DSS. |
| **Design** | Threat modeling; trust boundaries; architecture review; attack paths; design controls | The admin panel sits behind a VPN, a trust boundary the design makes explicit. |
| **Development** | Secure coding; validate input; no hardcoded secrets; safe APIs/libraries; code reviews | Reviewer rejects a PR containing `API_KEY = "abc123"` and asks for an environment variable. |
| **Testing** | SAST, SCA, DAST; validate authN/authZ; review findings | A test confirms user A gets `403` when requesting user B's order. |
| **Deployment** | Secure configs; least privilege; protect secrets; validate infra; no unnecessary exposed services | Database is reachable only from the app subnet, not the internet. |
| **Maintenance** | Monitor behavior; track new vulnerabilities; patch; investigate alerts; incident response | A new CVE is published for a library in use, so the team patches within the SLA. |

## 2.3 How Secure SDLC Concepts Connect

| Concept | Relationship |
|---|---|
| Shift-Left | Moves security into earlier phases |
| SAST | Analyzes code during development/build |
| SCA | Finds risks in third-party dependencies |
| DAST | Tests the running application |
| Security as Code | Automates policy and config validation |
| Monitoring | Continues oversight after deployment |

```mermaid
flowchart TD
    A["Planning"] --> B["Secure design"] --> C["Secure development"] --> D["SAST and SCA"] --> E["Security testing"] --> F["Review and fix"] --> G["Secure deployment"] --> H["Monitoring"]
    H -.->|new risks| B
    classDef cBlue fill:#e3f2fd,stroke:#1565c0,color:#000
    classDef cRed fill:#ffebee,stroke:#c62828,color:#000
    classDef cGreen fill:#e8f5e9,stroke:#2e7d32,color:#000
    class A,B,C cBlue
    class D,E,F cRed
    class G,H cGreen
```

## 2.4 Key Takeaways

- SDLC is the structure; **Secure SDLC** puts security inside that structure.
- Shift-Left detects issues earlier.
- SAST, DAST, and SCA cover **different** risks.
- Security as Code and automation make checks repeatable.
- Security stays a continuous responsibility after release.

---

<a id="part-3"></a>

# Part 3: Application Security Testing

## 3.1 SAST: Static Application Security Testing

Analyzes **source code, bytecode, or binaries without running the application**. Called **White-Box testing** because it looks at the internal code.

**What it can detect:** SQL injection patterns, hardcoded credentials, unsafe function usage, insecure input handling, buffer-related problems, weak crypto, other insecure coding patterns.

> **Example (hardcoded credential):** SAST flags this line because a secret sits in the source:
> ```python
> DB_PASSWORD = "SuperSecret123"   # ← SAST finding: hardcoded credential
> ```
> Fix: read it from an environment variable or a secrets manager.
> ```python
> import os
> DB_PASSWORD = os.environ["DB_PASSWORD"]
> ```

```mermaid
flowchart TD
    A["Developer writes code"] --> B["SAST tool scans"] --> C["Findings reported"] --> D["Developer fixes"] --> E["Rescan"]
    E -->|clean| F["Merge"]
    E -->|findings| D
    classDef cGreen fill:#e8f5e9,stroke:#2e7d32,color:#000
    class F cGreen
```

| Advantages | Limitations |
|---|---|
| Finds issues before the app runs | May produce **false positives** |
| Integrates into IDE and CI/CD | Cannot reliably detect every runtime issue |
| Teaches insecure coding patterns | May not understand all app behavior |
| Catches problems early | A finding is not always exploitable |

**Common tools:** Semgrep (rule-based), SonarQube (quality + security), Checkmarx (commercial), Fortify SCA, Bandit (Python), Brakeman (Ruby on Rails).

## 3.2 DAST: Dynamic Application Security Testing

Tests the **running** application from the outside by sending requests and analyzing responses. Called **Black-Box testing** because no source code access is needed.

**What it can detect:** SQL injection opportunities, XSS, authentication weaknesses, session-management issues, misconfigurations, exposed endpoints, some access-control problems.

> **Example:** A DAST scanner submits `<script>alert(1)</script>` into a search box. If the page reflects it back unescaped and the script runs, the scanner reports **XSS**, without ever seeing the source code.

```mermaid
flowchart TD
    A["Start the app"] --> B["Configure scanner"] --> C["Provide URL"] --> D["Crawl endpoints"] --> E["Send test requests"] --> F["Analyze responses"] --> G["Review findings"] --> H["Fix and rescan"]
```

| Advantages | Limitations |
|---|---|
| Tests real running behavior | Needs a running, reachable app |
| Finds runtime and config issues | May miss endpoints it never visits |
| No source code required | Can't pinpoint the exact code line |
| Validates actual behavior | Complex logins/workflows need configuration; findings need human verification |

**Common tools:** OWASP ZAP, Burp Suite, Nikto, Acunetix, Netsparker / Invicti.

## 3.3 SAST vs. DAST vs. SCA

| | **SAST** | **DAST** | **SCA** |
|---|---|---|---|
| Approach | Static | Dynamic | Dependency analysis |
| Runs the app? | No | Yes | No |
| Perspective | Internal (White-Box) | External (Black-Box) | Component inventory |
| Main target | Your source code | Runtime behavior | Third-party / open-source libraries |
| Typical stage | Development and build | Testing / pre-release | Development, build, maintenance |
| Main limitation | Misses runtime issues | Misses untested paths | Only knows *published* vulnerabilities |

> **SAST, DAST, and SCA are complementary.** Using all three gives much broader coverage.

> **Example:** For one shop app: SAST finds a hardcoded password in `config.py`, DAST finds an exposed `/admin` page on staging, SCA finds a vulnerable `log4j` jar. Three different problems, three different tools.

---

<a id="part-4"></a>

# Part 4: Semgrep (Static Analysis)

## 4.1 What It Is

A lightweight, **rule-based** static analysis tool. It scans source code and matches **patterns** that may indicate bugs, vulnerabilities, or insecure practices.

```mermaid
flowchart TD
    A["Source code"] --> C["Pattern matching"]
    B["Semgrep rules"] --> C
    C --> D["Findings"] --> E["Fix"]
```

## 4.2 Example: Command Injection

**Unsafe:** untrusted input goes straight into a shell command.

```python
import os

user_input = input("Enter a command: ")
os.system(user_input)          # ← attacker can enter:  ls; rm -rf /
```

**Safer:** argument list + allowlist + error on unexpected values.

```python
import subprocess

user_input = input("Enter a filename: ")
allowed_files = {"report.txt", "data.txt"}

if user_input not in allowed_files:
    raise ValueError("Invalid filename")

subprocess.run(["cat", user_input], check=True)
```

Why this is better:

- Uses an **argument list** instead of building a shell command string
- Avoids shell interpretation
- Restricts input with an **allowlist**
- Raises an error for unexpected values

> Avoiding `shell=True` reduces risk but does **not** make every command safe. Validation, allowlisting, and careful command design are still needed.

> **Tiny custom Semgrep rule (example):**
> ```yaml
> rules:
>   - id: no-os-system
>     languages: [python]
>     severity: ERROR
>     message: "Avoid os.system(); use subprocess.run([...]) with an argument list."
>     pattern: os.system(...)
> ```
> Run it with `semgrep scan --config rules.yml .`

## 4.3 Lab: Static Security Scanning with Semgrep

**Objective:** create an intentionally vulnerable Python app → scan → review → fix → rescan.

**Prerequisites:** Ubuntu/Linux, Git, Python, pip or pipx.

```mermaid
flowchart TD
    A["Prepare environment"] --> B["Install Semgrep"] --> C["Create vulnerable app"] --> D["Run scan"] --> E["Review finding"] --> F["Fix code"] --> G["Rescan"] --> H["Finding gone"]
```

```bash
# Install (pipx or a virtualenv is preferable to a global install)
python3 -m pip install --user pipx
python3 -m pipx ensurepath
pipx install semgrep

# Scan the current directory
semgrep scan --config auto .
```

| Part | Meaning |
|---|---|
| `semgrep` | Runs the scanner |
| `scan` | Starts a scan |
| `--config auto` | Picks an appropriate rule set |
| `.` | Scan the current directory |

**A finding contains:** file name, line number, rule ID, severity, explanation, recommended fix.

> A clean scan means the *configured rules* found no matches. It does **not** prove the app is secure.

## 4.4 Semgrep Concepts

| Concept | Meaning |
|---|---|
| Static Analysis | Inspecting code without running it |
| Rule | A pattern that identifies suspicious code |
| Finding | A reported issue |
| Severity | Estimated seriousness |
| Command Injection | Unsafe command execution with untrusted input |
| Remediation | Changing code/config to fix a finding |
| Rescan | Running the analysis again to verify the fix |

### Semgrep in CI/CD

Runs automatically on push or pull request: scan changed code → report findings → fail a security gate if conditions are violated → feedback before merge.

> **Example (GitHub Actions sketch):**
> ```yaml
> name: semgrep
> on: [pull_request]
> jobs:
>   scan:
>     runs-on: ubuntu-latest
>     steps:
>       - uses: actions/checkout@v4
>       - run: pipx install semgrep
>       - run: semgrep scan --config auto --error .
> ```
> `--error` makes the job fail when findings exist. Check the Semgrep docs for current recommended options.

---

<a id="part-5"></a>

# Part 5: SonarQube

## 5.1 What It Is

A platform for **continuous code quality and security analysis**.

| Term | Meaning | Example |
|---|---|---|
| **Bug** | Code problem that may cause incorrect behavior | Dereferencing a variable that can be `null` |
| **Code Smell** | Maintainability problem | A 300-line function with copy-pasted blocks |
| **Vulnerability** | Security weakness that may be exploitable | SQL built by string concatenation |
| **Security Hotspot** | Code that **needs a security review**; not automatically a vulnerability | Use of a regex on user input, or a cookie being set |
| **Duplication** | Repeated code | Same validation logic copied in 5 files |

### Quality Gates

A **Quality Gate** checks project metrics against configured conditions. A project can be required to pass it before a pipeline stage continues.

> **Example gate:** "No new vulnerabilities, no new bugs, coverage on new code ≥ 80%." If any condition fails, the pipeline stops.

```mermaid
flowchart TD
    A["Code pushed"] --> B["SonarQube analysis"] --> C{"Quality Gate"}
    C -->|passed| D["Pipeline continues"]
    C -->|failed| E["Fix and push again"]
    E --> A
    classDef cRed fill:#ffebee,stroke:#c62828,color:#000
    classDef cGreen fill:#e8f5e9,stroke:#2e7d32,color:#000
    class D cGreen
    class E cRed
```

**Supported languages (per course):** C/C++, Java, C#, Python, PHP, JavaScript. Actual support depends on the SonarQube edition and version.

## 5.2 Installation (Course Demonstration, Windows)

```mermaid
flowchart TD
    A["Download"] --> B["Extract"] --> C["Edit sonar.properties"] --> D["Start server"] --> E["Open localhost:9000"] --> F["Login"] --> G["Change default password"]
```

| Item | Value |
|---|---|
| URL | `http://localhost:9000` |
| Demo credentials | `admin` / `admin` (**change immediately**) |
| Config file | `conf/sonar.properties` |
| Start (Windows) | `StartSonar.bat` |
| Optional service | `SonarService.bat install` |

> Starting in the foreground means closing the process stops the server.

**Port distinction**

- `9000`: SonarQube **web interface**
- The course mentions the *embedded* database port changing `9092` → `9099`. This is **not** the same as an external PostgreSQL configuration.

## 5.3 Prerequisites (Course-Specific)

| Area | Course notes |
|---|---|
| OS | 64-bit Windows, Linux, or macOS |
| Hardware | Adequate RAM and CPU; SSD recommended |
| Java | Java 17 for the server; Java 11 or 17 for the scanner |
| Database | PostgreSQL 11–15, Microsoft SQL Server, Oracle |
| Other | UTF-8 support, DB drivers, fonts, supported browser |

> **Version warning:** requirements change between releases. Always check the documentation for the exact SonarQube version you install.

---

<a id="part-6"></a>

# Part 6: Application Vulnerabilities and OWASP Top 10

## 6.1 Application Security and the CIA Triad

Application Security protects software from vulnerabilities and attacks across design, development, deployment, and maintenance. It protects the **CIA Triad**:

| | Meaning | Example of a violation |
|---|---|---|
| **C**onfidentiality | Only authorized people see data | Customer emails leaked |
| **I**ntegrity | Data is not altered improperly | Attacker changes an order price |
| **A**vailability | System is usable when needed | DDoS takes the shop offline |

## 6.2 Elements of Application Security Risk

| Element | Meaning | Example |
|---|---|---|
| Threat Agent | Who/what may cause harm | External attacker, malicious insider, bot |
| Attack Vector | Path to the weakness | API, login endpoint, malicious input |
| Security Weakness | Flaw in the app | Missing validation, weak authentication |
| Security Controls | Measures that reduce risk | Access control, encryption, rate limiting |
| Exploitation | Successful use of a weakness | Unauthorized access |
| Technical Assets | Resources affected | Data, business logic, infrastructure |
| Business Impact | Result | Data breach, downtime, financial loss |

```mermaid
flowchart TD
    A["Threat agent"] --> B["Attack vector"] --> C["Security weakness"] --> D{"Controls effective?"}
    D -->|yes| E["Attack prevented"]
    D -->|no| F["Exploitation"]
    F --> G["Assets affected"] --> H["Business impact"]
    classDef cRed fill:#ffebee,stroke:#c62828,color:#000
    classDef cGreen fill:#e8f5e9,stroke:#2e7d32,color:#000
    class E cGreen
    class F,G,H cRed
```

> **Key idea:** risk is not just "a vulnerability exists". Risk = a threat *can* exploit a weakness **and** controls are insufficient.

## 6.3 Where Vulnerabilities Come From

Most are **unintentional** and appear during ordinary development.

| Source | Examples |
|---|---|
| **Design** | Trusting user input, unsafe assumptions, abusable workflows, missing security requirements |
| **Coding** | Missing validation, insecure logic, unsafe functions, incorrect access checks |
| **Configuration / Deployment** | Debug mode in production, exposed internal services, insecure defaults, excessive permissions |
| **Third-party components** | Outdated libraries, vulnerable frameworks, unmaintained dependencies |

Extra risk sources in modern apps:

| Risk source | Example |
|---|---|
| **Overexposed features** | An internal `/metrics` API accidentally reachable from the internet |
| **Implicit trust** | Service B trusts any request from service A without validating it |
| **Unexpected usage paths** | Attacker skips step 2 of checkout by calling step 3's URL directly |
| **Controls falling behind** | New "export to CSV" feature added, but no access check was added to it |

### Broad Categories

| Category | Description | Example |
|---|---|---|
| Input and Injection Flaws | Untrusted input processed unsafely | SQL injection |
| AuthN / AuthZ Flaws | Weak identity or access decisions | Reaching admin functionality via manipulated requests |
| Configuration / Deployment Flaws | Insecure settings | Public cloud storage, default credentials |
| Dependency / Supply Chain Flaws | Third-party components bring risk | Vulnerable open-source library |

### Typical Attacker Flow

```mermaid
flowchart TD
    A["Find exposed input"] --> B["Craft malicious input"] --> C["Exploit weak checks"] --> D["Unauthorized access or data leak"]
```

> **Key insight:** many successful attacks exploit simple logic mistakes and overlooked assumptions, not advanced techniques.

## 6.4 OWASP Top 10

An **awareness document** listing major categories of web application security risk, organized by security impact rather than by technology or language.

> **Terminology note:** category names change between OWASP editions. This list keeps the wording used in the course material.

| # | Category | Meaning | Example | Typical defense |
|---|---|---|---|---|
| 1 | **Broken Access Control** | Users act or read beyond their permissions | Changing `/orders/1052` to `/orders/1053` shows another customer's order | Server-side ownership checks, deny by default |
| 2 | **Security Misconfiguration** | Insecure settings | Admin console exposed without authentication | Hardened defaults, config scanning |
| 3 | **Software Supply Chain Failures** | Risk from compromised/vulnerable components and delivery processes | A compromised package injects malicious code | SCA, verification, integrity checks |
| 4 | **Cryptographic Failures** | Sensitive data not adequately protected | Plaintext passwords, weak hashing | Strong hashing (e.g. bcrypt/Argon2), TLS, encrypted storage |
| 5 | **Injection** | Untrusted input changes a command/query | SQL injection in product search | Parameterized queries, input validation |
| 6 | **Insecure Design** | Security missing from requirements/architecture | Password reset with no verification or rate limiting | Threat modeling, secure design patterns |
| 7 | **Authentication Failures** | Weak identity verification or sessions | Unlimited login attempts | MFA, lockout/rate limiting, secure sessions |
| 8 | **Software or Data Integrity Failures** | Software/data accepted without integrity checks | Update downloaded without verifying its signature | Signatures, checksums, trusted sources |
| 9 | **Security Logging and Alerting Failures** | Security events not recorded/monitored | Repeated failed logins go unnoticed | Central logging, alerts |
| 10 | **Mishandling of Exceptional Conditions** | Errors handled insecurely | Detailed stack trace shown to users | Generic error pages, log details server-side |

## 6.5 Applying OWASP to an Online Retail Application

```mermaid
flowchart LR
    A["User"] --> B["Web app"] --> C["App logic"] --> D["Database"] --> E["Response"]
```

At each step the app makes decisions about identity, authorization, input handling, and access to internal resources.

### Scenario 1: Accessing Another User's Order → Broken Access Control

```text
/orders/1052   → the user's own order
/orders/1053   → someone else's order (should be denied!)
```

If the app doesn't check ownership, it is **Broken Access Control**.

| | Question it answers |
|---|---|
| **Authentication** | *Who are you?* |
| **Authorization** | *What are you allowed to do or access?* |

An app must verify **both**.

```python
# Vulnerable: trusts the ID in the URL
order = db.get_order(order_id)

# Safer: also checks ownership
order = db.get_order(order_id)
if order.owner_id != current_user.id:
    abort(403)
```

### Scenario 2: Unsafe Product Search → Injection (SQLi)

```python
# Vulnerable: string concatenation
query = "SELECT * FROM products WHERE name = '" + term + "'"
# term = ' OR '1'='1   → returns every product

# Safer: parameterized query
cursor.execute("SELECT * FROM products WHERE name = %s", (term,))
```

### Scenario 3: Sensitive Data Protection → Cryptographic Failures

```text
Customer → Network → Application → Data Storage
```

Encrypting data **in transit** (HTTPS) is not enough if it is stored insecurely (e.g. plaintext passwords in the database).

### Scenario 4: Password Reset → Insecure Design

A reset feature that allows unlimited attempts, weak identity verification, and no protection against automation is a **design** problem. Controls must be planned in requirements and architecture, not only added during coding.

> **Fix at design level:** single-use expiring token, rate limit per account and IP, generic response ("If the email exists, we sent a link").

### Scenario 5: Exposed Admin Interface → Security Misconfiguration

Unnecessary features, detailed errors, default credentials, or insecure config on an admin interface are classic misconfigurations.

### Scenario 6: Vulnerable Dependencies → Supply Chain / Third-Party Risk

An outdated library can introduce a weakness into the whole application (see [Part 7](#part-7)).

### Multi-Category Incidents

One incident can involve several categories:

```mermaid
flowchart TD
    A["Weak authentication"] --> B["Unauthorized account access"] --> C["Broken access control"] --> D["Sensitive data disclosed"]
    classDef cRed fill:#ffebee,stroke:#c62828,color:#000
    class A,B,C,D cRed
```

### Practical OWASP Assessment Process

```mermaid
flowchart TD
    A["Observe behavior"] --> B["Identify weakness"] --> C["Map to OWASP category"] --> D["Assess impact"] --> E["Choose response"]
```

---

<a id="part-7"></a>

# Part 7: Software Composition Analysis (SCA) and Open-Source Risk

## 7.1 What SCA Does

Modern apps rarely contain only code written by their own developers. **SCA** identifies security and compliance risks in third-party and open-source components.

**It can identify:** known vulnerabilities, outdated dependencies, vulnerable **transitive** dependencies, license/compliance risks, some supply chain risks.

### Direct vs. Transitive Dependencies

| Type | Meaning |
|---|---|
| **Direct** | A package your team explicitly added |
| **Transitive** | A package pulled in indirectly because another dependency needs it |

```mermaid
flowchart TD
    A["Your application"] --> B["Framework A: direct"]
    B --> C["Library B: transitive"]
    C --> D["Component C: vulnerable"]
    classDef cBlue fill:#e3f2fd,stroke:#1565c0,color:#000
    classDef cRed fill:#ffebee,stroke:#c62828,color:#000
    classDef cOrange fill:#fff3e0,stroke:#ef6c00,color:#000
    class B cBlue
    class C cOrange
    class D cRed
```

> **Example:** you add `spring-boot-starter-web` (direct). It brings dozens of libraries (transitive). A CVE in one of them affects your app even though you never wrote its name in your `pom.xml`.

| Tool | Purpose |
|---|---|
| OWASP Dependency-Check | Finds dependencies possibly associated with known vulnerabilities |
| Snyk | Scans dependencies, gives remediation guidance |
| Dependabot | Detects outdated deps, opens update PRs |
| WhiteSource / Mend | Composition and open-source risk management |
| Trivy | Scans images, filesystems, repos for vulnerabilities and misconfigurations |

```mermaid
flowchart TD
    A["Project dependencies"] --> B["Component discovery"] --> C["Vulnerability matching"] --> D["Findings"] --> E["Fix"] --> F["Rescan"]
```

## 7.2 Open-Source Software (OSS) Risks

OSS speeds up development but you **inherit the risks** of every component and its dependencies.

> The course mentions that OSS may be roughly **70–90%** of an application's codebase. That is a course-provided estimate, not a universal number.

| Risk | Meaning | Example |
|---|---|---|
| **Known vulnerabilities** | Publicly disclosed (often with a CVE); your version lacks the fix | Using `commons-collections 3.2.1` |
| **Outdated / unmaintained** | No more updates or fixes | A library whose last release was 6 years ago |
| **Transitive dependencies** | Hidden components you may not know about | A vulnerable library 3 levels deep |
| **Insecure defaults** | Unsafe out-of-the-box settings | Debug mode or weak auth enabled by default |

**Why they are hard to detect:** developers may not know every dependency; one package pulls in many others; one vulnerable library can affect many services; vulnerabilities may be disclosed *after* deployment; teams may lack SCA tooling.

### Real-World Example: Log4Shell

A vulnerability in **Log4j**, a widely used logging library, affected a huge number of organizations. It showed the importance of:

- Knowing which components you use
- Identifying affected versions quickly
- Monitoring vulnerability disclosures
- Updating or mitigating vulnerable components

**Business impact:** outages, customer data exposure, security incidents, compliance issues, financial and reputational damage.

> **OSS security is continuous.** A scan done once cannot guarantee the app stays secure.
>
> **You cannot secure what you cannot see.**

---

<a id="part-8"></a>

# Part 8: Software Supply Chain Security

## 8.1 Overview

The **software supply chain** is everything involved in building, packaging, and delivering software.

```mermaid
flowchart TD
    A["Source code"] --> B["Dependencies"] --> C["Build tools"] --> D["CI/CD"] --> E["Artifacts"] --> F["Deployment"]
```

| Component | Examples | Role |
|---|---|---|
| Source repositories | GitHub, GitLab | Store source code |
| Package registries | npm, PyPI, Maven Central | Distribute packages |
| Build tools | Maven, Gradle, npm | Build and package software |
| CI/CD systems | Jenkins, GitHub Actions | Automate delivery |
| Artifact repositories | Nexus, JFrog Artifactory | Store build artifacts |
| Deployment environments | AWS, Kubernetes | Run the software |

> npm is both a package manager and part of JavaScript build workflows.

## 8.2 Supply Chain Threats

| Threat | Meaning | Example |
|---|---|---|
| **Compromised dependencies** | Malicious code introduced into a package | A maintainer account is hijacked and a poisoned version is published |
| **Malicious uploads / typosquatting** | Look-alike package names | Installing `reqeusts` instead of `requests` |
| **Compromised build pipelines** | CI/CD is breached, code injected during build | A malicious step added to a pipeline file |
| **Tampered / unsigned artifacts** | Artifact modified before deployment | A Docker image replaced in the registry, with no signature check to catch it |

**Why it matters**

- One compromised component can affect **many** users
- A malicious dependency may behave normally during testing and activate later
- A package from a known registry is **not automatically safe**
- Attackers target **trust relationships**, not just your source code

## 8.3 Three Supply Chain Security Pillars

| Pillar | Meaning | Example |
|---|---|---|
| **Verification** | Components come from trusted, authenticated sources | Use a private registry/allowlist; verify package publishers |
| **Integrity** | Artifacts are not altered in build or delivery | Sign images; verify checksums |
| **Traceability** | Know where components came from and how software was built | Generate and store an **SBOM** for every release |

**Goal:** secure every stage from source code to production.

---

<a id="part-9"></a>

# Part 9: OWASP Dependency-Check

## 9.1 Tool Overview

An open-source **SCA** tool in the OWASP ecosystem. It identifies third-party dependencies **possibly associated with publicly disclosed vulnerabilities**. It looks at external components, **not** vulnerabilities in your custom source code.

```mermaid
flowchart TD
    A["Discover dependencies"] --> B["Collect evidence"] --> C["Match known vulnerabilities"] --> D["Generate report"]
```

### CVE

**CVE = Common Vulnerabilities and Exposures**: standardized identifiers for publicly disclosed vulnerabilities, for example `CVE-2015-7501`.

A report may include: dependency name, installed version, CVE ID, severity, description, references, remediation guidance.

### Understanding Findings

> A reported CVE does **not** automatically prove the app is exploitable.

Why it needs investigation: component identification can be ambiguous; it may be a false positive; the vulnerable functionality may be unused; application context changes the real risk.

> **Example:** a CVE affects a library's XML parser, but your app never parses XML from users. The real risk is much lower, yet you should still track it and upgrade when practical.

### Limitations

- False positives may occur
- Component identification may be ambiguous
- Brand-new vulnerabilities may not yet be in databases
- A clean report does not guarantee every dependency is safe
- It does not replace source-code analysis or runtime testing

### Possible Remediation Actions

Update the dependency · replace with a safer alternative · remove unnecessary dependencies · investigate transitive paths · apply temporary mitigations · document and track accepted risk.

## 9.2 Lab: Dependency-Check with Docker and Maven

**Objective:** scan a Maven project containing an intentionally outdated dependency to practice discovery, identification, reporting, updating, and rescanning.

**Prerequisites:** Ubuntu/Linux, working Docker, basic CLI skills, a Maven project, internet access for vulnerability database updates.

### Directory Structure

```text
workspace/
├── app/        # Maven project with pom.xml
├── data/       # vulnerability database (reused between scans)
└── reports/    # generated reports
```

### Step 1: Create a Vulnerable Maven Project

The lab uses `commons-collections:commons-collections:3.2.1`.

```xml
<!-- app/pom.xml (dependency section) -->
<dependencies>
  <dependency>
    <groupId>commons-collections</groupId>
    <artifactId>commons-collections</artifactId>
    <version>3.2.1</version>   <!-- intentionally outdated -->
  </dependency>
</dependencies>
```

### Step 2: Run Dependency-Check in Docker

Mount three directories: `app/` (what to scan), `data/` (persist the vulnerability DB), `reports/` (output).

> **Illustrative command.** The exact image name, options, and analyzer settings depend on the Dependency-Check release, so check the official docs before running.
> ```bash
> docker run --rm \
>   -v "$(pwd)/app:/src" \
>   -v "$(pwd)/data:/usr/share/dependency-check/data" \
>   -v "$(pwd)/reports:/report" \
>   owasp/dependency-check \
>   --scan /src \
>   --project "demo-app" \
>   --format HTML \
>   --out /report
> ```
> The course also mentions disabling the OSS Index analyzer and setting an NVD API delay for the local demo. Those are lab-specific settings.

### Step 3: The Vulnerability Database

The first scan is slow because vulnerability data must be downloaded. Later scans reuse it through the mounted `data/` directory.

> **Do not skip the initial database update.** An empty or incomplete database causes incomplete results and **missed findings**.

### Step 4: Inspect the HTML Report

```bash
cd reports
python3 -m http.server 8000     # then open http://localhost:8000 in a browser
```

Review: vulnerable component, installed version, severity, CVE identifiers, descriptions, remediation recommendations.

### Step 5: Update the Dependency

Change `3.2.1` → `3.2.2` in `pom.xml`. Then: stop the report web server, save `pom.xml`, rerun Dependency-Check with the **same** `data/` directory, and inspect the new report.

> Do not assume 3.2.2 removes every risk. **Review the new report** and verify the actual findings.

```mermaid
flowchart TD
    A["Create Maven project"] --> B["Add outdated dependency"] --> C["Run Dependency-Check"] --> D["Download or reuse database"] --> E["Generate HTML report"] --> F["Review findings"] --> G["Update dependency"] --> H["Rescan"] --> I["Verify results"]
```

### Transcript Correction: Trivy Is a Separate Demonstration

The last paragraph of the original transcript switches to **Trivy**: installing it, scanning a project with an outdated Log4j dependency, filtering HIGH/CRITICAL findings, and optionally saving a report. This is a **separate workflow**, not part of the Dependency-Check Docker lab. They are different tools even though both help find known vulnerabilities.

> **Illustrative Trivy commands (check current docs):**
> ```bash
> trivy fs --severity HIGH,CRITICAL .
> trivy fs --severity HIGH,CRITICAL --format json --output trivy-report.json .
> ```

---

<a id="part-10"></a>

# Part 10: From Discovery to Remediation

Understanding the dependency tree is essential for effective vulnerability management.

```mermaid
flowchart TD
    A["Application"] --> B["Direct dependencies"] --> C["Transitive dependencies"] --> D["Underlying components"] --> E["Known vulnerabilities"]
```

**Discovery reveals:** component names, installed versions, direct vs. transitive relationship, known vulnerabilities, CVE IDs, possible fixed versions.

## The 5-Step Remediation Workflow

```mermaid
flowchart TD
    A["Discover"] --> B["Investigate"] --> C["Assess"] --> D["Remediate"] --> E["Verify"]
    E -.->|new CVE later| A
```

| Step | What to do | Example |
|---|---|---|
| **1. Discover** | Identify dependencies and match them to known vulnerabilities | Scanner reports `log4j-core 2.14.1` |
| **2. Investigate** | Direct or transitive? Which parent brought it in? | `mvn dependency:tree` shows it comes via Framework A |
| **3. Assess** | Severity, details, is the function used, exposure and context | Internet-facing service + CRITICAL severity = urgent |
| **4. Remediate** | Upgrade, replace, remove, update parent, override transitive version, temporary mitigation, or document risk acceptance | Bump the version in `pom.xml` |
| **5. Verify** | Rebuild, rescan, confirm it's gone (or understand why it remains), check for other paths | Rescan shows no `log4j` finding |

## Different Findings, Different Responses

| Situation | Possible response |
|---|---|
| Direct dependency is vulnerable and an update exists | Upgrade it |
| Transitive dependency is vulnerable | Update the parent or adjust the dependency path |
| Dependency is unused | Remove it |
| Update causes compatibility problems | Evaluate alternatives, apply temporary mitigation |
| No immediate fix exists | Track the risk and document the mitigation or acceptance decision |

## Transitive Dependencies: Special Handling

If Framework A → Library B → Component C, and C is vulnerable:

1. Identify which parent introduces it
2. Check if a newer parent version exists
3. Consider an approved version override if appropriate
4. Rebuild
5. Rescan the **complete** dependency tree

> **Maven example: forcing a safer version of a transitive dependency**
> ```xml
> <dependencyManagement>
>   <dependencies>
>     <dependency>
>       <groupId>org.example</groupId>
>       <artifactId>component-c</artifactId>
>       <version>2.0.1</version>  <!-- patched version -->
>     </dependency>
>   </dependencies>
> </dependencyManagement>
> ```
> Always test for compatibility after an override.

> **Changing a version number alone is not evidence of remediation.** Rebuild and rescan.

## Continuous Dependency Management

A dependency that was safe at release can become vulnerable later when a new CVE is disclosed. So: repeat scans, monitor disclosures, track affected versions, update regularly, and verify after every change.

---

<a id="part-11"></a>

# Part 11: Practice Project: Secure SDLC

> **Project type:** proposed learning exercise. It does **not** imply the project has already been completed.

**Scenario:** a web application uses many open-source dependencies. Security was mostly considered near the end of development. Concerns: insecure coding practices, application vulnerabilities, outdated third-party dependencies.

**Objective:** apply DevSecOps and Secure SDLC practices to find and address risks **before release**.

```mermaid
flowchart TD
    A["Secure SDLC review"] --> B["Source code analysis"] --> C["Dependency analysis"] --> D["Security review"] --> E["Fix and verify"]
```

**Prerequisites:** Ubuntu/Linux, Git, a sample web app, basic CLI skills, familiarity with Secure SDLC and DevOps concepts.

### Task 1: Review the Application Through Secure SDLC

- Review the development phases and decide where security fits
- Apply shift-left principles
- Decide where SAST, DAST, and dependency analysis run
- Document a proposed secure workflow

### Task 2: Analyze the Source Code

1. Run static analysis → 2. Review findings → 3. Identify insecure patterns → 4. Map selected findings to OWASP risks → 5. Remediate selected issues → 6. Rescan → 7. Verify

### Task 3: Assess Third-Party Dependencies

1. Discover dependencies → 2. Identify direct vs. transitive → 3. Run an SCA scan → 4. Review CVEs → 5. Assess affected versions → 6. Update or otherwise address selected dependencies → 7. Rescan → 8. Summarize security status

### Expected Outcomes

Apply DevSecOps principles · integrate security into the Secure SDLC · pick security activities per stage · analyze code for weaknesses · map findings to OWASP · identify vulnerable dependencies · recommend remediation · verify fixes.

### Deliverables

1. Secure SDLC workflow documentation
2. SAST findings and selected analysis
3. Dependency vulnerability scan results
4. Evidence of remediation and verification
5. A **200–300 word summary**: identified risks, security improvements, remediation actions, final security status

### Completion Criteria

The app is reviewed with Secure SDLC principles; source code is analyzed; dependencies are assessed; selected findings are investigated; remediation is demonstrated where possible; verification evidence is collected.

---

<a id="part-12"></a>

# Part 12: Consolidated Revision

## 12.1 Cheat Sheet: Concept / Tool Map

| Concept / Tool | Protects or evaluates | When used |
|---|---|---|
| DevSecOps | Security across dev and ops | Throughout the lifecycle |
| Secure SDLC | Security activities per phase | Planning → maintenance |
| Shift-Left | Earlier detection of weaknesses | Early phases and beyond |
| Security as Code | Policies and controls | Development and CI/CD |
| Automation | Repeatable checks | CI/CD and operations |
| SAST | Your source-code weaknesses | Development and build |
| DAST | Running application behavior | Testing and pre-release |
| SCA | Third-party dependencies | Development, build, maintenance |
| Semgrep | Rule-based code analysis | Development and CI/CD |
| SonarQube | Code quality + security | Development and CI/CD |
| OWASP Dependency-Check | Known vulnerabilities in dependencies | Build and dependency review |
| Trivy | Vulnerabilities and misconfigurations in supported targets | Build, CI/CD, operations |
| OWASP Top 10 | Awareness of major risk categories | Design, review, assessment |

## 12.2 Terminology

| Term | Definition |
|---|---|
| DevSecOps | Integrating security into development and operations |
| SDLC | Software Development Life Cycle |
| Secure SDLC | SDLC with security in every phase |
| Shift-Left | Moving security activities earlier |
| Security as Code | Defining security controls and policies in code |
| CI/CD | Continuous Integration and Continuous Delivery/Deployment |
| SAST / DAST / SCA | Static / Dynamic Application Security Testing / Software Composition Analysis |
| OSS | Open-Source Software |
| CVE | Common Vulnerabilities and Exposures |
| CIA Triad | Confidentiality, Integrity, Availability |
| Direct Dependency | Explicitly added by the project |
| Transitive Dependency | Introduced indirectly by another dependency |
| Security Hotspot | Code needing security review, not necessarily a confirmed vulnerability |
| Quality Gate | Conditions used to evaluate project quality or security |
| Artifact | Build output (JAR, binary, Docker image) |
| Software Supply Chain | Components and processes used to build and deliver software |
| Remediation | Actions taken to address a finding |
| False Positive | A reported finding that is not a relevant issue |
| Threat Modeling | Identifying threats and attack paths during design |
| SBOM | Software Bill of Materials: inventory of components and dependencies |

## 12.3 Final DevSecOps Security Workflow

```mermaid
flowchart TD
    A["Planning"] --> B["Threat modeling"] --> C["Secure coding"] --> D["SAST"] --> E["SCA"] --> F["Review findings"] --> G["Remediation"] --> H["Build and package"] --> I["DAST"] --> J["Supply chain checks"] --> K["Secure deployment"] --> L["Monitoring"] --> M["Feedback"]
    M -.-> B
    classDef cBlue fill:#e3f2fd,stroke:#1565c0,color:#000
    classDef cRed fill:#ffebee,stroke:#c62828,color:#000
    classDef cGreen fill:#e8f5e9,stroke:#2e7d32,color:#000
    classDef cOrange fill:#fff3e0,stroke:#ef6c00,color:#000
    class A,B,C cBlue
    class D,E,F,G cRed
    class H,I,J cOrange
    class K,L,M cGreen
```

## 12.4 Self-Check Questions

Try answering before expanding the hint.

<details><summary>1. What is the difference between SAST and DAST?</summary>
SAST inspects code without running the app (white-box); DAST tests the running app from outside (black-box).
</details>

<details><summary>2. Is a Security Hotspot the same as a Vulnerability?</summary>
No. A hotspot is code that needs a security review; a vulnerability is a confirmed, exploitable weakness.
</details>

<details><summary>3. Why might a Dependency-Check report show a CVE that isn't exploitable in your app?</summary>
Component identification can be ambiguous, it could be a false positive, or the vulnerable functionality might not be used.
</details>

<details><summary>4. A transitive dependency is vulnerable. What do you do?</summary>
Find the parent that brings it in, check for a newer parent version, consider an approved version override, rebuild, and rescan the full tree.
</details>

<details><summary>5. Name the three supply chain security pillars.</summary>
Verification, Integrity, Traceability.
</details>

<details><summary>6. Why isn't a clean scan proof of security?</summary>
It only means the configured rules or known-vulnerability data matched nothing. Unknown issues, runtime flaws, and new CVEs can still exist.
</details>

---

## Final Key Takeaways

1. Security is a shared responsibility across development, security, and operations.
2. Secure SDLC integrates security into every phase.
3. Shift-Left finds issues earlier, but security must continue after deployment.
4. Security as Code and automation make controls consistent and repeatable.
5. SAST analyzes code without running it; DAST tests the running app; SCA covers third-party components.
6. Semgrep gives rule-based static analysis; SonarQube combines code quality and security.
7. OWASP Top 10 helps organize major application security risks.
8. Open-source dependencies bring security, operational, and compliance risks.
9. Supply chain security covers source, dependencies, build systems, artifacts, and deployment.
10. Dependency remediation means investigate, update, rebuild, and rescan.
11. A clean scan does not guarantee security.
12. Security is continuous, from planning to production monitoring.

> **Core principle:** Build security into the software lifecycle, automate what can be automated, investigate findings carefully, and continuously verify that security controls remain effective.

---

<a id="part-13"></a>

# Part 13: Practice MCQs

Test yourself on the whole file. Pick an answer in your head, then click **Show answer** to check it.

**Q1. Which statement best describes a core DevSecOps principle?**

- A) Security is a shared responsibility across development, security, and operations.
- B) Only the security team is responsible for security.
- C) Security testing should be done manually to be reliable.
- D) Security checks should happen only right before release.

<details>
<summary>Show answer</summary>

**A) Security is a shared responsibility across development, security, and operations.**

DevSecOps makes security continuous and shared, not a final checkpoint owned by one team.

</details>

**Q2. What does Shift-Left mean?**

- A) Moving security checks to after deployment.
- B) Running all security checks only at the start of the project.
- C) Moving security activities earlier in the lifecycle, while still continuing them through production.
- D) Replacing human review with automation.

<details>
<summary>Show answer</summary>

**C) Moving security activities earlier in the lifecycle, while still continuing them through production.**

Shift-left does not mean 'only at the beginning'. Monitoring in production is still required.

</details>

**Q3. What is Security as Code?**

- A) Writing security documents in a wiki.
- B) Hiding source code from attackers.
- C) Encrypting the source code repository.
- D) Defining security policies and controls in code so they can be versioned, reviewed, and tested.

<details>
<summary>Show answer</summary>

**D) Defining security policies and controls in code so they can be versioned, reviewed, and tested.**

Policies in Git get pull-request review, automated tests, and reuse across environments.

</details>

**Q4. Which tool is designed to scan Infrastructure as Code for misconfigurations?**

- A) Bandit
- B) Nikto
- C) Checkov
- D) OWASP ZAP

<details>
<summary>Show answer</summary>

**C) Checkov**

Checkov (like tfsec for Terraform) scans IaC. ZAP and Nikto test running apps; Bandit scans Python code.

</details>

**Q5. In which SDLC phase is threat modeling mainly performed?**

- A) Deployment
- B) Testing only
- C) Design
- D) Maintenance

<details>
<summary>Show answer</summary>

**C) Design**

Threat modeling identifies trust boundaries and attack paths while the architecture is being designed.

</details>

**Q6. SAST is commonly called which type of testing?**

- A) Load testing
- B) Penetration testing
- C) White-Box testing
- D) Black-Box testing

<details>
<summary>Show answer</summary>

**C) White-Box testing**

SAST examines internal code. DAST is the Black-Box one.

</details>

**Q7. Which approach can find reflected XSS in a running web app without access to its source code?**

- A) Code review of the pom.xml
- B) DAST
- C) SCA
- D) SAST

<details>
<summary>Show answer</summary>

**B) DAST**

DAST sends requests to the running app and analyzes responses.

</details>

**Q8. Which issue is SAST generally LEAST able to detect reliably?**

- A) Hardcoded credentials in source
- B) SQL injection patterns in code
- C) Use of unsafe functions
- D) Problems that only appear at runtime or from deployment configuration

<details>
<summary>Show answer</summary>

**D) Problems that only appear at runtime or from deployment configuration**

SAST does not run the app, so runtime and configuration issues can be missed.

</details>

**Q9. What does SCA focus on?**

- A) Third-party and open-source components and their known risks
- B) Employee access to the CI server
- C) Only the custom code written by your team
- D) Network traffic between users and servers

<details>
<summary>Show answer</summary>

**A) Third-party and open-source components and their known risks**

SCA inventories dependencies and matches them to known vulnerabilities and license risks.

</details>

**Q10. How does Semgrep find issues?**

- A) By running the application and fuzzing inputs
- B) By matching source code against rules that describe suspicious patterns
- C) By decrypting binaries at runtime
- D) By scanning container registries

<details>
<summary>Show answer</summary>

**B) By matching source code against rules that describe suspicious patterns**

Semgrep is a rule-based static analysis tool.

</details>

**Q11. Why is subprocess.run(["cat", filename]) with an allowlist safer than os.system(user_input)?**

- A) It avoids shell interpretation and restricts input to expected values, though careful design is still needed.
- B) It runs the command in a sandbox automatically.
- C) It encrypts the command before running it.
- D) It makes command injection impossible in every case.

<details>
<summary>Show answer</summary>

**A) It avoids shell interpretation and restricts input to expected values, though careful design is still needed.**

Avoiding the shell reduces risk, but validation and allowlisting are still necessary.

</details>

**Q12. What does `semgrep scan --config auto .` do?**

- A) Scans the current directory using an automatically selected rule set
- B) Scans only the last commit
- C) Installs Semgrep
- D) Runs a DAST scan on localhost

<details>
<summary>Show answer</summary>

**A) Scans the current directory using an automatically selected rule set**

`.` is the current directory and `--config auto` picks appropriate rules.

</details>

**Q13. In SonarQube, what is a Security Hotspot?**

- A) A confirmed, exploitable vulnerability
- B) Code that requires a security review and is not automatically a confirmed vulnerability
- C) A failed unit test
- D) A duplicated block of code

<details>
<summary>Show answer</summary>

**B) Code that requires a security review and is not automatically a confirmed vulnerability**

A hotspot asks a human to decide whether the code is safe in context.

</details>

**Q14. What is a SonarQube Quality Gate?**

- A) A firewall rule for the SonarQube server
- B) A set of conditions the project must meet, such as no new vulnerabilities, before it passes
- C) A plugin that fixes bugs automatically
- D) A login page for the web interface

<details>
<summary>Show answer</summary>

**B) A set of conditions the project must meet, such as no new vulnerabilities, before it passes**

Quality Gates enforce code-quality and security expectations in the pipeline.

</details>

**Q15. Which port serves the SonarQube web interface in the course demonstration?**

- A) 9099
- B) 9000
- C) 9092
- D) 8443

<details>
<summary>Show answer</summary>

**B) 9000**

9000 is the web UI. 9092/9099 relate to the embedded database port mentioned in the course.

</details>

**Q16. An attacker changes the price of an item in an order request. Which CIA property is violated?**

- A) Integrity
- B) Availability
- C) Confidentiality
- D) Authentication

<details>
<summary>Show answer</summary>

**A) Integrity**

Unauthorized modification of data violates integrity.

</details>

**Q17. When does application security risk actually exist?**

- A) Only when the app is on the public internet
- B) When a threat can exploit a weakness and the security controls are insufficient
- C) Only after a breach has been reported
- D) Whenever any vulnerability exists in the code

<details>
<summary>Show answer</summary>

**B) When a threat can exploit a weakness and the security controls are insufficient**

Risk is the combination of threat, weakness, and ineffective controls, with business impact as the result.

</details>

**Q18. A user changes /orders/1052 to /orders/1053 and sees another customer's order. Which OWASP category?**

- A) Injection
- B) Cryptographic Failures
- C) Broken Access Control
- D) Security Misconfiguration

<details>
<summary>Show answer</summary>

**C) Broken Access Control**

The app authenticated the user but failed to authorize access to that order.

</details>

**Q19. What is the correct defense against SQL injection in a product search?**

- A) Hiding the search box from unauthenticated users
- B) Using string concatenation with quotes escaped by hand
- C) Changing the database port
- D) Parameterized queries

<details>
<summary>Show answer</summary>

**D) Parameterized queries**

Parameterized queries keep input as data, so it cannot change the query's meaning.

</details>

**Q20. A password-reset feature allows unlimited attempts with weak verification. Which category fits best?**

- A) Software Supply Chain Failures
- B) Software or Data Integrity Failures
- C) Insecure Design
- D) Mishandling of Exceptional Conditions

<details>
<summary>Show answer</summary>

**C) Insecure Design**

The flaw is in the design and requirements, not a single coding bug.

</details>

**Q21. Users see detailed stack traces when an error occurs. Which category?**

- A) Authentication Failures
- B) Broken Access Control
- C) Mishandling of Exceptional Conditions
- D) Insecure Design

<details>
<summary>Show answer</summary>

**C) Mishandling of Exceptional Conditions**

Errors should show generic messages to users and keep details in server-side logs.

</details>

**Q22. An application installs an update without verifying its digital signature. Which category?**

- A) Security Logging and Alerting Failures
- B) Software or Data Integrity Failures
- C) Cryptographic Failures
- D) Injection

<details>
<summary>Show answer</summary>

**B) Software or Data Integrity Failures**

Software accepted without integrity verification is an integrity failure.

</details>

**Q23. Repeated failed login attempts are never detected or alerted on. Which category?**

- A) Broken Access Control
- B) Security Logging and Alerting Failures
- C) Injection
- D) Security Misconfiguration

<details>
<summary>Show answer</summary>

**B) Security Logging and Alerting Failures**

Important security events must be recorded and monitored.

</details>

**Q24. What is a transitive dependency?**

- A) A package brought in indirectly because another dependency needs it
- B) A package your team explicitly added to pom.xml
- C) A dependency that is only used in tests
- D) A package with no known vulnerabilities

<details>
<summary>Show answer</summary>

**A) A package brought in indirectly because another dependency needs it**

A vulnerable transitive dependency can still affect your app even if you never named it.

</details>

**Q25. What is the main lesson of Log4Shell?**

- A) Logging libraries should never be used.
- B) Only closed-source libraries are safe.
- C) Vulnerabilities are always found before release.
- D) You must know which components you use so you can quickly find and fix affected versions.

<details>
<summary>Show answer</summary>

**D) You must know which components you use so you can quickly find and fix affected versions.**

You cannot secure what you cannot see.

</details>

**Q26. What is typosquatting?**

- A) Publishing a package with a name similar to a legitimate one so developers install it by mistake
- B) Encrypting a package with a typo-proof key
- C) Renaming a repository after a security incident
- D) Caching packages on a local mirror

<details>
<summary>Show answer</summary>

**A) Publishing a package with a name similar to a legitimate one so developers install it by mistake**

Example: installing a look-alike name instead of the real package.

</details>

**Q27. Which are the three supply chain security pillars?**

- A) Detection, Response, Recovery
- B) Authentication, Authorization, Accounting
- C) Confidentiality, Integrity, Availability
- D) Verification, Integrity, Traceability

<details>
<summary>Show answer</summary>

**D) Verification, Integrity, Traceability**

Verify sources, protect integrity of artifacts, and trace how software was built (for example with an SBOM).

</details>

**Q28. Why should you not skip the initial vulnerability database update in the Dependency-Check lab?**

- A) The scanner will refuse to start.
- B) The Maven build will fail.
- C) The report will be encrypted.
- D) An empty or incomplete database causes incomplete results and missed findings.

<details>
<summary>Show answer</summary>

**D) An empty or incomplete database causes incomplete results and missed findings.**

The data/ directory is mounted so the database can be reused on later scans.

</details>

**Q29. Why does a CVE in a Dependency-Check report not automatically mean your app is exploitable?**

- A) CVE IDs are randomly generated.
- B) Dependency-Check only reports low severity issues.
- C) CVEs only describe fixed problems.
- D) The match could be a false positive, or the vulnerable functionality may not be used in your context.

<details>
<summary>Show answer</summary>

**D) The match could be a false positive, or the vulnerable functionality may not be used in your context.**

Findings need investigation of component identification, usage, and exposure.

</details>

**Q30. A vulnerability is found in a transitive dependency. What is a sound first approach?**

- A) Delete the scan report.
- B) Ignore it because you did not add it directly.
- C) Identify the parent that introduces it, look for an updated parent or an approved version override, rebuild, and rescan.
- D) Change the version number and assume it is fixed.

<details>
<summary>Show answer</summary>

**C) Identify the parent that introduces it, look for an updated parent or an approved version override, rebuild, and rescan.**

Changing a version number alone is not proof of remediation. Rebuild and rescan the full tree.

</details>

**Q31. A scan comes back clean. What does that mean?**

- A) The configured rules or known-vulnerability data matched nothing, but it does not prove the app is fully secure.
- B) DAST is no longer needed.
- C) No new CVEs can ever affect the dependencies.
- D) The application is guaranteed to be secure.

<details>
<summary>Show answer</summary>

**A) The configured rules or known-vulnerability data matched nothing, but it does not prove the app is fully secure.**

Unknown issues, runtime flaws, and newly disclosed CVEs can still exist.

</details>

**Q32. How are Dependency-Check and Trivy related in the course notes?**

- A) They are different tools; the Trivy walkthrough is a separate demonstration from the Dependency-Check Docker lab.
- B) Trivy is a plugin of Dependency-Check.
- C) They are the same tool with two names.
- D) Trivy replaces Maven in the lab.

<details>
<summary>Show answer</summary>

**A) They are different tools; the Trivy walkthrough is a separate demonstration from the Dependency-Check Docker lab.**

Both help find known vulnerabilities, but they are separate workflows.

</details>

**Q33. What is an SBOM?**

- A) A Secure Build Operations Manual
- B) A scanner for binary objects only
- C) A type of quality gate
- D) A Software Bill of Materials: an inventory of software components and dependencies

<details>
<summary>Show answer</summary>

**D) A Software Bill of Materials: an inventory of software components and dependencies**

An SBOM supports traceability: you can quickly tell whether a vulnerable component is in a release.

</details>

