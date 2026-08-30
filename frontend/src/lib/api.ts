export interface Transaction {
  id: string;
  timestamp: string; // ISO string from backend
  amount: number;
  currency: string;
  type: 'debit' | 'credit';
  reference: string;
  metadata?: Record<string, any>;
}

export interface UploadResponse {
  transactions: Transaction[];
  count: number;
  errors: string[];
}

export interface TransactionList {
  transactions: Transaction[];
  count: number;
}

export class ApiService {
  private readonly baseUrl: string;

  constructor(baseUrl: string = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api') {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  async uploadTransactions(formData: FormData): Promise<UploadResponse> {
    const response = await fetch(`${this.baseUrl}/transactions`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.detail || 'Upload failed');
    }

    return response.json();
  }

  async getTransactions(): Promise<TransactionList> {
    const response = await fetch(`${this.baseUrl}/transactions`);

    if (!response.ok) {
      throw new Error('Failed to fetch transactions');
    }

    return response.json();
  }

  async clearTransactions(): Promise<void> {
    const response = await fetch(`${this.baseUrl}/transactions`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Failed to clear transactions');
    }
  }
}
