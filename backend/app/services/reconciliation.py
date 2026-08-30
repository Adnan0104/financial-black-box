from __future__ import annotations

from collections import defaultdict
from datetime import datetime
from typing import Dict, Iterable, List, Optional, Tuple

from app.models import Transaction


def group_transactions_by_reference(transactions: Iterable[Transaction]) -> Dict[str, List[Transaction]]:
    grouped: Dict[str, List[Transaction]] = defaultdict(list)
    for transaction in transactions:
        grouped[transaction.reference].append(transaction)
    return grouped


def sort_transactions_by_time(transactions: Iterable[Transaction]) -> List[Transaction]:
    return sorted(transactions, key=lambda txn: txn.timestamp)


def get_duplicate_key(transaction: Transaction) -> Tuple[str, str, str]:
    return (transaction.id, transaction.amount, transaction.type)


def get_reference_group_key(transaction: Transaction) -> str:
    return transaction.reference or ""
