# Lab 01: Secure CI/CD Pipeline

## 1. Overview

This lab demonstrates how to integrate automated security checks into a Node.js application development workflow.

A deliberately vulnerable application was created to simulate common security problems, then security tools were used to detect, analyze, and remediate them.

The lab covers:

- Static Application Security Testing (SAST).
- JavaScript security linting.
- Software Composition Analysis (SCA).
- Dependency vulnerability remediation.
- Secret detection in files and Git history.
- Git history cleanup.
- Automated security validation using Bash.
- Fail-fast security gates.

### Main Objective

Build an automated Security Gate that validates application source code, dependencies, and exposed secrets before code integration.

## 2. Lab Environment

| Component | Version / Configuration |
|---|---|
| Operating System | Ubuntu Server 24.04.5 LTS |
| Node.js | v18.19.1 |
| npm | 9.2.0 |
| Git | 2.43.0 |
| Python | 3.12.3 |
| Semgrep | 1.190.0 |
| Gitleaks | 8.30.1 |
| ESLint | 9.x |
| Runtime | Node.js |
| VM Size | Standard B2als v2 |
| CPU | 2 vCPUs |
| Memory | 4 GiB |

## 3. Project Structure

```text
01-secure-ci-cd-pipeline/
├── config/
│   └── app.env.example
├── reports/
│   └── .gitkeep
├── src/
│   └── app.js
├── tests/
│   └── fixtures/
│       └── sample-token.txt
├── .gitignore
├── .gitleaks.toml
├── check.sh
├── eslint.config.js
├── package.json
├── package-lock.json
├── README.md
└── semgrep.yml
```

## 4. Security Architecture

The lab uses multiple security tools, each responsible for a different security concern.

```mermaid
flowchart TD
    A["Node.js Application"] --> B["Security Analysis"]
    B --> C["Semgrep - SAST"]
    B --> D["ESLint - Security Linting"]
    B --> E["npm audit - SCA"]
    B --> F["Gitleaks - Secret Scanning"]
    C --> G["Security Gate"]
    D --> G
    E --> G
    F --> G
    G --> H{"All Checks Passed?"}
    H -->|Yes| I["Security Gate Passed"]
    H -->|No| J["Block and Fix Issues"]
```

## 5. Vulnerabilities Introduced

The initial application intentionally contained three security issues.

### 5.1 Insecure Dynamic Code Execution

The original implementation:

```javascript
function calculate(expression) {
  return eval(expression);
}
```

**Problem:**

`eval()` executes a string as JavaScript code.

If an attacker controls the input, arbitrary JavaScript code may be executed.

Related weakness:

- CWE-95: Improper Neutralization of Directives in Dynamically Evaluated Code.

### 5.2 Vulnerable Dependency

The initial application used:

```text
lodash@4.17.15
```

This version was intentionally selected to demonstrate dependency vulnerability scanning.

The initial `npm audit` detected one high-severity vulnerability.

### 5.3 Exposed Secret

A fake GitHub Personal Access Token was intentionally placed in:

```text
config/app.env
```

The file was force-added to Git even though it matched `.gitignore`.

This demonstrated that ignoring a file does not remove it from Git once it has been committed.

**Security note:** The token was fake and created exclusively for this lab. Never use real credentials for scanner testing.

## 6. Tools Used

| Tool | Purpose |
|---|---|
| Semgrep | Static Application Security Testing |
| ESLint | JavaScript linting |
| eslint-plugin-security | Detect potentially dangerous JavaScript patterns |
| npm audit | Dependency vulnerability scanning |
| Gitleaks | Secret detection in files and Git history |
| git-filter-repo | Remove sensitive files from Git history |
| Bash | Automate security checks |
| Git | Version control |

---

# 7. Implementation Walkthrough

## Phase 1: Initialize the Lab

Create the project structure:

```bash
mkdir -p labs/01-secure-ci-cd-pipeline/{config,reports,src,tests/fixtures}

cd labs/01-secure-ci-cd-pipeline

touch reports/.gitkeep
touch README.md
```

