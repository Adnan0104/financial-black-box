from fastapi import APIRouter, HTTPException
from app.models import AICopilotRequest, AICopilotResponse
from app.routers.transactions import transactions_store
from app.services.detector import analyze_transactions
from app.services.investigation import enrich_discrepancy_investigation
from app.services.ai.copilot import investigate_with_ai

router = APIRouter()


@router.post("/investigate/ai", response_model=AICopilotResponse)
def investigate_ai_endpoint(request: AICopilotRequest):
    if not transactions_store:
        raise HTTPException(
            status_code=400,
            detail="No transactions uploaded. Upload transaction data before requesting AI analysis.",
        )

    # Detect and enrich all discrepancies to find the requested one
    raw_discrepancies = analyze_transactions(transactions_store)
    target_discrepancy = None

    for disc in raw_discrepancies:
        if disc.id == request.finding_id:
            target_discrepancy = enrich_discrepancy_investigation(disc, transactions_store)
            break

    if not target_discrepancy:
        raise HTTPException(
            status_code=404,
            detail=f"Investigation finding '{request.finding_id}' not found in current dataset.",
        )

    return investigate_with_ai(request, target_discrepancy, transactions_store)
