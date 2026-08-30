# PowerShell E2E test for Phase 3 investigation enrichment

Write-Host "========================================================================"
Write-Host "PHASE 3 INVESTIGATION ENRICHMENT E2E TEST"
Write-Host "========================================================================" -ForegroundColor Green

$baseUrl = "http://localhost:8000"
$csvFile = "C:\Users\Dell\Documents\ChatGPT\DEBUGGER\financial-black-box\qa_test_data.csv"

# 1. Clear existing data
Write-Host "`n[1] Clearing existing transactions..."
$resp = Invoke-RestMethod -Uri "$baseUrl/api/transactions" -Method Delete -ErrorAction SilentlyContinue
Write-Host "    Cleared" -ForegroundColor Green

# 2. Upload test CSV
Write-Host "`n[2] Uploading test CSV..."
$multipartContent = New-Object System.Net.Http.MultipartFormDataContent
$fileStream = [System.IO.File]::OpenRead($csvFile)
$fileContent = New-Object System.Net.Http.StreamContent($fileStream)
$fileContent.Headers.ContentType = New-Object System.Net.Http.Headers.MediaTypeHeaderValue("text/csv")
$multipartContent.Add($fileContent, "file", "qa_test_data.csv")

$httpClient = New-Object System.Net.Http.HttpClient
$response = $httpClient.PostAsync("$baseUrl/api/transactions", $multipartContent).Result
$uploadResult = $response.Content.ReadAsStringAsync().Result | ConvertFrom-Json

Write-Host "    Status: $($response.StatusCode)"
Write-Host "    Transactions uploaded: $($uploadResult.count)" -ForegroundColor Green

# 3. Run analysis
Write-Host "`n[3] Running analysis..."
$resp = Invoke-RestMethod -Uri "$baseUrl/api/analyze" -Method Post
$discrepancies = $resp.discrepancies

Write-Host "    Discrepancies found: $($discrepancies.Count)" -ForegroundColor Yellow

# 4. Verify Phase 3 metadata
Write-Host "`n[4] Verifying Phase 3 investigation metadata..."

$phase3Count = 0
$totalInvestigations = 0

foreach ($idx in 0..($discrepancies.Count - 1)) {
    $disc = $discrepancies[$idx]
    $inv = $disc.investigation
    
    if ($inv) {
        $totalInvestigations++
        
        Write-Host "`n    Finding #$($idx + 1): $($disc.title)"
        Write-Host "    Severity: $($disc.severity)"
        
        # Check Phase 3 fields
        if ($inv.root_cause) {
            Write-Host "    [OK] Root Cause:"
            Write-Host "      Hypothesis: $($inv.root_cause.hypothesis)"
            Write-Host "      Confidence: $($inv.root_cause.confidence)"
            $phase3Count++
        } else {
            Write-Host "    [MISSING] Root Cause" -ForegroundColor Red
        }
        
        if ($inv.divergence) {
            Write-Host "    [OK] Divergence: $($inv.divergence.transaction_id)"
            $phase3Count++
        } else {
            Write-Host "    [MISSING] Divergence" -ForegroundColor Red
        }
        
        if ($inv.evidence_chain) {
            Write-Host "    [OK] Evidence Chain: $($inv.evidence_chain.Count) events"
            $phase3Count++
        } else {
            Write-Host "    [MISSING] Evidence Chain" -ForegroundColor Red
        }
        
        if ($inv.recommended_action) {
            Write-Host "    [OK] Recommended Action present"
            $phase3Count++
        } else {
            Write-Host "    [MISSING] Recommended Action" -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "========================================================================"
if ($phase3Count -ge 4) {
    Write-Host "SUCCESS: Phase 3 investigation metadata flowing" -ForegroundColor Green
    Write-Host "Found $totalInvestigations investigations with enriched metadata" -ForegroundColor Green
} else {
    Write-Host "FAILURE: Phase 3 metadata incomplete" -ForegroundColor Red
}
Write-Host "========================================================================" -ForegroundColor Green
