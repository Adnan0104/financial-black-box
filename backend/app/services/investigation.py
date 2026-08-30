"""Investigation enrichment engine for generating root cause analysis and evidence chains."""

from datetime import datetime
from typing import Any, Dict, List, Optional

from app.models import (
    Discrepancy,
    DiscrepancyInvestigation,
    DivergenceInfo,
    EvidenceEvent,
    RootCauseAnalysis,
    Transaction,
    TimelineEvent,
)
from app.services.reconciliation import group_transactions_by_reference, sort_transactions_by_time


def _calculate_confidence_for_duplicate(count: int, amounts_match: bool) -> float:
    """Confidence for duplicate transaction detection."""
    if count == 2 and amounts_match:
        return 0.95  # Very high confidence: exact duplicate
    elif count == 2:
        return 0.85  # High confidence: same ID, different amount
    else:
        return 0.80  # Medium-high: multiple occurrences


def _calculate_confidence_for_amount_mismatch(record_count: int, unique_amounts: int) -> float:
    """Confidence for amount mismatch detection."""
    if record_count == 2 and unique_amounts == 2:
        return 0.90  # Very high: exactly 2 records, 2 amounts
    elif unique_amounts == 2:
        return 0.80  # High: multiple records but clear mismatch
    else:
        return 0.70  # Medium: multiple conflicting amounts


def _calculate_confidence_for_missing_counterpart() -> float:
    """Confidence for missing counterpart detection."""
    return 0.70  # Medium: one side missing always has some uncertainty


def _calculate_confidence_for_balance_drift(net_total: float, credit_total: float) -> float:
    """Confidence for balance drift detection."""
    if credit_total > 0 and abs(net_total) >= credit_total * 0.1:
        return 0.90  # Very high: significant drift (10%+ of credit total)
    else:
        return 0.75  # High: measurable but smaller drift


def _build_evidence_chain_for_duplicates(transactions: List[Transaction]) -> List[EvidenceEvent]:
    """Build evidence chain for duplicate transaction detection."""
    ordered = sort_transactions_by_time(transactions)
    chain: List[EvidenceEvent] = []
    
    for idx, txn in enumerate(ordered):
        role = "duplicate" if idx > 0 else "original"
        chain.append(
            EvidenceEvent(
                transaction_id=txn.id,
                timestamp=txn.timestamp,
                transaction_type=txn.type,
                amount=txn.amount,
                currency=txn.currency,
                reference=txn.reference,
                role=role,
            )
        )
    return chain


def _build_evidence_chain_for_amount_mismatch(transactions: List[Transaction]) -> List[EvidenceEvent]:
    """Build evidence chain for amount mismatch detection."""
    ordered = sort_transactions_by_time(transactions)
    chain: List[EvidenceEvent] = []
    amounts_seen = set()
    
    for txn in ordered:
        # Mark first occurrence of each amount as "expected", subsequent ones as "conflicting"
        if txn.amount not in amounts_seen:
            role = "expected"
            amounts_seen.add(txn.amount)
        else:
            role = "conflicting"
        
        chain.append(
            EvidenceEvent(
                transaction_id=txn.id,
                timestamp=txn.timestamp,
                transaction_type=txn.type,
                amount=txn.amount,
                currency=txn.currency,
                reference=txn.reference,
                role=role,
            )
        )
    return chain


def _build_evidence_chain_for_missing_counterpart(transactions: List[Transaction]) -> List[EvidenceEvent]:
    """Build evidence chain for missing counterpart detection."""
    ordered = sort_transactions_by_time(transactions)
    chain: List[EvidenceEvent] = []
    
    for txn in ordered:
        chain.append(
            EvidenceEvent(
                transaction_id=txn.id,
                timestamp=txn.timestamp,
                transaction_type=txn.type,
                amount=txn.amount,
                currency=txn.currency,
                reference=txn.reference,
                role="observed",
            )
        )
    return chain


def _build_evidence_chain_for_balance_drift(transactions: List[Transaction]) -> List[EvidenceEvent]:
    """Build evidence chain for balance drift detection."""
    ordered = sort_transactions_by_time(transactions)
    chain: List[EvidenceEvent] = []
    
    for txn in ordered:
        chain.append(
            EvidenceEvent(
                transaction_id=txn.id,
                timestamp=txn.timestamp,
                transaction_type=txn.type,
                amount=txn.amount,
                currency=txn.currency,
                reference=txn.reference,
                role="observed",
            )
        )
    return chain


