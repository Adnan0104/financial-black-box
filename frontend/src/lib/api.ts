export interface Transaction {
  id: string;
  timestamp: string; // ISO string from backend
  amount: number;
  currency: string;
  type: 'debit' | 'credit';
  reference: string;
  metadata?: Record<string, any>;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  amount: number;
  currency: string;
  type: 'debit' | 'credit';
  reference: string;
  is_divergence_point: boolean;
}

export interface RootCauseAnalysis {
  hypothesis: string;
  confidence: number; // 0.0-1.0
  reasoning: string;
}

export interface DivergenceInfo {
  transaction_id: string | null;
  timestamp: string | null;
  description: string;
}

export interface EvidenceEvent {
  transaction_id: string;
  timestamp: string;
  transaction_type: 'debit' | 'credit';
  amount: number;
  currency: string;
  reference: string;
  role: 'expected' | 'observed' | 'conflicting' | 'duplicate' | 'missing_counterpart' | 'divergence_point' | 'original';
}

export interface DiscrepancyInvestigation {
  finding_id: string;
  reference?: string | null;
  expected?: number | null;
  actual?: number | null;
  difference?: number | null;
  probable_cause: string;
  explanation: string;
  timeline: TimelineEvent[];
  // Phase 3 extensions
  root_cause?: RootCauseAnalysis | null;
  divergence?: DivergenceInfo | null;
  evidence_chain?: EvidenceEvent[];
  recommended_action?: string | null;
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

export interface Discrepancy {
  id: string;
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  reference?: string | null;
  expected_value?: number | null;
  actual_value?: number | null;
  difference?: number | null;
  related_transaction_ids: string[];
  evidence: Record<string, any>;
  first_divergence: boolean;
  detected_at: string;
  probable_cause?: string | null;
  investigation_explanation?: string | null;
  timeline?: TimelineEvent[];
  investigation?: DiscrepancyInvestigation | null;
}

export interface AnalysisSummary {
  transactions_analyzed: number;
  discrepancies_found: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
}

export interface AnalysisResponse {
  summary: AnalysisSummary;
  discrepancies: Discrepancy[];
}

export interface AICopilotRequest {
  finding_id: string;
  query: string;
  quick_prompt?: string;
  chat_history?: { role: string; content: string }[];
}

export interface AICopilotResponse {
  finding_id: string;
  status: 'ok' | 'unconfigured' | 'error';
  answer: string;
  confirmed_facts: string[];
  likely_hypotheses: string[];
  recommended_checks: string[];
  divergence_summary?: string | null;
  provider: string;
  model: string;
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

  async analyzeTransactions(): Promise<AnalysisResponse> {
    const response = await fetch(`${this.baseUrl}/analyze`, {
      method: 'POST',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.detail || 'Analysis failed');
    }

    return response.json();
  }

  async investigateWithAI(request: AICopilotRequest): Promise<AICopilotResponse> {
    const response = await fetch(`${this.baseUrl}/investigate/ai`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.detail || 'AI investigation failed');
    }

    return response.json();
  }
}

