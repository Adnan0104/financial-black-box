#!/usr/bin/env python3
"""
End-to-End verification script for Phase 4: Visual Financial Debugger.
Tests full pipeline: Upload -> Analyze -> Discrepancy & Intelligence verification.
"""

import json
import urllib.request
import urllib.parse
from pathlib import Path

BASE_URL = "http://127.0.0.1:8000"
CSV_FILE = Path(__file__).parent / "qa_test_data.csv"

def http_request(url, method="GET", data=None, headers=None):
    if headers is None:
        headers = {}
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req) as resp:
        body = resp.read().decode("utf-8")
        return resp.status, json.loads(body) if body else {}

def upload_csv(url, file_path):
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    with open(file_path, "rb") as f:
        file_content = f.read()

    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="file"; filename="{file_path.name}"\r\n'
        f"Content-Type: text/csv\r\n\r\n"
    ).encode("utf-8") + file_content + f"\r\n--{boundary}--\r\n".encode("utf-8")

    headers = {
        "Content-Type": f"multipart/form-data; boundary={boundary}",
        "Content-Length": str(len(body)),
    }

    req = urllib.request.Request(url, data=body, headers=headers, method="POST")
    with urllib.request.urlopen(req) as resp:
        return resp.status, json.loads(resp.read().decode("utf-8"))

def run_test():
    print("=" * 70)
    print("PHASE 4 E2E VERIFICATION: VISUAL FINANCIAL DEBUGGER DATA INTEGRITY")
    print("=" * 70)

    # 1. Health check
    print("\n[1] Checking backend health...")
    status, health = http_request(f"{BASE_URL}/api/health")
    assert status == 200, f"Health check failed: {health}"
    print(f"    [OK] Health check OK: {health}")

    # 2. Clear previous transactions
    print("\n[2] Clearing previous transaction storage...")
    status, cleared = http_request(f"{BASE_URL}/api/transactions", method="DELETE")
    assert status == 200, f"Clear transactions failed: {cleared}"
    print(f"    [OK] Stored transactions cleared: {cleared}")

    # 3. Upload real CSV data
    print(f"\n[3] Uploading real transaction dataset: {CSV_FILE.name}...")
    status, upload_data = upload_csv(f"{BASE_URL}/api/transactions", CSV_FILE)
    assert status == 200, f"Upload failed: {upload_data}"
    print(f"    [OK] Uploaded {upload_data.get('count')} transactions successfully")
    assert len(upload_data.get("errors", [])) == 0, f"Unexpected upload errors: {upload_data.get('errors')}"

    # 4. Fetch stored transactions
    print("\n[4] Fetching stored transactions...")
    status, txns_data = http_request(f"{BASE_URL}/api/transactions")
    assert status == 200, f"Get transactions failed: {txns_data}"
    txns = txns_data.get("transactions", [])
    print(f"    [OK] Retrieved {len(txns)} transactions from in-memory store")

    # 5. Run investigation analysis
    print("\n[5] Executing investigation analysis (POST /api/analyze)...")
    status, analysis = http_request(f"{BASE_URL}/api/analyze", method="POST")
    assert status == 200, f"Analysis failed: {analysis}"
    summary = analysis.get("summary", {})
    discrepancies = analysis.get("discrepancies", [])
    print(f"    [OK] Analysis complete. Discrepancies found: {summary.get('discrepancies_found')}")
    print(f"      - Critical: {summary.get('critical')}")
    print(f"      - High: {summary.get('high')}")
    print(f"      - Medium: {summary.get('medium')}")
    print(f"      - Low: {summary.get('low')}")

    # 6. Verify each discrepancy category has complete data for Visual Debugger
    print("\n[6] Verifying graph visual data sources across discrepancy types...")
    type_counts = {}
    for d in discrepancies:
        t = d.get("type")
        type_counts[t] = type_counts.get(t, 0) + 1
        inv = d.get("investigation", {})
        assert inv is not None, f"Missing investigation in discrepancy {d.get('id')}"
        assert "evidence_chain" in inv, f"Missing evidence_chain in discrepancy {d.get('id')}"
        assert "root_cause" in inv, f"Missing root_cause in discrepancy {d.get('id')}"
        assert "divergence" in inv, f"Missing divergence in discrepancy {d.get('id')}"
        assert len(d.get("related_transaction_ids", [])) > 0, f"Missing related_transaction_ids in {d.get('id')}"

    for t, count in type_counts.items():
        print(f"    [OK] Type '{t}': {count} findings ready for visual debugging")

    print("\n" + "=" * 70)
    print("ALL BACKEND & DATA CONTRACT CHECKS PASSED SUCCESSFULLY!")
    print("=" * 70)
    return True

if __name__ == "__main__":
    run_test()
