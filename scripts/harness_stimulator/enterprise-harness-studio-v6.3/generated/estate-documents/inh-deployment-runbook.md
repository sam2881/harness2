# Estate Document Services — Deployment and operations runbook

Synthetic design proposal; confirm provider APIs and production controls before approval.

| DU | Hosting | Environment | Region | Identity |
| --- | --- | --- | --- | --- |
| DU-07 | Cloud Run (proposed) | simulation | approved-region | du-07-service-identity |

## Release procedure

1. Validate architecture and project contracts.
2. Certify synthetic candidate and collect independent approval.
3. Publish and pin the matching release.
4. Run acceptance and fault tests; obtain platform sign-off.

## Recovery and incident response

Stop new work using the approved kill switch; preserve evidence; reconcile delegated task lease and committed effects; restore from a verified checkpoint; renew a fenced attempt before resuming. Escalate to platform operations.

| NFR | Target (not measured) |
| --- | --- |
| availability | 99.5% |
| latency_p95 | < 20 s per task |
| rto | 8 h |
| rpo | 1 h |
| retention | Evidence 10 years |

Production deployment steps, monitoring thresholds, backups and DR exercises require provider confirmation.
