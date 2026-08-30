"use client"
import { useState, useCallback, useEffect } from 'react';
import { UploadArea } from '@/components/UploadArea';
import { TransactionTable } from '@/components/TransactionTable';
import { ApiService, Transaction, UploadResponse } from '@/lib/api';

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiService] = useState(() => new ApiService());

  // Load transactions on initial mount
  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiService.getTransactions();
      setTransactions(response.transactions);
      setUploadErrors([]); // Clear errors when refreshing data
    } catch (error: any) {
      console.error('Failed to load transactions:', error);
      setUploadErrors(prev => [...prev, 'Failed to load transactions. Please try again.']);
    } finally {
      setIsLoading(false);
    }
  }, [apiService]);

  const handleUpload = useCallback(async (result: UploadResponse) => {
    setIsUploading(false);
    if (result.errors.length > 0) {
      setUploadErrors(result.errors);
    }
    // Reload transactions to get updated list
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
      await loadTransactions();
    } catch (error: any) {
      console.error('Failed to clear transactions:', error);
      setUploadErrors(prev => [...prev, 'Failed to clear transactions. Please try again.']);
    }
  }, [apiService, loadTransactions]);

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight mb-4">
            Financial Black Box
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-2">
            AI-powered financial debugger
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Upload your CSV transaction files to begin investigation
          </p>
        </div>

        {/* Error Messages */}
        {uploadErrors.length > 0 && (
          <div className="mb-8">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-md" role="alert">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 001.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293 1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium">Upload Errors</h3>
                  <div className="mt-2 text-sm space-y-1">
                    {uploadErrors.map((error, index) => (
                      <p key={index}>{error}</p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content - Either Upload Area or Transaction View */}
        {transactions.length === 0 && !isLoading ? (
          // Empty state - show upload area
          <UploadArea
            onUpload={handleUpload}
            onError={handleUploadError}
            onUploadStart={handleUploadStart}
            isUploading={isUploading}
          />
        ) : (
          // Data loaded - show transaction table
          <TransactionTable
            transactions={transactions}
            isLoading={isLoading}
            onRefresh={handleRefresh}
            onClear={handleClear}
          />
        )}
      </div>
    </main>
  );
}
