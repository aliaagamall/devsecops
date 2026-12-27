# Secure CI/CD and Application Security

## Contents

1. Security Across the CI/CD Pipeline
2. Static Application Security Testing (SAST)
3. ESLint
4. Dependency Vulnerability Management
5. Secret Management and Repository Security
6. Custom IaC Policies and Security Gates

---

## 1. Security Across the CI/CD Pipeline

DevSecOps integrates security into development, delivery, and operations. Security should be **automated, measurable, and continuous**, rather than performed only before deployment.

### CI/CD Lifecycle

```mermaid
flowchart TD
    A[Plan] --> B[Code] --> C[Build] --> D[Test]
    D --> E[Release] --> F[Deploy] --> G[Operate]
    G --> H[Monitor]
    H -. Feedback .-> A
```

### Security Controls Across the Lifecycle

| Stage | Security Activities |
|---|---|
| **Plan** | Threat modeling, identifying assets, trust boundaries, and security requirements. |
| **Code** | Secure coding, SAST, secret detection, and code review. |
| **Build** | Dependency scanning, SBOM generation, container image scanning, and artifact signing. |
| **Test** | DAST, API security testing, IAST, and fuzz testing. |
| **Release** | Policy validation, compliance checks, approvals, and artifact integrity verification. |
| **Deploy** | IaC scanning, secrets management, Kubernetes security, and network policies. |
| **Operate** | Runtime protection, container monitoring, patch automation, and Zero Trust. |
| **Monitor** | Log analysis, anomaly detection, SIEM, SOAR, and incident response. |

### Security Testing Methods

| Method | Purpose |
|---|---|
| **SAST** | Analyzes source code without executing the application. |
| **DAST** | Tests a running application from an external perspective. |
| **IAST** | Uses runtime information and application behavior to identify vulnerabilities. |
| **SCA** | Identifies vulnerable third-party dependencies and open-source risks. |
| **Fuzz Testing** | Sends unexpected or malformed inputs to discover crashes and vulnerabilities. |

### Build and Supply Chain Security

The build stage must protect not only application code but also its dependencies and generated artifacts.

| Control | Purpose |
|---|---|
| SCA | Identifies vulnerable dependencies. |
| SBOM | Documents software components and their versions. |
| Image Scanning | Detects vulnerabilities in container images. |
| Artifact Signing | Verifies artifact authenticity and integrity. |

**Examples:** Sigstore and Cosign for artifact signing and verification.

### Runtime and Monitoring Security

- **RASP:** Runtime Application Self-Protection monitors application behavior and can help block attacks.
- **Container Runtime Monitoring:** Detects suspicious activity inside running containers.
- **Zero Trust:** Continuously verifies users, devices, and workloads.
- **SIEM:** Collects and analyzes security events centrally.
- **SOAR:** Automates security response workflows.
- **SOC:** Coordinates security monitoring, investigation, and incident response.

Two important operational metrics:

- **MTTD:** Mean Time to Detect.
- **MTTR:** Mean Time to Respond.

---

## 2. Static Application Security Testing (SAST)

SAST analyzes application source code without executing it. It helps identify insecure coding patterns early in development.

### How Static Analysis Works

```mermaid
flowchart TD
    A[Source Code] --> B[Parser]
    B --> C[Abstract Syntax Tree]
    C --> D[Rule Evaluation]
    D --> E[Findings]
    E --> F[Review and Remediation]
```

### Rule Severity

Severity helps prioritize findings and define CI/CD enforcement rules.

For example:

- **Critical:** Extremely serious issues requiring immediate attention.
- **High:** Significant vulnerabilities that may justify blocking a pipeline.
- **Medium:** Issues requiring remediation based on risk.
- **Low:** Minor issues or improvements.

A security gate can block builds when findings exceed the organization's accepted severity threshold.

### Rule Metadata

| Field | Meaning | Example |
|---|---|---|
| Rule ID | Unique rule identifier | `hardcoded-api-key` |
| Message | Explanation of the finding | Hardcoded API key detected |
| Severity | Finding importance | Error |
| Category | Security issue type | Secrets |
| References | Security standards | CWE-798 |
| Fix Guidance | Recommended remediation | Use a secrets manager |

### Scan Output Formats

| Format | Usage |
|---|---|
| Text / CLI | Quick local review |
| JSON | Automation and parsing |
| SARIF | Integration with code-scanning platforms |
| JUnit XML | CI test reporting |

