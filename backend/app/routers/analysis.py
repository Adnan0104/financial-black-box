from fastapi import APIRouter, HTTPException

from app.models import AnalysisResponse, AnalysisSummary
from app.services.detector import analyze_transactions
from app.services.investigation import enrich_discrepancy_investigation
from app.routers.transactions import transactions_store

router = APIRouter()


@router.post("/analyze", response_model=AnalysisResponse)
def analyze_transactions_route():
    if not transactions_store:
        raise HTTPException(status_code=400, detail="No transactions have been uploaded yet.")

    discrepancies = analyze_transactions(transactions_store)
    
    # Enrich each discrepancy with investigation intelligence
    enriched_discrepancies = [
        enrich_discrepancy_investigation(d, transactions_store) 
        for d in discrepancies
    ]
    
    summary = {
        "transactions_analyzed": len(transactions_store),
        "discrepancies_found": len(enriched_discrepancies),
        "critical": sum(1 for d in enriched_discrepancies if d.severity == "critical"),
        "high": sum(1 for d in enriched_discrepancies if d.severity == "high"),
        "medium": sum(1 for d in enriched_discrepancies if d.severity == "medium"),
        "low": sum(1 for d in enriched_discrepancies if d.severity == "low"),
    }

    return AnalysisResponse(
        summary=AnalysisSummary(**summary),
        discrepancies=enriched_discrepancies,
    )
