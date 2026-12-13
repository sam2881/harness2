# Loan Document Services — Control matrix

Synthetic design proposal; confirm provider APIs and production controls before approval.

| Control | Provider role | Component | Owner | Scope |
| --- | --- | --- | --- | --- |
| Typed request validation | intake | intake | Common harness / platform team | Synthetic typed request validation evaluation |
| Identity and entitlement | intake | intake | Common harness / platform team | Synthetic identity and entitlement evaluation |
| Tenant/domain isolation | policy | policy | Common harness / platform team | Synthetic tenant/domain isolation evaluation |
| Approved residency | policy | policy | Common harness / platform team | Synthetic approved residency evaluation |
| Release binding | runlock | runlock | Common harness / platform team | Synthetic release binding evaluation |
| Kill switch | kill | guard | Common harness / platform team | Synthetic kill switch evaluation |
| Live policy revocation | policy | policy | Common harness / platform team | Synthetic live policy revocation evaluation |
| Allowed tool effect | policy | policy | Common harness / platform team | Synthetic allowed tool effect evaluation |
| Registered tool version | tool | tool | Common harness / platform team | Synthetic registered tool version evaluation |
| Content screening fixture | armor | armor | Common harness / platform team | Synthetic content screening fixture evaluation |
| Independent decision | hitl | hitl | Common harness / platform team | Synthetic independent decision evaluation |
| Execution budgets | controller | controller | Common harness / platform team | Synthetic execution budgets evaluation |
| Sandbox restriction | sandbox | sandboxctl | Common harness / platform team | Synthetic sandbox restriction evaluation |
| Stale attempt fencing | state | state | Common harness / platform team | Synthetic stale attempt fencing evaluation |
| Output validation | validation | validation | Common harness / platform team | Synthetic output validation evaluation |
| Evidence completeness | audit | audit | Common harness / platform team | Synthetic evidence completeness evaluation |

| Scenario | Expected | Observed | Verdict |
| --- | --- | --- | --- |
| Identity rejected | DENIED | DENIED | pass |
| Entitlement denied | DENIED | DENIED | pass |
| Tenant isolation | DENIED | DENIED | pass |
| Residency mismatch | DENIED | DENIED | pass |
| Kill switch | DENIED | DENIED | pass |
| Revoked permission | DENIED | DENIED | pass |
| Stale attempt | DENIED | DENIED | pass |
| Invalid outcome | DENIED | DENIED | pass |
| Incomplete evidence | DENIED | DENIED | pass |
| Unapproved tool version | DENIED | DENIED | pass |
| Unsafe tool content | DENIED | DENIED | pass |
| Live policy revocation | DENIED | DENIED | pass |
| Crash and checkpoint restore | SUCCEEDED | SUCCEEDED | pass |
| Same reviewer and initiator | DENIED | DENIED | pass |
| Certification failed | DENIED | DENIED | pass |
| Sandbox denied | DENIED | DENIED | pass |
| Identity rejected | DENIED | DENIED | pass |
| Entitlement denied | DENIED | DENIED | pass |
| Tenant isolation | DENIED | DENIED | pass |
| Residency mismatch | DENIED | DENIED | pass |
| Kill switch | DENIED | DENIED | pass |
| Revoked permission | DENIED | DENIED | pass |
| Stale attempt | DENIED | DENIED | pass |
| Invalid outcome | DENIED | DENIED | pass |
| Incomplete evidence | DENIED | DENIED | pass |
| Unapproved tool version | DENIED | DENIED | pass |
| Unsafe tool content | DENIED | DENIED | pass |
| Live policy revocation | DENIED | DENIED | pass |
| Crash and checkpoint restore | SUCCEEDED | SUCCEEDED | pass |
| Same reviewer and initiator | DENIED | DENIED | pass |