def enrich_investigation_duplicate(
    discrepancy: Discrepancy, transactions: List[Transaction]
) -> DiscrepancyInvestigation:
    """Enrich investigation for duplicate transaction detection."""
    if not transactions:
        return _build_minimal_investigation(discrepancy)
    
    ordered = sort_transactions_by_time(transactions)
    amounts_match = len(set(t.amount for t in ordered)) == 1
    confidence = _calculate_confidence_for_duplicate(len(ordered), amounts_match)
    
    # Divergence is when the duplicate appears
    divergence_timestamp = ordered[1].timestamp if len(ordered) > 1 else None
    divergence_id = ordered[1].id if len(ordered) > 1 else None
    
    evidence_chain = _build_evidence_chain_for_duplicates(ordered)
    
    return DiscrepancyInvestigation(
        finding_id=discrepancy.id,
        reference=discrepancy.reference,
        expected=discrepancy.expected_value,
        actual=discrepancy.actual_value,
        difference=discrepancy.difference,
        probable_cause=discrepancy.probable_cause or "",
        explanation=discrepancy.investigation_explanation or "",
        timeline=discrepancy.timeline or [],
        root_cause=RootCauseAnalysis(
            hypothesis="Transaction recorded multiple times due to duplicate ingestion or retry loop",
            confidence=confidence,
            reasoning=f"Same transaction ID appears {len(ordered)} times. First occurrence at {ordered[0].timestamp.isoformat()}, duplicate at {divergence_timestamp.isoformat() if divergence_timestamp else 'N/A'}.",
        ),
        divergence=DivergenceInfo(
            transaction_id=divergence_id,
            timestamp=divergence_timestamp,
            description=f"Duplicate transaction {divergence_id} detected",
        ),
        evidence_chain=evidence_chain,
        recommended_action="Verify upstream idempotency controls and retry logic. Check payment gateway for duplicate submissions.",
    )


def enrich_investigation_amount_mismatch(
    discrepancy: Discrepancy, transactions: List[Transaction]
) -> DiscrepancyInvestigation:
    """Enrich investigation for amount mismatch detection."""
    if not transactions:
        return _build_minimal_investigation(discrepancy)
    
    ordered = sort_transactions_by_time(transactions)
    unique_amounts = len(set(t.amount for t in ordered))
    confidence = _calculate_confidence_for_amount_mismatch(len(ordered), unique_amounts)
    
    # Find first transaction with conflicting amount
    reference_amount = ordered[0].amount
    divergence_txn = next((t for t in ordered[1:] if t.amount != reference_amount), None)
    
    evidence_chain = _build_evidence_chain_for_amount_mismatch(ordered)
    
    return DiscrepancyInvestigation(
        finding_id=discrepancy.id,
        reference=discrepancy.reference,
        expected=discrepancy.expected_value,
        actual=discrepancy.actual_value,
        difference=discrepancy.difference,
        probable_cause=discrepancy.probable_cause or "",
        explanation=discrepancy.investigation_explanation or "",
        timeline=discrepancy.timeline or [],
        root_cause=RootCauseAnalysis(
            hypothesis="Settlement amount differs from payment record, possibly due to fees, adjustments, or reconciliation errors",
            confidence=confidence,
            reasoning=f"Transactions with same reference have conflicting amounts: {discrepancy.expected_value} vs {discrepancy.actual_value}. Difference: {discrepancy.difference}.",
        ),
        divergence=DivergenceInfo(
            transaction_id=divergence_txn.id if divergence_txn else None,
            timestamp=divergence_txn.timestamp if divergence_txn else None,
            description=f"Amount mismatch detected: {reference_amount} → {divergence_txn.amount if divergence_txn else 'N/A'}",
        ),
        evidence_chain=evidence_chain,
        recommended_action="Review settlement records, fee adjustments, and currency conversions. Check whether the difference represents fees, tax, or partial processing.",
    )


