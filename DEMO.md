# Manual demo and test guide

This guide describes a private Make demonstration with fictional data. The triage scenario was verified inactive on 4 December 2026, and the separate retention scenario on 3 December. Check their current state before testing. Manual runs consume Make credits: verify the remaining quota first. Do not enable schedules, use customer data, send replies or change bookings.

## Account-free walkthrough

A reviewer can follow the flow without a Make account or running a webhook:

1. A fictional request such as “Please reschedule my fictional appointment” enters the webhook with a synthetic event ID. See the complete [example payload](examples/fictional-payloads.json).
2. The input filter checks the message and event ID; accepted input goes to AI classification and JSON parsing. A valid request can take either route, so the exact classification is not guaranteed.
3. On the fallback route, a duplicate check precedes creation of a human-review record. In the actual 4 December fictional test, the real AI and fallback ran, the original message and `HUMAN_REVIEW` were recorded, and unvalidated confidence, urgency and draft fields were empty. The illustrative request above is not asserted to be the exact test input.
4. A reviewer inspects the queued request and decides what to do. The demonstration itself sends no reply and performs no booking action.

Separately, a substituted classification exercised the candidate route and produced a timestamped `candidate_review` record; it was a downstream fixture, not a model-selected outcome. No video recording is included.

## Run one fictional case

1. Confirm both scenarios are **Inactive**. In the triage editor, select **Run once** to temporarily listen for a request without enabling its schedule.
2. Send the `payload` from a case in [fictional-payloads.json](examples/fictional-payloads.json) to the scenario's own test webhook. A private, inactive Make HTTP sender exists for manual tests. Keep its webhook address private.
3. Inspect the execution diagram and module details. An HTTP `Accepted` response only confirms the webhook accepted the request; it does not prove the filter passed or a record was created.
4. For rejected input, check that the filter passed zero bundles to the AI step. For valid input, inspect the classification, route and queue record, including the event key and creation time. Stop the listener if no request arrives.

The model is nondeterministic: a valid case may take either route. The fallback run observed on 4 December retained the original fictional message for human review and left unvalidated model fields empty. No reply or booking action was performed.

## Reproduce the controlled candidate test

A previous test substituted the following fixture at the JSON parser to test routing downstream; it did **not** show that the model selected the candidate route:

```json
{"intent":"NEW_QUOTE","urgency":2,"confidence":0.95,"draft_reply":"A reviewer will follow up on your fictional quote request.","escalation_summary":"Fictional request for a website quote."}
```

Run a valid fictional event, inspect its candidate queue record, then replay the event and check that the duplicate guard prevents a second insert. Restore the parser input to the AI module's Answer (`{{3.answer}}` in the tested configuration), save, and verify a subsequent run uses the real model output. Keep the scenario inactive. Duplicate behavior was checked sequentially; concurrent execution was not established.

## Boundary and retention checks

- Use fresh synthetic event IDs for message lengths of 1, 2,000 and 2,001 characters. The first two previously passed; 2,001 stopped before AI.
- Test IDs of 1, 64 and 65 allowed characters and an ID containing a slash. The first two previously passed; the others stopped before AI.
- Numeric JSON `message` and `event_id` values previously reached the queue. This is a known validation gap, not strict type checking.
- The separate inactive retention flow has a 30-day cutoff and a 20-record limit per run. A previous manual test removed one old fictional fixture while retaining a recent fixture and four undated records. Cleanup can permanently delete matching records; review the selection and applicable confirmation requirements before running it.

Record the case, date, observed route, outcome and limitations without webhook URLs, access tokens, account identifiers or customer data.

The [redacted blueprint](triage-blueprint.redacted.json) is a historic snapshot that predates the current fallback safety change and webhook schema. It has not been imported or reconnected. It omits scenario settings: if reconstructing it, configure and verify sequential processing, incomplete-execution storage and error handlers before testing.