Initialize the Node.js project:

```bash
npm init -y
```

Install the intentionally vulnerable dependency:

```bash
npm install lodash@4.17.15
```

Create `.gitignore`:

```bash
cat > .gitignore <<'EOF'
node_modules/
.env
.env.*
!.env.example
config/*.env

reports/*
!reports/.gitkeep

npm-debug.log*
.DS_Store
EOF
```

Initial commit:

```bash
git add .
git commit -m "chore(lab-01): initialize lab structure"
```

## Phase 2: Create the Vulnerable Application

Create `src/app.js`:

```bash
cat > src/app.js <<'EOF'
const _ = require('lodash');

function calculate(expression) {
  return eval(expression);
}

function getUser(username) {
  return _.get(
    {
      admin: {
        username: 'admin',
        role: 'administrator'
      }
    },
    'admin.username',
    username
  );
}

const expression = process.argv[2] || '2 + 3';

console.log('Expression:', expression);
console.log('Result:', calculate(expression));
console.log('User:', getUser('guest'));
EOF
```

Run the application:

```bash
node src/app.js "2 + 3"
```

Output:

```text
Expression: 2 + 3
Result: 5
User: admin
```

Another test:

```bash
node src/app.js "10 * 5"
```

Output:

```text
Expression: 10 * 5
Result: 50
User: admin
```

The application worked correctly from a functional perspective, but it contained insecure code.

## Phase 3: Configure Semgrep (SAST)

Install Semgrep:

```bash
pipx install semgrep
```

Check the version:

```bash
semgrep --version
```

Create `semgrep.yml`:

```bash
cat > semgrep.yml <<'EOF'
rules:
  - id: no-eval
    languages:
      - javascript
    severity: ERROR
    message: Avoid using eval() because it can execute untrusted code.
    metadata:
      cwe: CWE-95
    pattern: eval($X)
EOF
```

Run the scanner:

```bash
semgrep scan --config semgrep.yml src/
```

### Initial Detection

Semgrep detected:

```text
1 Code Finding

Rule ID: no-eval
Severity: ERROR
File: src/app.js
Line: 4

eval(expression);
```

**Result:** The custom Semgrep rule successfully detected unsafe dynamic code execution.

## Phase 4: Configure ESLint Security Rules

The first installation attempt:

```bash
npm install --save-dev eslint@9 @eslint/js eslint-plugin-security globals
```

failed because the latest `@eslint/js` version required ESLint 10.

The installation was corrected by explicitly selecting a compatible major version:

```bash
npm install --save-dev eslint@9 @eslint/js@9 eslint-plugin-security globals
```

Create `eslint.config.js`:

```bash
cat > eslint.config.js <<'EOF'
const js = require('@eslint/js');
const security = require('eslint-plugin-security');
const globals = require('globals');

module.exports = [
  js.configs.recommended,
  security.configs.recommended,
  {
    languageOptions: {
      sourceType: 'commonjs',
      globals: globals.node
    },
    rules: {
      'no-eval': 'error'
    }
  }
];
EOF
```

Run ESLint:

```bash
npx eslint src/
```

### Initial Detection

```text
src/app.js

4:10 warning
Unsafe eval with argument of type Identifier
security/detect-eval-with-expression

4:10 error
eval can be harmful
no-eval

2 problems (1 error, 1 warning)
```

ESLint detected the insecure function through both the security plugin and the core rule.

Commit the configuration:

```bash
git add eslint.config.js package.json package-lock.json

git commit -m "feat(lab-01): configure eslint security rules"
```

## Phase 5: Secret Scanning with Gitleaks

Gitleaks 8.30.1 was installed using the official GitHub release.

Verify the installation:

```bash
gitleaks version
```

Create the fake environment file:

```bash
mkdir -p config

cat > config/app.env <<'EOF'
GITHUB_TOKEN=REDACTED_FAKE_TOKEN
APP_ENV=development
EOF
```

Create a test fixture:

```bash
cat > tests/fixtures/sample-token.txt <<'EOF'
This file contains a fake token for security scanner testing.
REDACTED_FAKE_TOKEN
EOF
```

