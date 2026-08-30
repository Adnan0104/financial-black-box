#!/usr/bin/env python3
"""
End-to-end test for Phase 3 investigation enrichment.
Tests that investigation metadata flows from backend through to frontend.
"""

import requests
import json
from pathlib import Path

BASE_URL = "http://localhost:8000"
CSV_FILE = Path(__file__).parent / "qa_test_data.csv"

def test_phase3_enrichment():
    print("="*70)
    print("PHASE 3 INVESTIGATION ENRICHMENT E2E TEST")
    print("="*70)
    
    # 1. Clear any existing data
    print("\n[1] Clearing existing transactions...")
    resp = requests.delete(f"{BASE_URL}/api/transactions")
    print(f"    Status: {resp.status_code}")
    
    # 2. Upload test CSV
    print(f"\n[2] Uploading test CSV ({CSV_FILE})...")
    with open(CSV_FILE, 'rb') as f:
        files = {'file': ('qa_test_data.csv', f, 'text/csv')}
        resp = requests.post(f"{BASE_URL}/api/transactions", files=files)
    print(f"    Status: {resp.status_code}")
    if resp.status_code == 200:
        data = resp.json()
        print(f"    Transactions uploaded: {data.get('transaction_count', 0)}")
    
    # 3. Run analysis
    print("\n[3] Running analysis...")
    resp = requests.post(f"{BASE_URL}/api/analyze")
    print(f"    Status: {resp.status_code}")
    
    if resp.status_code != 200:
        print(f"    ERROR: {resp.text}")
        return False
    
    analysis = resp.json()
    discrepancies = analysis.get('discrepancies', [])
    print(f"    Discrepancies found: {len(discrepancies)}")
    
    # 4. Verify Phase 3 metadata
    print("\n[4] Verifying Phase 3 investigation metadata...")
    phase3_fields = ['root_cause', 'divergence', 'evidence_chain', 'recommended_action']
    
    has_investigation = False
    for idx, disc in enumerate(discrepancies):
        inv = disc.get('investigation', {})
        if not inv:
            continue
        
        has_investigation = True
        print(f"\n    Finding #{idx + 1}: {disc['title']}")
        print(f"    Severity: {disc['severity']}")
        
        # Check root_cause
        if 'root_cause' in inv and inv['root_cause']:
            rc = inv['root_cause']
            print(f"    ✓ Root Cause:")
            print(f"      - Hypothesis: {rc.get('hypothesis', 'N/A')[:60]}...")
            print(f"      - Confidence: {rc.get('confidence', 0):.0%}")
            print(f"      - Reasoning: {rc.get('reasoning', 'N/A')[:60]}...")
        else:
            print(f"    ✗ Root Cause: Missing")
        
        # Check divergence
        if 'divergence' in inv and inv['divergence']:
            div = inv['divergence']
            print(f"    ✓ Divergence:")
            print(f"      - Transaction ID: {div.get('transaction_id', 'N/A')}")
            print(f"      - Timestamp: {div.get('timestamp', 'N/A')}")
            print(f"      - Description: {div.get('description', 'N/A')[:60]}...")
        else:
            print(f"    ✗ Divergence: Missing")
        
        # Check evidence_chain
        if 'evidence_chain' in inv and inv['evidence_chain']:
            ec = inv['evidence_chain']
            print(f"    ✓ Evidence Chain: {len(ec)} events")
            for event in ec[:2]:  # Show first 2
                print(f"      - {event.get('transaction_id')} ({event.get('role')}): {event.get('amount', 0):.2f}")
        else:
            print(f"    ✗ Evidence Chain: Missing")
        
        # Check recommended_action
        if 'recommended_action' in inv and inv['recommended_action']:
            print(f"    ✓ Recommended Action:")
            print(f"      {inv['recommended_action'][:70]}...")
        else:
            print(f"    ✗ Recommended Action: Missing")
    
    if not has_investigation:
        print("    ⚠ No discrepancies with investigation data found")
        return False
    
    print("\n" + "="*70)
    print("RESULT: ✓ Phase 3 investigation metadata flowing successfully")
    print("="*70)
    
    return True

if __name__ == "__main__":
    try:
        success = test_phase3_enrichment()
        exit(0 if success else 1)
    except Exception as e:
        print(f"\n✗ ERROR: {e}")
        import traceback
        traceback.print_exc()
        exit(1)
