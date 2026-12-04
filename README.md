<div align="center">

![Multi-Channel Support & Booking Triage Agent](https://capsule-render.vercel.app/api?type=waving&color=0:AA5A21,100:87316F&height=190&section=header&text=Multi-Channel%20Support%20%2B%20Booking&fontSize=33&fontColor=ffffff&fontAlignY=33&desc=Triage%20Agent&descAlignY=55&animation=fadeIn)

**Classify an inquiry. Route it to a person. Keep the evidence.**

![Make](https://img.shields.io/badge/Workflow-Make-68547a?style=flat-square)
![Review](https://img.shields.io/badge/Review-human%20queue-68547a?style=flat-square)
![Fixtures](https://img.shields.io/badge/Data-fictional-68547a?style=flat-square)
![Status](https://img.shields.io/badge/Snapshot-historical-68547a?style=flat-square)

[Walkthrough](DEMO.md#account-free-walkthrough) · [How it works](#how-it-works) · [Test evidence](#evidence-from-fictional-tests) · [AI agent prompt](#ask-an-ai-agent-to-explore-this-project)

</div>

# Multi-Channel Support & Booking Triage Agent

A Make workflow that classifies fictional support and booking requests and queues them for a person to review. The demo stops at the review queue.

[Follow the fictional walkthrough](DEMO.md#account-free-walkthrough) · [Inspect the redacted blueprint](triage-blueprint.redacted.json)

## How it works

The diagram reconstructs the node connections from the historical redacted blueprint. The current private scenario has a later fallback safety change.

![Reconstruction of historical Make workflow with candidate, fallback and retry paths](https://raw.githubusercontent.com/Ryuki0x1/readme-screenshots/main/make-workflow-reconstruction.png)

```mermaid
flowchart LR
    A[Fictional test request] --> B[Input filter]
    B --> C[AI classification]
    C --> D[Parse JSON]
    D --> E{Route}
    E -->|Candidate| F[Check duplicate and queue candidate]
    E -->|Fallback| G[Check duplicate and queue for human review]
    C -. Error .-> H[Retry / incomplete execution]
    D -. Error .-> H
```

The triage scenario was verified inactive on 4 December 2026. A separate retention scenario was last verified inactive on 3 December. These are private test scenarios, not a deployed customer service. Manual runs use Make credits; check the account's current quota before running them.

## Evidence from fictional tests

| Check | Observed result |
| --- | --- |
| Input boundaries | Messages of 1 and 2,000 characters and event IDs of 1 and 64 allowed characters reached the queue. Blank, missing or 2,001-character messages, a missing event ID, and IDs with 65 characters or a slash stopped before AI. |
| Known input gap | Numeric message and event ID values reached the queue. Strict JSON string types are not enforced. |
| Deduplication | One review record remained after a sequential replay. A controlled candidate classification also verified that its duplicate guard stopped a second insertion. Concurrent behavior was not established. |
| Candidate route | A classification substituted at the parser produced a timestamped `candidate_review` record. This tested downstream routing, not whether the model independently selected the route. The model mapping was restored afterward. |
| Human-review fallback | On 4 December a fictional request passed through the real model and fallback; the queue retained the original message and `HUMAN_REVIEW`, with unvalidated confidence, urgency and draft fields empty. |
| Failures and retention | AI and parser failure handling was exercised using invalid fictional inputs; retained cases were subsequently resolved. A manual retention test deleted one old fictional fixture and preserved a recent fixture and four undated records. The separate flow has a 30-day cutoff and limit of 20 records per run. |

The webhook's default `Accepted` response does not prove the input passed validation or reached the queue. Model confidence is not calibrated, and classifications or generated advice may be wrong. These observations describe individual tests, not production readiness.

## Explore the project

- [Demo and test guide](DEMO.md) and [fictional payloads](examples/fictional-payloads.json).
- [Redacted blueprint snapshot](triage-blueprint.redacted.json) is a **historic export**, not the current scenario. It predates the fallback safety change and webhook schema; import and reconnection have not been tested.
- `node tools/sanitize-blueprint.cjs PRIVATE_EXPORT.json OUTPUT.json` runs the project-specific redaction helper without overwriting an existing output. Manually review every export before sharing: prompts and mappings can contain private information.

The test webhook has no API-key authentication. A separate private test sender contains its URL; do not publish that scenario or its address. Before any real deployment, address input type enforcement, output validation, authentication, error responses, failed items and concurrency, and test any reconstructed configuration.

## Ask an AI agent to explore this project

Copy this prompt into an agent with access to this repository:

```text
Read README.md, DEMO.md, examples/fictional-payloads.json and the redacted blueprint in make-booking-triage-agent. Explain the business problem, the flow, the observed test evidence and its limitations. Distinguish the historic blueprint from the current private scenario and cite the relevant files. Do not claim to have imported or run it. Do not invoke webhooks, change scenarios, use credentials or spend credits.
```

![Decorative wave](https://capsule-render.vercel.app/api?type=waving&color=0:AA5A21,100:87316F&height=90&section=footer)
