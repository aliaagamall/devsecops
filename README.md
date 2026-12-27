# DevSecOps

A repository documenting my learning journey in **DevSecOps and Application Security**, combining structured study notes with practical, hands-on security labs.

The goal is to understand security concepts and apply them through real-world scenarios, automation, and continuous improvement.

## Repository Contents

### Study Notes

- [DevSecOps Core Principles and Practices](01-devsecops-core-principles.md) — Core concepts, principles, and practices of DevSecOps.

### Hands-on Labs

| Lab | Description | Tools |
|---|---|---|
| [01 - Secure CI/CD Pipeline](labs/01-secure-ci-cd-pipeline/) | Identify and remediate common application security vulnerabilities, then automate security checks through a Security Gate. | Semgrep, ESLint, Gitleaks, npm audit, Bash |

## Lab Highlights

### 01 - Secure CI/CD Pipeline

- Static Application Security Testing (SAST).
- Security-focused linting.
- Dependency vulnerability scanning.
- Secret detection in files and Git history.
- Secure coding and vulnerability remediation.
- Automated security validation through a Bash Security Gate.

## Tools & Technologies

- **SAST:** Semgrep
- **Security Linting:** ESLint
- **Secret Detection:** Gitleaks
- **Dependency Scanning:** npm audit
- **Automation:** Bash

## Repository Structure
```text
devsecops/
├── 01-devsecops-core-principles.md
└── labs/
    └── 01-secure-ci-cd-pipeline/
        ├── config/
        ├── reports/
        ├── src/
        ├── tests/
        ├── .gitleaks.toml
        ├── check.sh
        ├── eslint.config.js
        ├── package.json
        ├── package-lock.json
        ├── README.md
        └── semgrep.yml
```
## Learning Approach

Each lab follows an incremental, hands-on workflow:

1. Understand the security problem and its impact.
2. Design and document the solution.
3. Implement the required tools and configurations.
4. Test, validate, and remediate findings.
5. Automate security checks where applicable.
6. Document the results and lessons learned.

---

**More notes and practical labs will be added as the learning journey progresses.**
