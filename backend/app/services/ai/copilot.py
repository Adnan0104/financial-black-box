"""Investigation Copilot service orchestrating grounded financial AI reasoning."""

from typing import List
from app.models import AICopilotRequest, AICopilotResponse, Discrepancy, Transaction
from app.services.ai.prompts import SYSTEM_PROMPT, format_investigation_context_prompt
from app.services.ai.provider import generate_llm_response


def build_finding_dict(discrepancy: Discrepancy) -> dict:
    """Extract real investigation data into a serializable context dictionary."""
    inv = discrepancy.investigation
    evidence_events = []
    if inv and inv.evidence_chain:
        for event in inv.evidence_chain:
            evidence_events.append({
                "transaction_id": event.transaction_id,
                "timestamp": event.timestamp.isoformat() if hasattr(event.timestamp, "isoformat") else str(event.timestamp),
                "transaction_type": event.transaction_type,
                "amount": event.amount,
                "currency": event.currency,
                "reference": event.reference,
                "role": event.role,
            })

    return {
        "id": discrepancy.id,
        "type": discrepancy.type,
        "severity": discrepancy.severity,
        "title": discrepancy.title,
        "description": discrepancy.description,
        "reference": discrepancy.reference,
        "expected_value": discrepancy.expected_value,
        "actual_value": discrepancy.actual_value,
        "difference": discrepancy.difference,
        "probable_cause": discrepancy.probable_cause or (inv.probable_cause if inv else ""),
        "root_cause_hypothesis": inv.root_cause.hypothesis if (inv and inv.root_cause) else "",
        "confidence": f"{inv.root_cause.confidence:.0%}" if (inv and inv.root_cause) else "N/A",
        "divergence_txn": inv.divergence.transaction_id if (inv and inv.divergence) else "N/A",
        "divergence_time": inv.divergence.timestamp.isoformat() if (inv and inv.divergence and inv.divergence.timestamp) else "N/A",
        "divergence_description": inv.divergence.description if (inv and inv.divergence) else "",
        "recommended_action": inv.recommended_action if inv else "",
        "evidence_chain": evidence_events,
    }


def investigate_with_ai(
    request: AICopilotRequest,
    discrepancy: Discrepancy,
    all_transactions: List[Transaction],
) -> AICopilotResponse:
    """Execute grounded AI investigation against real transaction facts."""
    related_ids = set(discrepancy.related_transaction_ids or [])
    related_txns = [
        {
            "id": t.id,
            "timestamp": t.timestamp.isoformat() if hasattr(t.timestamp, "isoformat") else str(t.timestamp),
            "type": t.type,
            "amount": t.amount,
            "currency": t.currency,
            "reference": t.reference,
        }
        for t in all_transactions
        if t.id in related_ids
    ]

    finding_dict = build_finding_dict(discrepancy)
    user_query = request.query.strip() or request.quick_prompt or "Explain this discrepancy and its root cause."

    user_prompt = format_investigation_context_prompt(
        finding_dict=finding_dict,
        related_transactions=related_txns,
        user_query=user_query,
    )

    llm_result = generate_llm_response(
        system_prompt=SYSTEM_PROMPT,
        user_prompt=user_prompt,
        chat_history=request.chat_history,
    )

    engine_facts, engine_hypotheses, engine_checks = _engine_grounding(finding_dict, related_txns)

    status = llm_result.get("status", "ok")
    confirmed_facts = llm_result.get("confirmed_facts") or []
    likely_hypotheses = llm_result.get("likely_hypotheses") or []
    recommended_checks = llm_result.get("recommended_checks") or []

    # Offline and provider-error modes still surface deterministic engine output.
    if status in {"unconfigured", "error"}:
        confirmed_facts = engine_facts
        likely_hypotheses = engine_hypotheses
        recommended_checks = engine_checks

    divergence_summary = (
        f"Diverged at {finding_dict['divergence_txn']} ({finding_dict['divergence_description']})"
        if finding_dict.get("divergence_description")
        else None
    )

    return AICopilotResponse(
        finding_id=discrepancy.id,
        status=status,
        answer=llm_result.get("answer", ""),
        confirmed_facts=confirmed_facts,
        likely_hypotheses=likely_hypotheses,
        recommended_checks=recommended_checks,
        divergence_summary=divergence_summary,
        provider=llm_result.get("provider", "offline"),
        model=llm_result.get("model", "none"),
    )


def _engine_grounding(finding_dict: dict, related_transactions: list) -> tuple[list[str], list[str], list[str]]:
    """Build copilot sections strictly from deterministic investigation output."""
    facts: list[str] = []
    facts.append(
        f"Finding {finding_dict.get('id')} is classified as {finding_dict.get('type')} "
        f"with severity {finding_dict.get('severity')}."
    )
    if finding_dict.get("reference"):
        facts.append(f"Grouped under reference {finding_dict.get('reference')}.")
    if finding_dict.get("expected_value") is not None:
        facts.append(f"Expected value recorded by the engine: {finding_dict.get('expected_value')}.")
    if finding_dict.get("actual_value") is not None:
        facts.append(f"Observed value recorded by the engine: {finding_dict.get('actual_value')}.")
    if finding_dict.get("difference") is not None:
        facts.append(f"Calculated difference: {finding_dict.get('difference')}.")
    if finding_dict.get("divergence_txn") and finding_dict.get("divergence_txn") != "N/A":
        facts.append(
            f"First divergence at transaction {finding_dict.get('divergence_txn')} "
            f"({finding_dict.get('divergence_time')})."
        )
    for txn in related_transactions:
        facts.append(
            f"Related record {txn.get('id')}: {txn.get('type')} {txn.get('amount')} "
            f"{txn.get('currency')} at {txn.get('timestamp')} (ref {txn.get('reference')})."
        )

    hypotheses: list[str] = []
    if finding_dict.get("root_cause_hypothesis"):
        hypotheses.append(
            f"{finding_dict.get('root_cause_hypothesis')} "
            f"(engine confidence {finding_dict.get('confidence')})."
        )
    if finding_dict.get("probable_cause"):
        hypotheses.append(str(finding_dict.get("probable_cause")))

    checks: list[str] = []
    if finding_dict.get("recommended_action"):
        checks.append(str(finding_dict.get("recommended_action")))
    checks.append("Re-verify the related transaction IDs in the source ledger or payment gateway.")

    return facts, hypotheses, checks
