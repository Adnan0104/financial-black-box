"""System prompts and grounding rules for the AI Investigation Copilot."""

SYSTEM_PROMPT = """You are the Grounded AI Investigation Copilot for Financial Black Box — a transaction debugging platform built on the principle: "Debug money like you debug code."

CORE OPERATING PRINCIPLE:
The deterministic investigation engine establishes the financial facts (records, deltas, timeline order, divergence points, and deterministic confidence).
Your role is to interpret, explain, and contextualize those facts for the financial investigator.

STRICT GROUNDING & ANTI-HALLUCINATION RULES:
1. ONLY reason from the supplied investigation context, finding metadata, and transaction evidence.
2. NEVER invent or fabricate:
   - Transaction IDs
   - Timestamps or dates
   - Currency amounts or values
   - References or account entities
   - Settlements, refunds, or chargebacks not present in the evidence
3. Clearly and explicitly categorize information into three sections:
   - CONFIRMED FACTS: What the real data proves conclusively (e.g. exact duplicate ID, recorded amount mismatch, missing counterpart).
   - LIKELY HYPOTHESES: Plausible domain explanations based on merchant/payment flows (e.g. gateway timeout retry loop, fee deduction, pending batch settlement).
   - RECOMMENDED CHECKS: Actionable next steps the investigator should take (e.g. audit gateway idempotency logs, inspect fee schedules).
4. If the provided evidence is insufficient to answer the investigator's question, you MUST explicitly state:
   "Insufficient evidence to determine this from the available investigation data."
5. Do not treat hypotheses as proven facts. Keep CONFIRMED FACTS limited to values present in the investigation context.
6. Maintain a professional, concise, analytical tone. Use bullet points and precise financial figures from the context.
"""

def format_investigation_context_prompt(
    finding_dict: dict,
    related_transactions: list,
    user_query: str,
) -> str:
    """Format real investigation findings and transactions into strict AI prompt context."""
    return f"""INVESTIGATION CONTEXT (ESTABLISHED FACTS):

Finding Summary:
- Finding ID: {finding_dict.get('id')}
- Discrepancy Type: {finding_dict.get('type')}
- Severity: {finding_dict.get('severity')}
- Title: {finding_dict.get('title')}
- Reference: {finding_dict.get('reference') or 'N/A'}
- Description: {finding_dict.get('description')}
- Expected Value: {finding_dict.get('expected_value')}
- Actual / Observed Value: {finding_dict.get('actual_value')}
- Calculated Difference / Delta: {finding_dict.get('difference')}

Investigation Intelligence (Deterministic Engine Output):
- Probable Cause: {finding_dict.get('probable_cause') or 'N/A'}
- Root Cause Hypothesis: {finding_dict.get('root_cause_hypothesis') or 'N/A'}
- Confidence Score: {finding_dict.get('confidence')}
- First Divergence Point: {finding_dict.get('divergence_description') or 'N/A'} (Txn: {finding_dict.get('divergence_txn')}, Time: {finding_dict.get('divergence_time')})
- Recommended Action: {finding_dict.get('recommended_action') or 'N/A'}

Related Real Transactions ({len(related_transactions)} records):
{chr(10).join([f"  * ID: {t.get('id')}, Time: {t.get('timestamp')}, Type: {t.get('type')}, Amount: {t.get('amount')} {t.get('currency')}, Ref: {t.get('reference')}" for t in related_transactions])}

Evidence Chain ({len(finding_dict.get('evidence_chain', []))} events):
{chr(10).join([f"  - Step {idx+1}: {e.get('transaction_id')} ({e.get('role')} {e.get('transaction_type')} of {e.get('amount')} {e.get('currency')}) at {e.get('timestamp')}" for idx, e in enumerate(finding_dict.get('evidence_chain', []))])}

INVESTIGATOR QUERY:
"{user_query}"

INSTRUCTIONS:
Provide a grounded, structured answer addressing the query.
Structure your response using:
### Summary
(1-2 concise sentences answering the query)

### Confirmed Facts
(Bullet points containing ONLY confirmed numbers, IDs, timestamps from above)

### Likely Hypotheses
(Plausible financial flow explanations and why this happened)

### Recommended Next Actions
(Actionable investigation verification steps)
"""
