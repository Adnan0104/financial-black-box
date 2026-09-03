from __future__ import annotations

from collections import defaultdict
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.models import Discrepancy, DiscrepancyInvestigation, TimelineEvent, Transaction
from app.services.reconciliation import group_transactions_by_reference, sort_transactions_by_time


SEVERITY_ORDER = {"critical": 4, "high": 3, "medium": 2, "low": 1}


def _build_timeline_for_reference(reference: str, transactions: List[Transaction], divergence_index: Optional[int] = None) -> List[TimelineEvent]:
    ordered = sort_transactions_by_time(transactions)
    timeline: List[TimelineEvent] = []
    for idx, txn in enumerate(ordered):
        timeline.append(
            TimelineEvent(
                id=txn.id,
                timestamp=txn.timestamp,
                amount=txn.amount,
                currency=txn.currency,
                type=txn.type,
                reference=txn.reference,
                is_divergence_point=(divergence_index is not None and idx == divergence_index),
            )
        )
    return timeline


def _probable_cause_for(type_name: str) -> str:
    if type_name == "duplicate_transaction":
        return "Multiple records share the same transaction identifier, indicating the transaction may have been recorded more than once."
    if type_name == "amount_mismatch":
        return "Transactions sharing the same reference contain conflicting amounts, indicating a mismatch between expected and recorded values."
    if type_name == "missing_counterpart":
        return "A transaction exists without its corresponding credit/debit counterpart for the same reference."
    if type_name == "balance_drift":
        return "Credits and debits associated with the same reference do not reconcile to the expected balance."
    return "The transaction data diverges from the expected financial flow for this reference."


def _investigation_explanation_for(type_name: str, reference: Optional[str], difference: Optional[float]) -> str:
    base = _probable_cause_for(type_name)
    if reference:
        base = f"For reference {reference}, {base.lower()}"
    if difference is not None:
        base = f"{base} The observed delta is {abs(difference):.2f}."
    return base


def _build_investigation(discrepancy: Discrepancy) -> DiscrepancyInvestigation:
    timeline = discrepancy.timeline or []
    expected = discrepancy.expected_value
    actual = discrepancy.actual_value
    return DiscrepancyInvestigation(
        finding_id=discrepancy.id,
        reference=discrepancy.reference,
        expected=expected,
        actual=actual,
        difference=discrepancy.difference,
        probable_cause=discrepancy.probable_cause or _probable_cause_for(discrepancy.type),
        explanation=discrepancy.investigation_explanation or _investigation_explanation_for(discrepancy.type, discrepancy.reference, discrepancy.difference),
        timeline=timeline,
    )


def _severity_for(type_name: str) -> str:
    if type_name == "duplicate_transaction":
        return "high"
    if type_name == "amount_mismatch":
        return "high"
    if type_name == "missing_counterpart":
        return "medium"
    if type_name == "balance_drift":
        return "medium"
    return "low"


def _normalise_type(transaction_type: str) -> str:
    return (transaction_type or "").strip().lower()


def _find_duplicates(transactions: List[Transaction]) -> List[Discrepancy]:
    seen: Dict[str, List[Transaction]] = defaultdict(list)
    for txn in transactions:
        key = txn.id
        seen[key].append(txn)

    discrepancies: List[Discrepancy] = []
    for txn_id, matches in seen.items():
        if len(matches) > 1:
            ordered = sort_transactions_by_time(matches)
            related_ids = [item.id for item in ordered]
            reference = ordered[0].reference if ordered else None
            discrepancy = Discrepancy(
                id=f"DISC-{txn_id}-DUP",
                type="duplicate_transaction",
                severity="high",
                title="Duplicate transaction identifier",
                description="The same transaction identifier appears more than once.",
                reference=reference,
                related_transaction_ids=related_ids,
                evidence={
                    "records_compared": len(ordered),
                    "duplicate_ids": related_ids,
                    "amounts": [txn.amount for txn in ordered],
                    "timestamps": [txn.timestamp.isoformat() for txn in ordered],
                },
                first_divergence=True,
                detected_at=datetime.now(timezone.utc),
                probable_cause=_probable_cause_for("duplicate_transaction"),
                investigation_explanation=_investigation_explanation_for("duplicate_transaction", reference, None),
            )
            discrepancy.timeline = _build_timeline_for_reference(reference or "", ordered, divergence_index=0)
            discrepancy.investigation = _build_investigation(discrepancy)
            discrepancies.append(discrepancy)
    return discrepancies