The actual fixture contained a fake GitHub-token pattern.

Force-add the ignored environment file:

```bash
git add -f config/app.env
```

Run Gitleaks against the working directory:

```bash
gitleaks dir --redact .
```

Run Gitleaks against Git history:

```bash
gitleaks git --redact .
```

### Initial Detection

Gitleaks detected two GitHub Personal Access Token patterns:

| File | Location | Rule |
|---|---|---|
| `config/app.env` | Line 1 | `github-pat` |
| `tests/fixtures/sample-token.txt` | Line 2 | `github-pat` |

The Git history scan identified the exposed values in an earlier commit.

This demonstrated an important security principle:

**Deleting a secret from the current working directory does not remove it from previous Git commits.**

## Phase 6: Configure Gitleaks

The fixture intentionally contains a fake token for scanner testing.

Create `.gitleaks.toml`:

```bash
cat > .gitleaks.toml <<'EOF'
[allowlist]
description = "Exclude the intentional fake-token fixture used for scanner testing"
paths = [
  '''tests/fixtures/sample-token\.txt'''
]
EOF
```

This narrowly excludes the intentional fixture.

It does not exclude the application configuration or the rest of the repository.

Create a safe environment example:

```bash
cat > config/app.env.example <<'EOF'
GITHUB_TOKEN=YOUR_GITHUB_TOKEN_HERE
APP_ENV=development
EOF
```

The example file documents the required configuration without containing a real credential.

## Phase 7: Remove the Exposed File from Git History

Before rewriting Git history, create a mirror backup:

```bash
cd ~/projects

git clone --mirror \
  ~/projects/devsecops \
  devsecops-backup.git
```

Return to the repository:

```bash
cd ~/projects/devsecops
```

Remove the exposed environment file from all historical commits:

```bash
git filter-repo \
  --invert-paths \
  --path labs/01-secure-ci-cd-pipeline/config/app.env \
  --force
```

Verify that the file is no longer tracked:

```bash
git ls-files labs/01-secure-ci-cd-pipeline/config/app.env
```

Verify that the file no longer exists:

```bash
test ! -f labs/01-secure-ci-cd-pipeline/config/app.env \
  && echo "PASS: sensitive file removed"
```

Check the rewritten history:

```bash
git log --oneline --all -5
```

Re-add the remote because `git-filter-repo` removed the remote configuration:

```bash
git remote add origin https://github.com/aliaagamall/devsecops.git
```

Verify:

```bash
git remote -v
```

**Important:**

- History rewriting changes commit hashes.
- The backup contains the original history and must never be pushed.
- If a real credential is exposed, revoke or rotate it immediately.
- History rewriting does not invalidate an exposed credential.

## Phase 8: Commit Security Configuration

Stage the configuration:

```bash
git add .gitleaks.toml config/app.env.example semgrep.yml
```

Commit:

```bash
git commit -m "chore(lab-01): add security scanning configuration"
```

## Phase 9: Remediate the Vulnerabilities

### 9.1 Replace Unsafe eval()

The vulnerable implementation:

```javascript
function calculate(expression) {
  return eval(expression);
}
```

was replaced with explicit validation and controlled arithmetic operations.

Final `src/app.js`:

```javascript
const _ = require('lodash');

function calculate(expression) {
  const parts = expression.trim().split(/\s+/);

  if (parts.length !== 3) {
    throw new Error('Invalid expression');
  }

  const [leftRaw, operator, rightRaw] = parts;
  const left = Number(leftRaw);
  const right = Number(rightRaw);

  if (
    !Number.isFinite(left) ||
    !Number.isFinite(right) ||
    !['+', '-', '*', '/'].includes(operator)
  ) {
    throw new Error('Invalid expression');
  }

  if (operator === '/' && right === 0) {
    throw new Error('Division by zero');
  }

  switch (operator) {
    case '+': return left + right;
    case '-': return left - right;
    case '*': return left * right;
    case '/': return left / right;
  }
}

function getUser(username) {
  return _.get(
    {
      admin: {
        username: 'admin',
        role: 'administrator'
      }
    },
    'admin.username',
    username
  );
}

const expression = process.argv[2] || '2 + 3';

try {
  console.log('Expression:', expression);
  console.log('Result:', calculate(expression));
  console.log('User:', getUser('guest'));
} catch (error) {
  console.error('Error:', error.message);
  process.exitCode = 1;
}
```