**Common SAST tools:** Semgrep and ESLint.

---

## 3. ESLint

ESLint is an open-source linter for JavaScript and TypeScript. It analyzes code before execution to detect bugs, insecure patterns, and code-quality issues.

### How ESLint Works

```mermaid
flowchart TD
    A[Source Code] --> B[Parsing]
    B --> C[Abstract Syntax Tree]
    C --> D[AST Traversal]
    D --> E[Rule Evaluation]
    E --> F[Report Findings]
```

1. **Parse:** Converts source code into an Abstract Syntax Tree (AST).
2. **Traverse:** Examines variables, functions, expressions, and control statements.
3. **Evaluate:** Applies configured rules.
4. **Report:** Displays findings with file, line, severity, and rule information.

### Capabilities

- Detects unused and undefined variables.
- Identifies potentially unsafe coding patterns.
- Supports custom rules and plugins.
- Configures findings as warnings or errors.
- Integrates with security-focused plugins.

For example:

| Rule | Purpose |
|---|---|
| `no-unused-vars` | Detects unused variables. |
| `no-undef` | Detects undefined variables. |
| `no-eval` | Prevents direct use of `eval()`. |
| Security plugin rules | Detect additional potentially unsafe patterns. |

**Important:** ESLint is not a dedicated secret scanner. An unused API key might trigger `no-unused-vars`, but this does not mean ESLint recognized it as a secret. Use a tool such as Gitleaks for secret detection.

### Where to Run ESLint

- Editor or IDE.
- Pre-commit hooks.
- CI/CD pipelines.
- Pull request checks.

### AI-Assisted Code Review

AI tools can help explain static analysis findings and suggest remediation.

A safe workflow:

1. Run ESLint.
2. Review the findings.
3. Ask an AI assistant to explain the issues and suggest fixes.
4. Review the suggested changes manually.
5. Apply the changes.
6. Rerun ESLint and application tests.

**Human review is essential:** AI-generated fixes must be checked before being accepted.

### Why `eval()` Is Dangerous

`eval()` executes a string as JavaScript code. If user-controlled input reaches it, an attacker may execute unintended code.

Prefer explicit parsing and validation over executing input as code.

---

## 4. Dependency Vulnerability Management

An application's attack surface includes its own code and everything it imports.

Dependencies include libraries, frameworks, packages, plugins, and their own dependencies.

### Sources of Risk

| Risk | Description |
|---|---|
| Known Vulnerabilities | Publicly disclosed vulnerabilities, often associated with CVEs. |
| Outdated Versions | Missing security fixes from newer releases. |
| Transitive Dependencies | Vulnerabilities in dependencies used by other dependencies. |
| Untrusted Sources | Malicious or tampered packages from unverified sources. |
| License Risks | Incompatible or restrictive licenses that create compliance issues. |

### Vulnerability Categories

- **Code vulnerabilities:** Injection, broken authentication, and insecure data handling.
- **Exposed functionality:** Debug endpoints or unnecessary features accessible in production.
- **Supply chain attacks:** Compromised maintainers, malicious packages, or tampered updates.
- **License and compliance risks:** Violations of software license requirements.

Different risks require different detection methods. For example, SAST does not replace dependency or license scanning.

### Dependency Management Lifecycle

```mermaid
flowchart TD
    A[Identify Dependencies] --> B[Scan]
    B --> C[Assess Risk]
    C --> D[Remediate]
    D --> E[Monitor]
    E --> A
```

1. **Identify:** List direct and transitive dependencies.
2. **Scan:** Check them against vulnerability databases.
3. **Assess:** Evaluate severity and actual impact.
4. **Remediate:** Upgrade, patch, or replace vulnerable packages.
5. **Monitor:** Continuously scan for newly disclosed vulnerabilities.

### Best Practices

- Use trusted and verifiable package sources.
- Update dependencies regularly.
- Remove unused packages.
- Review dependency changes.
- Automate scanning in CI/CD.
- Generate an SBOM to maintain component visibility.

**Common tools:** npm audit, Snyk, Dependabot, and Trivy.

---

## 5. Secret Management and Repository Security

Secrets are sensitive values used to authenticate or authorize access to systems and services.

### What Counts as a Secret?

- API keys.
- Passwords.
- Database credentials.
- Access and authentication tokens.
- Cloud credentials.
- Service account credentials.
- Private keys and sensitive certificate material.

