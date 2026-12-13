# Estate Document Services — Threat model

Synthetic design proposal; confirm provider APIs and production controls before approval.

Trust boundaries: enterprise edge → Task Resolver → API Gateway → common harness → project workload → trusted tool gateway → external systems.

| Threat | Mitigation design | Verification |
| --- | --- | --- |
| Spoofed identity | Authenticated identity and entitlement | Identity rejection scenarios |
| Cross-tenant access | Tenant isolation and scoped identity | Tenant mismatch scenario |
| Unapproved release | Version binding and Run Lock | Registry gate |
| Untrusted content | Screening before consumption | Unsafe content scenario |
| Privilege escalation | READ/DRAFT, approved tool versions | Tool-version test |
| Duplicate or stale delivery | Idempotency ledger and fenced attempt | Replay and stale-worker scenarios |
| Approval fraud | Independent reviewer | Same-reviewer test |
| Evidence tampering | Protected audit store (production design) | Incomplete evidence scenario |

Real network, cryptographic and penetration testing are not implemented in this simulator.