The new implementation:

- Rejects unsupported input.
- Accepts only numeric operands and approved operators.
- Prevents division by zero.
- Does not execute arbitrary JavaScript.

It supports one binary arithmetic operation and does not support parentheses or compound expressions.

Commit the fix:

```bash
git add src/app.js

git commit -m "fix(lab-01): replace unsafe eval with validated arithmetic"
```

### 9.2 Test the Remediated Application

Addition:

```bash
node src/app.js "2 + 3"
```

Output:

```text
Expression: 2 + 3
Result: 5
User: admin
```

Multiplication:

```bash
node src/app.js "10 * 5"
```

Output:

```text
Expression: 10 * 5
Result: 50
User: admin
```

Division by zero:

```bash
node src/app.js "10 / 0"
```

Output:

```text
Expression: 10 / 0
Error: Division by zero
```

Invalid input:

```bash
node src/app.js "process.exit()"
```

Output:

```text
Expression: process.exit()
Error: Invalid expression
```

### 9.3 Update the Vulnerable Dependency

Update lodash:

```bash
npm install lodash@latest
```

Actual output:

```text
changed 1 package, and audited 92 packages in 903ms

25 packages are looking for funding
run `npm fund` for details

found 0 vulnerabilities
```

Verify the installed dependency:

```bash
npm ls lodash
```

Output:

```text
01-secure-ci-cd-pipeline@1.0.0
└── lodash@4.18.1
```

Run the dependency audit:

```bash
npm audit
```

Output:

```text
found 0 vulnerabilities
```

Commit the dependency update:

```bash
git add package.json package-lock.json

git commit -m "fix(lab-01): update vulnerable lodash dependency"
```

## Phase 10: Automate Security Checks

Create the Security Gate script:

```bash
cat > check.sh <<'EOF'
#!/usr/bin/env bash

set -euo pipefail

echo "======================================"
echo "       DEVSECOPS SECURITY GATE"
echo "======================================"

echo ""
echo "[1/4] Running Semgrep SAST..."
semgrep scan --config semgrep.yml --error src/

echo ""
echo "[2/4] Running ESLint..."
npx eslint src/

echo ""
echo "[3/4] Running npm audit..."
npm audit --audit-level=high

echo ""
echo "[4/4] Running Gitleaks..."
gitleaks dir --redact .
gitleaks git --redact .

echo ""
echo "======================================"
echo "       SECURITY GATE: PASSED"
echo "======================================"
EOF
```

Make it executable:

```bash
chmod +x check.sh
```

### Understanding the Bash Script

The script begins with:

```bash
#!/usr/bin/env bash
```

This tells the operating system to execute the script using Bash.

The strict mode:

```bash
set -euo pipefail
```

provides three protections:

| Option | Behavior |
|---|---|
| `-e` | Exit when a command fails |
| `-u` | Treat undefined variables as errors |
| `-o pipefail` | Fail a pipeline if any command within it fails |

The four checks run sequentially.

```bash
semgrep scan --config semgrep.yml --error src/
```

Runs SAST and makes findings with blocking severity fail the check.

```bash
npx eslint src/
```

Runs JavaScript linting and security rules.

```bash
npm audit --audit-level=high
```

Fails when npm reports a vulnerability at high severity or above.

```bash
gitleaks dir --redact .
```

Scans the current directory for secrets.

```bash
gitleaks git --redact .
```

Scans Git history for secrets.

If a check fails, `set -e` stops execution and the final success message is not printed.

## 8. Security Gate Workflow

