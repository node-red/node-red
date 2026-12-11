# Security Policy

## Contents

- [Reporting a Vulnerability](#reporting-a-vulnerability)
- [Threat Model](#threat-model)
  - [Admin access is trusted](#admin-access-is-trusted)
  - [Assessments assume `adminAuth` is configured](#assessments-assume-adminauth-is-configured)
  - [What we do consider in scope](#what-we-do-consider-in-scope)
  - [What we consider out of scope](#what-we-consider-out-of-scope)
  - [Severity](#severity)
- [Escalation](#escalation)

## Reporting a Vulnerability

Please report any potential security issues to `team@nodered.org`. This will notify the core project team who will respond accordingly.

## Threat Model

Node-RED is a tool for building and running applications. Anyone who can edit flows can, by design, run arbitrary code on the host: they can deploy a Function or Exec node, install additional nodes, or change the runtime's configuration. We do not treat any of this as a vulnerability.

We assess reports against what an attacker can do **beyond** the access they are already meant to have.

### Admin access is trusted

The editor and the Admin API (including `/flows`, `/nodes` and `/settings`) are fully trusted interfaces. A user with full access to them is considered to already have code execution on the host. An issue that requires full admin access, and only lets that admin do something they could already do another way, is not a vulnerability.

### Assessments assume `adminAuth` is configured

By default, Node-RED does not require authentication for the editor or Admin API. This is a documented default, and the documentation explains how to secure an instance before exposing it to a network: https://nodered.org/docs/user-guide/runtime/securing-node-red

We assess reports, including any CVSS score, as if `adminAuth` has been configured. A report that relies on the absence of authentication, such as "an unauthenticated user can install a node and run code", describes the default configuration rather than a flaw.

This does not apply if an issue is reachable without credentials **even when** `adminAuth` is configured. That is a vulnerability, and we treat it as one.

### What we do consider in scope

- Bypassing authentication, or reaching the editor or Admin API without valid credentials when `adminAuth` is configured.
- Privilege escalation, where a user with restricted permissions (for example `permissions: "read"`) can perform actions reserved for full admins.
- Bypassing a restriction an administrator has deliberately set, such as:
  - `externalModules.palette.allowInstall`
  - `externalModules.palette.allowUpload`
  - the palette allow and deny lists
  - `functionExternalModules`
- Issues in core nodes that let input from outside the instance (for example an HTTP request, MQTT message or file contents) do something the flow's author did not intend, such as running code, traversing paths or disclosing data.
- Vulnerabilities in the editor that affect users who did not cause them, such as cross-site scripting through flow, node or library content.
- Issues where Node-RED itself writes, reads or deletes files outside the locations it is meant to use.

### What we consider out of scope

- Code execution, file access or network access by a user with full admin access, unless it bypasses one of the restrictions listed above.
- Issues that depend on `adminAuth` not being configured.
- Flows that expose dangerous behaviour by design. For example, an HTTP In node wired to an Exec node does exactly what its author built. Securing HTTP endpoints created by flows (`httpNodeAuth`, or authentication within the flow) is the flow author's responsibility.
- Third-party nodes and plugins. Please report these to the module's maintainer.
- Attacks that need prior write access to the user directory or the host filesystem.

### Severity

When we score a confirmed issue, we score its own impact over and above the access the attacker is assumed to have. For example, a path traversal that needs full admin access will be scored with high privileges required, even if the same request could be sent without credentials to an instance with no authentication configured.

If you are unsure whether something falls in scope, please report it anyway. We would rather assess a borderline report than miss a real issue.


## Escalation

If you do not receive an acknowledgement of your report within 6 business days, or if you cannot find a private security contact for the project, you may escalate to the OpenJS Foundation CNA at `security@lists.openjsf.org`.

If the project acknowledges your report but does not provide any further response or engagement within 14 days, escalation is also appropriate.