def _find_amount_mismatches(transactions: List[Transaction]) -> List[Discrepancy]:
    discrepancies: List[Discrepancy] = []
    groups = group_transactions_by_reference(transactions)

    for ref, records in groups.items():
        if not ref:
            continue
        ordered = sort_transactions_by_time(records)
        if len(ordered) < 2:
            continue

        totals: Dict[str, float] = defaultdict(float)
        for txn in ordered:
            totals[txn.type] += txn.amount

        if not totals:
            continue

        positive_total = totals.get("credit", 0.0)
        negative_total = totals.get("debit", 0.0)
        if positive_total == 0 and negative_total == 0:
            continue

        if positive_total != 0 and negative_total != 0:
            reference_amounts = sorted({txn.amount for txn in ordered})
            unique_amounts = len(reference_amounts)
            if unique_amounts > 1:
                expected_value = max(reference_amounts)
                actual_value = min(reference_amounts)
                difference = abs(expected_value - actual_value)
                related_ids = [txn.id for txn in ordered]
                discrepancy = Discrepancy(
                    id=f"DISC-{ref}-AMOUNT",
                    type="amount_mismatch",
                    severity="high",
                    title="Amount mismatch for related records",
                    description="Related records under the same reference do not reconcile to a consistent value.",
                    reference=ref,
                    expected_value=expected_value,
                    actual_value=actual_value,
                    difference=difference,
                    related_transaction_ids=related_ids,
                    evidence={
                        "records_compared": len(ordered),
                        "amounts": [txn.amount for txn in ordered],
                        "timestamps": [txn.timestamp.isoformat() for txn in ordered],
                    },
                    first_divergence=True,
                    detected_at=datetime.now(timezone.utc),
                    probable_cause=_probable_cause_for("amount_mismatch"),
                    investigation_explanation=_investigation_explanation_for("amount_mismatch", ref, difference),
                )
                discrepancy.timeline = _build_timeline_for_reference(ref, ordered, divergence_index=0)
                discrepancy.investigation = _build_investigation(discrepancy)
                discrepancies.append(discrepancy)

    return discrepancies


def _find_missing_counterparts(transactions: List[Transaction]) -> List[Discrepancy]:
    groups = group_transactions_by_reference(transactions)
    discrepancies: List[Discrepancy] = []

    for ref, records in groups.items():
        if not ref or len(records) < 1:
            continue

        types = {_normalise_type(txn.type) for txn in records}
        if not types or {"credit", "debit"}.issubset(types):
            continue

        ordered = sort_transactions_by_time(records)
        discrepancy = Discrepancy(
            id=f"DISC-{ref}-ORPHAN",
            type="missing_counterpart",
            severity=_severity_for("missing_counterpart"),
            title="Potential missing counterpart",
            description="A transaction reference appears with only one side of the expected financial relationship.",
            reference=ref,
            related_transaction_ids=[txn.id for txn in ordered],
            evidence={
                "records_compared": len(ordered),
                "transaction_types": [txn.type for txn in ordered],
                "timestamps": [txn.timestamp.isoformat() for txn in ordered],
            },
            first_divergence=True,
            detected_at=datetime.now(timezone.utc),
            probable_cause=_probable_cause_for("missing_counterpart"),
            investigation_explanation=_investigation_explanation_for("missing_counterpart", ref, None),
        )
        discrepancy.timeline = _build_timeline_for_reference(ref, ordered, divergence_index=0)
        discrepancy.investigation = _build_investigation(discrepancy)
        discrepancies.append(discrepancy)

    return discrepancies


def _find_balance_drift(transactions: List[Transaction]) -> List[Discrepancy]:
    groups = group_transactions_by_reference(transactions)
    discrepancies: List[Discrepancy] = []

    for ref, records in groups.items():
        if not ref or len(records) < 2:
            continue

        ordered = sort_transactions_by_time(records)
        totals: Dict[str, float] = defaultdict(float)
        for txn in ordered:
            totals[_normalise_type(txn.type)] += txn.amount

        net_total = totals.get("credit", 0.0) - totals.get("debit", 0.0)
        if abs(net_total) <= 0.01:
            continue

        if not any(_normalise_type(txn.type) in {"credit", "debit"} for txn in ordered):
            continue

        expected_value = max(totals.get("credit", 0.0), totals.get("debit", 0.0))
        actual_value = min(totals.get("credit", 0.0), totals.get("debit", 0.0))
        difference = abs(net_total)
        related_ids = [txn.id for txn in ordered]
        discrepancy = Discrepancy(
            id=f"DISC-{ref}-DRIFT",
            type="balance_drift",
            severity=_severity_for("balance_drift"),
            title="Value drift in transaction sequence",
            description="The grouped transaction values do not reconcile to a balanced net movement for the same reference.",
            reference=ref,
            expected_value=expected_value,
            actual_value=actual_value,
            difference=difference,
            related_transaction_ids=related_ids,
            evidence={
                "records_compared": len(ordered),
                "timestamps": [txn.timestamp.isoformat() for txn in ordered],
                "amounts": [txn.amount for txn in ordered],
                "net_movement": round(net_total, 2),
                "credit_total": round(totals.get("credit", 0.0), 2),
                "debit_total": round(totals.get("debit", 0.0), 2),
            },
            first_divergence=True,
            detected_at=datetime.now(timezone.utc),
            probable_cause=_probable_cause_for("balance_drift"),
            investigation_explanation=_investigation_explanation_for("balance_drift", ref, difference),
        )
        discrepancy.timeline = _build_timeline_for_reference(ref, ordered, divergence_index=0)
        discrepancy.investigation = _build_investigation(discrepancy)
        discrepancies.append(discrepancy)

    return discrepancies


def analyze_transactions(transactions: List[Transaction]) -> List[Discrepancy]:
    deductions: List[Discrepancy] = []
    deductions.extend(_find_duplicates(transactions))
    deductions.extend(_find_amount_mismatches(transactions))
    deductions.extend(_find_missing_counterparts(transactions))
    deductions.extend(_find_balance_drift(transactions))

    unique: Dict[str, Discrepancy] = {}
    for discrepancy in deductions:
        unique[discrepancy.id] = discrepancy

    return sorted(
        unique.values(),
        key=lambda item: (
            SEVERITY_ORDER.get(item.severity, 0),
            item.detected_at,
            item.reference or "",
        ),
        reverse=True,
    )
