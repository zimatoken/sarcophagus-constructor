# Knowledge Quality Model v1.0

**Status: PROPOSED — OWNER APPROVAL REQUIRED**

This model reports separate, explainable dimensions. It must never collapse them into a “truth score”. Every result carries rule-set version, `asOf`, denominator, included/excluded entity IDs, findings and limitations. Empty data is `N/A`, not zero correctness. Current Knowledge OS completion percentage counts eight project text fields and is structural UI completion only; it is not epistemic quality.

## 1. Dimensions

### Structural completeness

For each applicable required field/rule `i`, define weight `wᵢ > 0` and satisfaction `sᵢ ∈ {0,1}`. Score is `100 × Σ(wᵢsᵢ)/Σ(wᵢ)` over applicable rules. Show satisfied/total counts and rule IDs. If no applicable rules, report `N/A`. Applicability and weights are versioned and visible. This measures required structure only, not truth or usefulness.

### Evidence coverage

Eligibility consists only of records explicitly marked `requiresEvidence`. Coverage is the count of eligible records with at least one active, valid `SUPPORTS` evidence relationship divided by eligible records. Show numerator/denominator and challenged links separately. If denominator is zero, report `N/A`; evidence existence does not prove the claim.

### Verification coverage

Eligible records are assertive kinds `FACT`, `REQUIREMENT`, `CONSTRAINT`, `RISK`, and `DECISION`, excluding `UNKNOWN`, `QUESTION`, `PLAN`, and `ASSUMPTION` by default. Coverage is eligible records with authorized human/external `VERIFIED` state divided by eligible records. Show numerator/denominator and unverified/disputed/review-required lists. AI verification never counts. High coverage does not establish correctness.

### Contradiction status

Report count of active validated `CONTRADICTS` relations, affected records, severity (`UNASSESSED`, `REVIEW_REQUIRED`, or owner-assigned severity) and resolution state. This is a finding list/count, not a percentage. Do not infer contradiction from wording similarity or silently select a winner.

### Dependency integrity

Report valid required `DEPENDS_ON` relations divided by declared required dependency relations, with dangling, rejected, self-referential and cyclic components enumerated. Cycles are surfaced, not automatically classified as errors unless an approved domain rule says so. Empty denominator is `N/A`. Integrity is structural and says nothing about whether dependencies are wise.

### Recovery readiness

Use an explicit checklist: export generated and schema-validated; independent backup exists and verified; restore procedure documented; restore test completed with date/result. Report each `PASS`, `FAIL`, `UNKNOWN`, or `NOT_APPLICABLE`; readiness is `READY` only when all applicable gates pass. No average score. A generated ZIP alone is not recovery proof.

## 2. Exclusions and safeguards

No completion percentage can promote a record's verification state. Missing information remains incomplete/unknown, not incorrect. Evidence quantity is not evidence quality. All calculations must state policy version and record-level basis, support recalculation, and distinguish invalidated evidence. No global ranking between projects is proposed. Rules requiring domain judgement belong in domain extensions and need explicit review.

## 3. Acceptance checks

Future tests: empty project yields N/A where denominator is zero; changing completeness does not mutate verification; AI actor cannot count as human verification; withdrawn evidence stops counting and marks review; contradictory records are enumerated; invalid dependencies are exposed; recovery gates report independently. Not run in this architecture-only phase.