### Where Secrets Can Be Exposed

Secrets may accidentally appear in:

- Source code.
- Configuration files.
- Scripts.
- Environment files.
- Test data.
- Documentation.
- Build logs and generated artifacts.

### How Exposure Happens

```mermaid
flowchart TD
    A[Secret Created] --> B[Added to a File]
    B --> C[Committed]
    C --> D[Pushed to Remote]
    D --> E[Accessible to Repository Users]
```

### Why Deleting a Secret Is Not Enough

Git preserves previous versions of files in commit history.

| Commit | State |
|---|---|
| A | Secret is added and committed. |
| B | Secret is removed from the current file. |

The secret may still exist in commit A.

Copies may also remain in:

- Clones and forks.
- Mirrors and backups.
- Build logs and artifacts.
- CI/CD caches and other systems.

Therefore, two separate checks are necessary:

1. Are secrets present in the current files?
2. Were secrets committed at any point in Git history?

### Potential Impact

| Exposed Secret | Possible Impact |
|---|---|
| API Key | Unauthorized service usage |
| Cloud Credential | Unauthorized resource access or modification |
| Database Password | Sensitive data exposure |
| Access Token | Unauthorized account or service access |
| Private Key | Impersonation or unauthorized access |

### Incident Response

```mermaid
flowchart TD
    A[Revoke or Rotate Secret] --> B[Secure Replacement]
    B --> C[Investigate Exposure]
    C --> D[Remove from Current Files]
    D --> E[Clean Git History if Required]
```

1. **Revoke or rotate immediately.** This is the highest priority.
2. Store the replacement securely using environment variables, protected CI/CD variables, or a secrets manager.
3. Investigate the exposure:
   - What type of secret was exposed?
   - What resources could it access?
   - How long was it exposed?
   - Who could have accessed it?
   - What do authentication and audit logs show?
4. Remove the secret from current files.
5. Clean Git history when required.

### Git History Rewriting

Tools such as `git-filter-repo` can remove sensitive files from reachable Git history.

However, rewriting history:

- Changes commit hashes.
- Affects branches and collaborators.
- Requires coordination when working with shared repositories.
- Does not remove copies already present in clones, forks, or backups.

**Important:** History cleanup does not replace revoking or rotating an exposed credential.

### Prevention

- Never commit real secrets.
- Add local secret files to `.gitignore`.
- Use environment variables or a secrets manager.
- Review changes before committing.
- Scan files and Git history regularly.
- Apply least-privilege access.
- Prefer short-lived credentials.

**Common tool:** Gitleaks detects potential secrets in files and Git history.

---

## 6. Custom IaC Policies and Security Gates

Infrastructure as Code (IaC) defines infrastructure through machine-readable configuration files.

Examples include Terraform, CloudFormation, and Kubernetes manifests.

### What Is a Custom IaC Policy?

A custom policy is an organization-specific rule written as code to validate infrastructure against internal security and compliance requirements.

Examples:

- Deny public storage access.
- Require encryption for storage resources.
- Restrict public network access.
- Enforce approved regions.
- Require specific tags.
- Prevent overly permissive security group rules.

Custom policies are:

- **Machine-readable:** evaluated automatically.
- **Organization-specific:** reflect internal standards.
- **Version-controlled:** reviewable and auditable.
- **Consistent:** applied across repositories and environments.

### Policy Enforcement Workflow

```mermaid
flowchart TD
    A[IaC Configuration or Plan] --> B[Policy Engine]
    B --> C{Policies Passed?}
    C -->|Yes| D[Allow Deployment]
    C -->|No| E[Block Deployment]
    E --> F[Fix Configuration]
    F --> A
```

### Security Gate Results

| Result | Effect |
|---|---|
| Pass | Deployment can continue. |
| Block | The change is rejected before provisioning. |

### Why Automated Policies Matter

- Reduce repetitive manual security reviews.
- Enforce organization-specific requirements.
- Apply the same rules across teams and environments.
- Prevent insecure configurations from reaching deployment.
- Provide consistent and auditable enforcement.

### Common Policy and IaC Security Tools

| Tool | Purpose |
|---|---|
| OPA | General-purpose policy engine. |
| Checkov | Scans IaC configurations for security issues. |
| Terraform Sentinel | Enforces policies in Terraform workflows. |

**Key principle:** Security policies should be enforced before infrastructure is provisioned, not only after deployment.
