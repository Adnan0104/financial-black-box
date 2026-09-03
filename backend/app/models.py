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

class TimelineEvent(BaseModel):
    id: str
    timestamp: datetime
    amount: float
    currency: str
    type: str
    reference: str
    is_divergence_point: bool = False


class RootCauseAnalysis(BaseModel):
    """Deterministic root cause hypothesis with confidence scoring."""
    hypothesis: str
    confidence: float  # 0.0-1.0
    reasoning: str


class DivergenceInfo(BaseModel):
    """Details about where the financial flow first diverged."""
    transaction_id: Optional[str] = None
    timestamp: Optional[datetime] = None
    description: str


class EvidenceEvent(BaseModel):
    """Chronological evidence event in the investigation chain."""
    transaction_id: str
    timestamp: datetime
    transaction_type: str  # debit or credit
    amount: float
    currency: str
    reference: str
    role: str  # expected, observed, conflicting, duplicate, missing_counterpart, divergence_point


class DiscrepancyInvestigation(BaseModel):
    finding_id: str
    reference: Optional[str] = None
    expected: Optional[float] = None
    actual: Optional[float] = None
    difference: Optional[float] = None
    probable_cause: str
    explanation: str
    timeline: List[TimelineEvent] = []
    # Phase 3 extensions (backward compatible, all optional)
    root_cause: Optional[RootCauseAnalysis] = None
    divergence: Optional[DivergenceInfo] = None
    evidence_chain: List[EvidenceEvent] = []
    recommended_action: Optional[str] = None


class Discrepancy(BaseModel):
    id: str
    type: str
    severity: str
    title: str
    description: str
    reference: Optional[str] = None
    expected_value: Optional[float] = None
    actual_value: Optional[float] = None
    difference: Optional[float] = None
    related_transaction_ids: List[str] = []
    evidence: Dict[str, Any] = {}
    first_divergence: bool = False
    detected_at: datetime
    probable_cause: Optional[str] = None
    investigation_explanation: Optional[str] = None
    timeline: List[TimelineEvent] = []
    investigation: Optional[DiscrepancyInvestigation] = None

class AnalysisSummary(BaseModel):
    transactions_analyzed: int
    discrepancies_found: int
    critical: int = 0
    high: int = 0
    medium: int = 0
    low: int = 0

class AnalysisResponse(BaseModel):
    summary: AnalysisSummary
    discrepancies: List[Discrepancy]


class AICopilotRequest(BaseModel):
    finding_id: str
    query: str
    quick_prompt: Optional[str] = None
    chat_history: Optional[List[Dict[str, str]]] = []


class AICopilotResponse(BaseModel):
    finding_id: str
    status: str  # "ok", "unconfigured", "error"
    answer: str
    confirmed_facts: List[str] = []
    likely_hypotheses: List[str] = []
    recommended_checks: List[str] = []
    divergence_summary: Optional[str] = None
    provider: str = "offline"
    model: str = "none"