def enrich_investigation_missing_counterpart(
    discrepancy: Discrepancy, transactions: List[Transaction]
) -> DiscrepancyInvestigation:
    """Enrich investigation for missing counterpart detection."""
    if not transactions:
        return _build_minimal_investigation(discrepancy)
    
    ordered = sort_transactions_by_time(transactions)
    confidence = _calculate_confidence_for_missing_counterpart()
    
    # The missing counterpart divergence is at the end of the timeline
    last_txn = ordered[-1] if ordered else None
    
    evidence_chain = _build_evidence_chain_for_missing_counterpart(ordered)
    
    return DiscrepancyInvestigation(
        finding_id=discrepancy.id,
        reference=discrepancy.reference,
        expected=discrepancy.expected_value,
        actual=discrepancy.actual_value,
        difference=discrepancy.difference,
        probable_cause=discrepancy.probable_cause or "",
        explanation=discrepancy.investigation_explanation or "",
        timeline=discrepancy.timeline or [],
        root_cause=RootCauseAnalysis(
            hypothesis="Counterpart transaction missing or not yet recorded, indicating incomplete settlement flow",
            confidence=confidence,
            reasoning=f"Reference {discrepancy.reference} has only {ordered[0].type} transactions. Expected both debit and credit entries.",
        ),
        divergence=DivergenceInfo(
            transaction_id=last_txn.id if last_txn else None,
            timestamp=last_txn.timestamp if last_txn else None,
            description=f"No corresponding {'credit' if ordered[0].type == 'debit' else 'debit'} found",
        ),
        evidence_chain=evidence_chain,
        recommended_action="Verify payment status with gateway. Check if settlement is pending, reversed, or failed to record on the other side.",
    )


def enrich_investigation_balance_drift(
    discrepancy: Discrepancy, transactions: List[Transaction]
) -> DiscrepancyInvestigation:
    """Enrich investigation for balance drift detection."""
    if not transactions:
        return _build_minimal_investigation(discrepancy)
    
    ordered = sort_transactions_by_time(transactions)
    
    # Calculate totals to inform confidence
    total_credit = sum(t.amount for t in ordered if t.type.lower() == "credit")
    total_debit = sum(t.amount for t in ordered if t.type.lower() == "debit")
    net_total = total_credit - total_debit
    
    confidence = _calculate_confidence_for_balance_drift(net_total, total_credit)
    
    # Divergence is the point where balance becomes uneven
    # This is typically after processing all transactions
    divergence_txn = ordered[-1] if ordered else None
    
    evidence_chain = _build_evidence_chain_for_balance_drift(ordered)
    
    return DiscrepancyInvestigation(
        finding_id=discrepancy.id,
        reference=discrepancy.reference,
        expected=discrepancy.expected_value,
        actual=discrepancy.actual_value,
        difference=discrepancy.difference,
        probable_cause=discrepancy.probable_cause or "",
        explanation=discrepancy.investigation_explanation or "",
        timeline=discrepancy.timeline or [],
        root_cause=RootCauseAnalysis(
            hypothesis="Net cash flow unbalanced, possibly due to missing settlement entry, fees, or adjustments not recorded",
            confidence=confidence,
            reasoning=f"Total credits ({total_credit}) and debits ({total_debit}) do not reconcile. Net imbalance: {abs(net_total)}.",
        ),
        divergence=DivergenceInfo(
            transaction_id=divergence_txn.id if divergence_txn else None,
            timestamp=divergence_txn.timestamp if divergence_txn else None,
            description=f"Balance drift: credits {total_credit} vs debits {total_debit}",
        ),
        evidence_chain=evidence_chain,
        recommended_action="Trace all settlement entries, adjustments, and fees for this reference. Check for missing or reversed transactions.",
    )


def _build_minimal_investigation(discrepancy: Discrepancy) -> DiscrepancyInvestigation:
    """Build minimal investigation when transaction data unavailable."""
    return DiscrepancyInvestigation(
        finding_id=discrepancy.id,
        reference=discrepancy.reference,
        expected=discrepancy.expected_value,
        actual=discrepancy.actual_value,
        difference=discrepancy.difference,
        probable_cause=discrepancy.probable_cause or "",
        explanation=discrepancy.investigation_explanation or "",
        timeline=discrepancy.timeline or [],
    )


def enrich_discrepancy_investigation(discrepancy: Discrepancy, all_transactions: List[Transaction]) -> Discrepancy:
    """Enrich a discrepancy with detailed investigation metadata."""
    # Find transactions related to this discrepancy
    related_ids = set(discrepancy.related_transaction_ids)
    related_txns = [t for t in all_transactions if t.id in related_ids]
    
    # Enrich based on discrepancy type
    if discrepancy.type == "duplicate_transaction":
        discrepancy.investigation = enrich_investigation_duplicate(discrepancy, related_txns)
    elif discrepancy.type == "amount_mismatch":
        discrepancy.investigation = enrich_investigation_amount_mismatch(discrepancy, related_txns)
    elif discrepancy.type == "missing_counterpart":
        discrepancy.investigation = enrich_investigation_missing_counterpart(discrepancy, related_txns)
    elif discrepancy.type == "balance_drift":
        discrepancy.investigation = enrich_investigation_balance_drift(discrepancy, related_txns)
    else:
        discrepancy.investigation = _build_minimal_investigation(discrepancy)
    
    return discrepancy
