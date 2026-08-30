"use client"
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

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiService.getTransactions();
      setTransactions(response.transactions);
      setUploadErrors([]);
    } catch (error: any) {
      console.error('Failed to load transactions:', error);
      setUploadErrors(prev => [...prev, 'Failed to load transactions. Please try again.']);
    } finally {
      setIsLoading(false);
    }
  }, [apiService]);

  const handleUpload = useCallback(async (result: UploadResponse) => {
    setIsUploading(false);
    setAnalysisResult(null);
    setSelectedDiscrepancyId(null);
    if (result.errors.length > 0) {
      setUploadErrors(result.errors);
    }
    await loadTransactions();
  }, [loadTransactions]);

  const handleUploadError = useCallback((error: string) => {
    setIsUploading(false);
    setUploadErrors(prev => [...prev, error]);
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
      console.error('Failed to clear transactions:', error);
      setUploadErrors(prev => [...prev, 'Failed to clear transactions. Please try again.']);
    }
  }, [apiService]);

  const handleAnalyze = useCallback(async () => {
    if (transactions.length === 0) {
      setUploadErrors(['No transactions available for investigation. Upload a CSV first.']);
      return;
    }

    setIsAnalyzing(true);
    setUploadErrors([]);
    try {
      const result = await apiService.analyzeTransactions();
      setAnalysisResult(result);
      setSelectedDiscrepancyId(result.discrepancies[0]?.id ?? null);
    } catch (error: any) {
      console.error('Failed to analyze transactions:', error);
      setUploadErrors([error.message || 'Analysis failed.']);
      setAnalysisResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  }, [apiService, transactions.length]);

  const selectedDiscrepancy = analysisResult?.discrepancies.find((item) => item.id === selectedDiscrepancyId) ?? null;
  const relatedTransactionIds = new Set(selectedDiscrepancy?.related_transaction_ids ?? []);
  const summary = analysisResult?.summary ?? {
    ...EMPTY_SUMMARY,
    transactions_analyzed: transactions.length,
  };

  let status: InvestigationStatus = 'READY';
  if (uploadErrors.length > 0) status = 'ERROR';
  else if (isAnalyzing) status = 'ANALYZING';
  else if (transactions.length > 0 && analysisResult) status = analysisResult.summary.discrepancies_found > 0 ? 'INVESTIGATION_COMPLETE' : 'NO_ISSUES_FOUND';
  else if (transactions.length > 0) status = 'DATA_READY';

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-4 border-b border-zinc-800 pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-zinc-400">Transaction Investigation Engine</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Financial Black Box</h1>
          </div>

          <div className="flex items-center gap-4">
            <StatusIndicator status={status} count={transactions.length || undefined} />
          </div>
        </header>

        {uploadErrors.length > 0 && (
          <div className="mb-6 rounded-xl border border-red-900/60 bg-red-950/30 p-4 text-red-200">
            <div className="font-medium">Investigation error</div>
            <div className="mt-2 space-y-1 text-sm text-red-200/90">
              {uploadErrors.map((error, index) => (
                <div key={index}>{error}</div>
              ))}
            </div>
          </div>
        )}

        {transactions.length === 0 && !isLoading ? (
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-8 shadow-2xl shadow-zinc-950/40">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-sm uppercase tracking-[0.2em] text-zinc-400">Upload data</p>
              <h2 className="mt-3 text-4xl font-semibold text-white">Trace financial inconsistencies to their source.</h2>
              <p className="mt-4 text-base text-zinc-300">
                Upload transaction records to reconstruct financial activity, detect divergence, and investigate inconsistencies.
              </p>
              <div className="mt-8">
                <UploadArea
                  onUpload={handleUpload}
                  onError={handleUploadError}
                  onUploadStart={handleUploadStart}
                  isUploading={isUploading}
                />
              </div>
              <div className="mt-8 rounded-xl border border-zinc-800 bg-zinc-950/80 p-4 text-left">
                <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Expected CSV schema</p>
                <div className="mt-3 grid gap-1 text-sm text-zinc-300 sm:grid-cols-3">
                  <span>id</span>
                  <span>timestamp</span>
                  <span>amount</span>
                  <span>currency</span>
                  <span>type</span>
                  <span>reference</span>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="space-y-8">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Investigation Summary</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Financial review</h2>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <AnalysisButton onClick={handleAnalyze} isLoading={isAnalyzing} disabled={transactions.length === 0} />
                  <button
                    type="button"
                    onClick={handleClear}
                    className="rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800"
                  >
                    Clear Investigation Data
                  </button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <InvestigationSummary summary={summary} />
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.1fr,2fr]">
              <div className="space-y-6">
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-white">Findings</h3>
                    <span className="text-xs uppercase tracking-[0.12em] text-zinc-500">
                      {analysisResult?.discrepancies.length ?? 0} found
                    </span>
                  </div>
                  <FindingsPanel
                    discrepancies={analysisResult?.discrepancies ?? []}
                    selectedId={selectedDiscrepancyId}
                    onSelect={setSelectedDiscrepancyId}
                  />
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                  <InvestigationDetail discrepancy={selectedDiscrepancy} />
                </div>
              </div>

              <div className="space-y-6">
                <FinancialFlowGraph
                  discrepancy={selectedDiscrepancy}
                  transactions={transactions}
                />

                <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                  <FinancialTimeline discrepancy={selectedDiscrepancy} />
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-white">Transaction evidence</h3>
                    <span className="text-xs uppercase tracking-[0.12em] text-zinc-500">{transactions.length} entries</span>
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
