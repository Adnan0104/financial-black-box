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
  selectedTransactionIds = new Set()
}: TransactionTableProps) {
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-zinc-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
        </svg>
        <span className="ml-2 text-zinc-600">Loading transactions...</span>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-zinc-500">No transactions uploaded yet. Upload a CSV file to get started.</p>
      </div>
    );
  }

  const totalCredits = transactions
    .filter(t => t.type === 'credit')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalDebits = transactions
    .filter(t => t.type === 'debit')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const currencies = [...new Set(transactions.map(t => t.currency))];

  const handleRefresh = async () => {
    await onRefresh();
  };

  const handleClear = async () => {
    await onClear();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-50 p-4 rounded-lg border border-zinc-200">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">Total Transactions</p>
          <p className="text-2xl font-semibold text-zinc-900">{transactions.length}</p>
        </div>
        
        <div className="bg-zinc-50 p-4 rounded-lg border border-zinc-200">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">Total Credits</p>
          <p className="text-2xl font-semibold text-emerald-600">{totalCredits.toFixed(2)}</p>
        </div>
        
        <div className="bg-zinc-50 p-4 rounded-lg border border-zinc-200">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">Total Debits</p>
          <p className="text-2xl font-semibold text-red-600">{totalDebits.toFixed(2)}</p>
        </div>
        
        <div className="bg-zinc-50 p-4 rounded-lg border border-zinc-200">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">Currencies</p>
          <p className="text-xl font-semibold text-zinc-900">{currencies.join(', ')}</p>
        </div>
      </div>
      
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <button onClick={handleRefresh}
                  className="flex items-center px-4 py-2 border border-zinc-300 rounded-md text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-14.736-2M15 9H8m0 0L8 8m0 0l1-1m-1 1l1-1"></path>
            </svg>
            Refresh
          </button>
          
          <button onClick={handleClear}
                  className="flex items-center px-4 py-2 border border-zinc-300 rounded-md text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
            </svg>
            Clear All
          </button>
        </div>
        
        <div className="text-sm text-zinc-500">
          Showing {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-zinc-200">
          <thead className="bg-zinc-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Timestamp</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Currency</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Reference</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-zinc-200">
            {transactions.map((transaction, index) => {
              const isSelected = selectedTransactionIds.has(transaction.id);
              return (
                <tr key={`${transaction.id}-${index}`} className={isSelected ? 'bg-amber-50 ring-1 ring-amber-200' : ''}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-zinc-800">{transaction.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-zinc-800">
                    {new Date(transaction.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {transaction.type === 'credit' ? (
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-xs rounded-full">Credit</span>
                    ) : (
                      <span className="px-2 py-0.5 bg-red-100 text-red-800 text-xs rounded-full">Debit</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-zinc-800">{transaction.amount.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-zinc-800">{transaction.currency}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-zinc-800">{transaction.reference}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

