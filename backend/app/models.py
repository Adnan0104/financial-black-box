from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime

class TransactionBase(BaseModel):
    id: str
    timestamp: datetime
    amount: float
    currency: str
    type: str  # debit or credit
    reference: str
    metadata: Optional[Dict[str, Any]] = None

class Transaction(TransactionBase):
    pass

class TransactionList(BaseModel):
    transactions: list[Transaction]
    count: int

class UploadResponse(BaseModel):
    transactions: list[Transaction]
    count: int
    errors: List[str] = []
