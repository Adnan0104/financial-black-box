"use client";

import { useState, useCallback, useEffect } from 'react';
import { UploadArea } from '@/components/UploadArea';
import { TransactionTable } from '@/components/TransactionTable';
import { AnalysisButton } from '@/components/AnalysisButton';
import { InvestigationSummary } from '@/components/InvestigationSummary';
import { StatusIndicator, InvestigationStatus } from '@/components/StatusIndicator';
import { FindingsPanel } from '@/components/FindingsPanel';
import { InvestigationDetail } from '@/components/InvestigationDetail';
import { FinancialTimeline } from '@/components/FinancialTimeline';
import { FinancialFlowGraph } from '@/components/visualization/FinancialFlowGraph';
import { AICopilotPanel } from '@/components/AICopilotPanel';
import { ApiService, Transaction, UploadResponse, AnalysisResponse } from '@/lib/api';

const EMPTY_SUMMARY = {
  transactions_analyzed: 0,
  discrepancies_found: 0,
  critical: 0,
  high: 0,
  medium: 0,
  low: 0,
};

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [selectedDiscrepancyId, setSelectedDiscrepancyId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [apiService] = useState(() => new ApiService());

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiService.getTransactions();
      setTransactions(response.transactions);
      setUploadErrors([]);
    } catch (error: any) {
      console.error("Failed to load transactions:", error);
      setUploadErrors((prev) => [...prev, "Failed to load transactions. Please try again."]);
    } finally {
      setIsLoading(false);
    }
  }, [apiService]);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  const handleUpload = useCallback(async (result: UploadResponse) => {
    setIsUploading(false);
    setAnalysisResult(null);
    setSelectedDiscrepancyId(null);
    setUploadErrors(result.errors);
    if (result.count > 0) {
      setTransactions(result.transactions);
      return;
    }
    try {
      const response = await apiService.getTransactions();
      setTransactions(response.transactions);
    } catch {
      setTransactions([]);
    }
  }, [apiService]);

  const handleUploadError = useCallback((error: string) => {
    setIsUploading(false);
    setUploadErrors((prev) => [...prev, error]);
  }, []);

  const handleUploadStart = useCallback(() => {
    setIsUploading(true);
    setUploadErrors([]);
  }, []);

  const handleRefresh = useCallback(async () => {
    await loadTransactions();
  }, [loadTransactions]);

  const handleClear = useCallback(async () => {
    try {
      await apiService.clearTransactions();
      setTransactions([]);
      setAnalysisResult(null);
      setSelectedDiscrepancyId(null);
      setUploadErrors([]);
    } catch (error: any) {
      console.error("Failed to clear transactions:", error);
      setUploadErrors((prev) => [...prev, "Failed to clear transactions. Please try again."]);
    }
  }, [apiService]);

  const handleAnalyze = useCallback(async () => {
    if (transactions.length === 0) {
      setUploadErrors(["No transactions available for investigation. Upload a CSV first."]);
      return;
    }
    setIsAnalyzing(true);
    setUploadErrors([]);
    try {
      const result = await apiService.analyzeTransactions();
      setAnalysisResult(result);
      setSelectedDiscrepancyId(result.discrepancies[0]?.id ?? null);
    } catch (error: any) {
      console.error("Failed to analyze transactions:", error);
      setUploadErrors([error.message || "Analysis failed."]);
      setAnalysisResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  }, [apiService, transactions.length]);

  const selectedDiscrepancy =
    analysisResult?.discrepancies.find((item) => item.id === selectedDiscrepancyId) ?? null;
  const relatedTransactionIds = new Set(selectedDiscrepancy?.related_transaction_ids ?? []);
  const summary = analysisResult?.summary ?? {
    ...EMPTY_SUMMARY,
    transactions_analyzed: transactions.length,
  };

  let status: InvestigationStatus = "READY";
  if (uploadErrors.length > 0) status = "ERROR";
  else if (isAnalyzing) status = "ANALYZING";
  else if (transactions.length > 0 && analysisResult)
    status = analysisResult.summary.discrepancies_found > 0
      ? "INVESTIGATION_COMPLETE"
      : "NO_ISSUES_FOUND";
  else if (transactions.length > 0) status = "DATA_READY";

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 antialiased selection:bg-indigo-500 selection:text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-4 border-b border-zinc-800 pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse" />
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400">
                Transaction Investigation Engine
              </p>
            </div>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              Financial Black Box
              <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-xs font-mono font-normal text-zinc-400">
                Investigation Workspace
              </span>
            </h1>
            <p className="mt-1 text-sm text-zinc-300">
              Debug money like you debug code.
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Deterministic engine finds the facts. AI interprets them. Nothing is invented.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <StatusIndicator status={status} count={transactions.length || undefined} />
          </div>
        </header>

        {uploadErrors.length > 0 && (
          <div className="mb-6 rounded-2xl border border-red-900/80 bg-red-950/40 p-4 text-red-200 shadow-xl">
            <div className="font-semibold text-xs uppercase tracking-wider text-red-400">Investigation Error</div>
            <div className="mt-2 space-y-1 text-xs text-red-200/90 font-mono">
              {uploadErrors.map((error, index) => (
                <div key={index}>{error}</div>
              ))}
            </div>
          </div>
        )}

        {transactions.length === 0 && !isLoading ? (
          <section className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-8 shadow-2xl backdrop-blur">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center rounded-full border border-indigo-800/80 bg-indigo-950/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-300 mb-3">
                Mission Control Ingestion
              </span>
              <h2 className="text-3xl font-bold text-white sm:text-4xl">
                Trace financial inconsistencies to their root source.
              </h2>
              <p className="mt-3 text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed">
                Upload real merchant and ledger CSV records. Financial Black Box reconstructs transactions, verifies invariants deterministically, and interprets evidence with AI.
              </p>
              <div className="mt-8">
                <UploadArea
                  onUpload={handleUpload}
                  onError={handleUploadError}
                  onUploadStart={handleUploadStart}
                  isUploading={isUploading}
                />
              </div>
              <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950/80 p-4 text-left">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-3">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-500 font-bold">
                    Expected CSV Contract Schema
                  </p>
                  <span className="text-[10px] font-mono text-zinc-400">UTF-8 / ISO-8601</span>
                </div>
                <div className="grid gap-2 text-xs sm:grid-cols-3 font-mono text-zinc-300">
                  {["id","timestamp","amount","currency","type","reference"].map(field => (
                    <div key={field} className="rounded-lg bg-zinc-900 p-2 border border-zinc-800">
                      <span className="text-indigo-400 font-bold block">{field}</span>
                      <span className="text-[10px] text-zinc-500">Unique Txn ID</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="space-y-6">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5 shadow-xl backdrop-blur">
              <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-zinc-800 pb-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Investigation Summary
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-white">Financial Invariant Review</h2>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <AnalysisButton onClick={handleAnalyze} isLoading={isAnalyzing} disabled={transactions.length === 0} />
                  <button
                    type="button"
                    onClick={handleClear}
                    className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-800 hover:text-white"
                  >
                    Clear Workspace
                  </button>
                </div>
              </div>
              <ol className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-6 text-[10px] uppercase tracking-wider font-semibold">
                {[
                  { label: "1. Upload", active: transactions.length > 0 },
                  { label: "2. Detect", active: Boolean(analysisResult) },
                  { label: "3. Investigate", active: Boolean(selectedDiscrepancy) },
                  { label: "4. Divergence", active: Boolean(selectedDiscrepancy?.investigation?.divergence) },
                  { label: "5. Evidence", active: Boolean(selectedDiscrepancy?.investigation?.evidence_chain?.length) },
                  { label: "6. Action", active: Boolean(selectedDiscrepancy?.investigation?.recommended_action) },
                ].map((step) => (
                  <li
                    key={step.label}
                    className={`rounded-lg border px-2.5 py-1.5 ${
                      step.active
                        ? "border-indigo-700 bg-indigo-950/50 text-indigo-200"
                        : "border-zinc-800 bg-zinc-950/80 text-zinc-500"
                    }`}
                  >
                    {step.label}
                  </li>
                ))}
              </ol>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <InvestigationSummary summary={summary} />
              </div>
            </div>

            {analysisResult && analysisResult.summary.discrepancies_found === 0 && (
              <div className="rounded-2xl border border-emerald-800/80 bg-emerald-950/40 p-6 text-center shadow-xl">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-950 border border-emerald-700 text-emerald-400 mx-auto mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-base font-bold text-emerald-200">All Financial Invariants Reconciled</h3>
                <p className="mt-1 text-xs text-emerald-300/80 max-w-md mx-auto">
                  Every debit and credit balanced perfectly. No duplicate identifiers, amount mismatches, or unilateral orphans were detected.
                </p>
              </div>
            )}

            <div className="grid gap-6 xl:grid-cols-[1.05fr,1.95fr]">
              <div className="space-y-6">
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5 shadow-xl backdrop-blur">
                  <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
                    <h3 className="text-base font-semibold text-white">Discrepancy Findings</h3>
                    <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] font-mono font-bold text-zinc-300">
                      {analysisResult?.discrepancies.length ?? 0} Detected
                    </span>
                  </div>
                  {!analysisResult ? (
                    <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/80 p-5 text-sm text-zinc-500">
                      Dataset loaded. Run a full investigation to detect discrepancies from the uploaded ledger.
                    </div>
                  ) : (
                    <FindingsPanel
                      discrepancies={analysisResult.discrepancies}
                      selectedId={selectedDiscrepancyId}
                      onSelect={setSelectedDiscrepancyId}
                    />
                  )}
                </div>
                <InvestigationDetail discrepancy={selectedDiscrepancy} />
              </div>

              <div className="space-y-6">
                <AICopilotPanel
                  selectedDiscrepancy={selectedDiscrepancy}
                  apiService={apiService}
                />
                <FinancialFlowGraph
                  discrepancy={selectedDiscrepancy}
                  transactions={transactions}
                />
                <FinancialTimeline discrepancy={selectedDiscrepancy} />
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5 shadow-xl backdrop-blur">
                  <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
                    <div>
                      <h3 className="text-base font-semibold text-white">Raw Transaction Evidence</h3>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
                        Immutable Ledger Record
                      </p>
                    </div>
                    <span className="font-mono text-xs text-zinc-400">
                      {transactions.length} total entries
                    </span>
                  </div>
                  <TransactionTable
                    transactions={transactions}
                    isLoading={isLoading}
                    onRefresh={handleRefresh}
                    onClear={handleClear}
                    selectedTransactionIds={relatedTransactionIds}
                  />
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
