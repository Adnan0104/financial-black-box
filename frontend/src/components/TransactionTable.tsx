"use client";

import React from 'react';
import { Transaction } from '@/lib/api';

interface TransactionTableProps {
  transactions: Transaction[];
  isLoading?: boolean;
  onRefresh: () => Promise<void>;
  onClear: () => Promise<void>;
  selectedTransactionIds?: Set<string>;
}

export function TransactionTable({
  transactions,
  isLoading = false,
  onRefresh,
  onClear,
  selectedTransactionIds = new Set(),
}: TransactionTableProps) {
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <svg
          className="animate-spin -ml-1 mr-3 h-6 w-6 text-zinc-400 inline"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
        <span className="ml-2 text-xs text-zinc-400">Loading verified transactions...</span>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-xs text-zinc-500">
          No transactions uploaded yet. Upload a valid CSV file to get started.
        </p>
      </div>
    );
  }

  const totalCredits = transactions
    .filter((t) => t.type.toLowerCase() === 'credit')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalDebits = transactions
    .filter((t) => t.type.toLowerCase() === 'debit')
    .reduce((sum, t) => sum + t.amount, 0);

  const currencies = [...new Set(transactions.map((t) => t.currency))];

  return (
    <div className="space-y-4">
      {/* Metric summary mini cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-800">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Records</p>
          <p className="mt-1 text-xl font-bold font-mono text-zinc-100">{transactions.length}</p>
        </div>

        <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-800">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Total Credits</p>
          <p className="mt-1 text-xl font-bold font-mono text-emerald-400">+${totalCredits.toFixed(2)}</p>
        </div>

        <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-800">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Total Debits</p>
          <p className="mt-1 text-xl font-bold font-mono text-rose-400">-${totalDebits.toFixed(2)}</p>
        </div>

        <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-800">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Currencies</p>
          <p className="mt-1 text-base font-bold font-mono text-zinc-300">{currencies.join(', ')}</p>
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={onRefresh}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-zinc-800 bg-zinc-900 rounded-lg text-xs font-medium text-zinc-300 hover:border-zinc-600 hover:bg-zinc-800 transition"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-14.736-2M15 9H8m0 0L8 8m0 0l1-1m-1 1l1-1" />
            </svg>
            Refresh
          </button>

          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-zinc-800 bg-zinc-900 rounded-lg text-xs font-medium text-zinc-400 hover:border-rose-800 hover:bg-rose-950/30 hover:text-rose-300 transition"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Clear Data
          </button>
        </div>

        <div className="text-xs text-zinc-500 font-mono">
          {selectedTransactionIds.size > 0 ? (
            <span className="text-indigo-400 font-semibold">
              {selectedTransactionIds.size} related row{selectedTransactionIds.size !== 1 ? 's' : ''} highlighted
            </span>
          ) : (
            `Showing ${transactions.length} entries`
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950/80">
        <table className="min-w-full divide-y divide-zinc-800 text-xs">
          <thead className="bg-zinc-900/90 text-zinc-400">
            <tr>
              <th className="px-4 py-2.5 text-left font-semibold uppercase tracking-wider">ID</th>
              <th className="px-4 py-2.5 text-left font-semibold uppercase tracking-wider">Timestamp</th>
              <th className="px-4 py-2.5 text-left font-semibold uppercase tracking-wider">Type</th>
              <th className="px-4 py-2.5 text-right font-semibold uppercase tracking-wider">Amount</th>
              <th className="px-4 py-2.5 text-left font-semibold uppercase tracking-wider">Currency</th>
              <th className="px-4 py-2.5 text-left font-semibold uppercase tracking-wider">Reference</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
            {transactions.map((transaction, index) => {
              const isSelected = selectedTransactionIds.has(transaction.id);
              const isCredit = transaction.type.toLowerCase() === 'credit';
              return (
                <tr
                  key={`${transaction.id}-${index}`}
                  className={`transition-colors ${
                    isSelected
                      ? 'bg-indigo-950/40 font-semibold text-white'
                      : 'hover:bg-zinc-900/50'
                  }`}
                >
                  <td className="px-4 py-2.5 whitespace-nowrap font-mono text-zinc-200">
                    {transaction.id}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap font-mono text-zinc-400 text-[11px]">
                    {new Date(transaction.timestamp).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        isCredit
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : 'bg-rose-950 text-rose-400 border border-rose-800'
                      }`}
                    >
                      {transaction.type}
                    </span>
                  </td>
                  <td
                    className={`px-4 py-2.5 whitespace-nowrap text-right font-mono font-bold ${
                      isCredit ? 'text-emerald-400' : 'text-zinc-100'
                    }`}
                  >
                    {isCredit ? '+' : '-'}${transaction.amount.toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap font-mono text-zinc-400 text-[11px]">
                    {transaction.currency}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap font-mono text-zinc-400 text-[11px]">
                    {transaction.reference}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
