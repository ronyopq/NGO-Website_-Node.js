# SUSAG Foundation Manager — Administrator Guide

This control centre manages the existing Sustainable Agriculture Foundation website without
changing its design. Everything below is stored in PostgreSQL and enforced server-side.

## Signing in
- Open `/admin/login`. Sign in with your username or email and password.
- Two-factor codes are required when 2FA is enabled on your account.
- After 5 failed attempts an account is locked for 15 minutes; every attempt is audited.
- Sessions last 8 hours (configurable) and can be revoked individually or globally.

## Roles and permissions
Permissions are `module → action` pairs: view, create, edit, delete, publish, approve, export,
import, restore, configure, manage users, manage settings.

Built-in roles: Super Administrator, Administrator, Website Manager, Content Manager, Editor,
Author, Project Manager, Donation Manager, Finance Manager, HR Manager, Marketing Manager,
SEO Manager, Media Manager, Support Manager, Viewer/Auditor.

Rules enforced in code:
- Super Administrator always keeps full access so recovery is possible.
- Only a Super Administrator can create, edit or delete roles, or grant Super Administrator.
- The last Super Administrator cannot be deleted.
- Every page and server action re-checks permissions; hiding buttons is never the security control.
- Permission changes are written to the audit log with before/after values.

## Daily work
| Task | Where |
| --- | --- |
| Publish a blog post | Content Centre → Posts & news |
| Add a project / team member / partner / FAQ / document | Content Centre → tab for that type |
| Handle an enquiry | Content Centre → Messages |
| Review a colleague's draft | Approval Workflow |
| Change the logo, address or copyright | Website Identity |
| Adjust colours or homepage sections | Theme & Layout |
| Take or restore a backup | Backups & Restore |
| Check failed logins or revoke sessions | Security Center |
| Investigate who changed what | Audit Log |
| See traffic, donations and user activity | Analytics & Reports |
| Export or import data | Import & Export |
| Run cleanups, check disk/database | System Health |
| Configure SMTP, GA4, storage | Integrations |
| Handle erasure requests | Privacy & Data |

## Approval workflow
Draft → Submitted → Under review → Approved → Published.
- Authors without the publish permission automatically create a submission.
- Reviewers can request changes, reject (with a comment that notifies the author), approve, or schedule.
- Scheduled publishing runs when the dashboard, approvals screen or backup centre is opened,
  and can be triggered manually with "Run scheduled tasks".

## Dashboard customisation
Profile → Personal preferences: choose dashboard widgets, light/dark theme, language, timezone,
date format and your landing page. These are per user and never change global settings.

## Security recommendations
1. Change the initial Super Administrator password immediately.
2. Enable 2FA for all administrators (Profile, then enforce it in Security Center).
3. Keep backups scheduled daily and verify at least one archive each month.
4. Review the audit log weekly; export it for board reporting.