```mermaid
flowchart TD
    A["Start Security Gate"] --> B["Run Semgrep"]
    B --> C{"Passed?"}
    C -->|No| X["Stop - Fix Code"]
    C -->|Yes| D["Run ESLint"]
    D --> E{"Passed?"}
    E -->|No| X
    E -->|Yes| F["Run npm audit"]
    F --> G{"Passed?"}
    G -->|No| Y["Stop - Fix Dependencies"]
    G -->|Yes| H["Run Gitleaks Directory Scan"]
    H --> I["Run Gitleaks Git Scan"]
    I --> J{"No Secrets Found?"}
    J -->|No| Z["Stop - Investigate Secrets"]
    J -->|Yes| K["SECURITY GATE: PASSED"]
```

## 9. Final Validation

Run the complete Security Gate:

```bash
./check.sh
```

### Actual Execution Results

#### 9.1 Semgrep

```text
[1/4] Running Semgrep SAST...

Scan Summary

Scan completed successfully.

Findings: 0 (0 blocking)
Rules run: 1
Targets scanned: 1
Parsed lines: ~100.0%

Ran 1 rule on 1 file: 0 findings.
```

#### 9.2 ESLint

```text
[2/4] Running ESLint...
```

No errors or warnings were reported.

#### 9.3 npm audit

```text
[3/4] Running npm audit...
found 0 vulnerabilities
```

#### 9.4 Gitleaks Directory Scan

```text
[4/4] Running Gitleaks...

scanned ~13556823 bytes (13.56 MB)
no leaks found
```

#### 9.5 Gitleaks Git History Scan

```text
7 commits scanned.

scanned ~108397 bytes (108.40 KB)
no leaks found
```

### Final Output

```text
======================================
       SECURITY GATE: PASSED
======================================
```

<-- Final validation result: all configured checks passed. -->

## 10. Before and After Comparison

| Security Check | Before Remediation | After Remediation |
|---|---|---|
| Unsafe `eval()` | Present | Removed |
| Semgrep | 1 finding | 0 findings |
| ESLint | 1 error, 1 warning | 0 errors, 0 warnings |
| lodash | 4.17.15 | 4.18.1 |
| npm audit | 1 high-severity vulnerability | 0 vulnerabilities |
| Gitleaks | 2 detected token patterns | No leaks found |
| Git history | Sensitive file exposed | Sensitive file removed |
| Security validation | Individual manual scans | Automated Security Gate |

## 11. Git Commit History

The lab was developed incrementally using descriptive commit messages.

The recorded commits include:

```text
fix(lab-01): update vulnerable lodash dependency
fix(lab-01): replace unsafe eval with validated arithmetic
chore(lab-01): add security scanning configuration
feat(lab-01): configure eslint security rules
feat(lab-01): add intentionally vulnerable node app
chore(lab-01): initialize lab structure
```

The Security Gate script was subsequently created and validated.

## 12. Key DevSecOps Concepts

This lab demonstrates practical knowledge of:

- Static Application Security Testing (SAST).
- Software Composition Analysis (SCA).
- Secure input validation.
- JavaScript security linting.
- Dependency vulnerability remediation.
- Secret detection.
- Git history cleanup.
- Security automation.
- Fail-fast execution.
- Incremental version-controlled development.

## 13. Lessons Learned

1. Functional software is not necessarily secure software.
2. Security scanning should be integrated early into the development lifecycle.
3. Dependencies must be continuously checked for known vulnerabilities.
4. Ignoring a file does not remove secrets already committed to Git.
5. Removing a secret from Git history does not replace credential rotation.
6. Security checks should be automated.
7. A failed security check should prevent the workflow from reporting success.
8. Passing configured scanners does not prove that an application is completely vulnerability-free.

## 14. Conclusion

This lab demonstrates a practical approach to integrating security into a software development workflow.

By combining SAST, security linting, dependency scanning, secret detection, Git history cleanup, and automated validation, the project establishes a basic Security Gate that identifies common security issues before code integration.

**Final Status: SECURITY GATE PASSED**

---

**Repository:** [devsecops](https://github.com/aliaagamall/devsecops)

**Lab:** `labs/01-secure-ci-cd-pipeline/`
