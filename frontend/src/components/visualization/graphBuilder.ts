import { Node, Edge, MarkerType } from '@xyflow/react';
import { Discrepancy, Transaction } from '@/lib/api';
import { TransactionNodeData } from './TransactionNode';
import { ReferenceNodeData } from './ReferenceNode';
import { AnalyticalNodeData } from './AnalyticalNode';
import { VisualizationMode } from './VisualizationModeSelector';

interface GraphResult {
  nodes: Node[];
  edges: Edge[];
}

export function buildFinancialGraph(
  discrepancy: Discrepancy | null,
  allTransactions: Transaction[],
  mode: VisualizationMode
): GraphResult {
  if (!discrepancy) {
    return buildOverviewGraph(allTransactions);
  }

  switch (mode) {
    case 'EVIDENCE':
      return buildEvidenceModeGraph(discrepancy, allTransactions);
    case 'DEBUG':
      return buildDebugModeGraph(discrepancy, allTransactions);
    case 'FLOW':
    default:
      return buildFlowModeGraph(discrepancy, allTransactions);
  }
}

/**
 * Overview graph when no specific discrepancy is selected but transactions exist
 */
function buildOverviewGraph(transactions: Transaction[]): GraphResult {
  if (!transactions.length) {
    return { nodes: [], edges: [] };
  }

  // Display top 6 transactions chronologically linked
  const sorted = [...transactions]
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    .slice(0, 6);

  const nodes: Node[] = sorted.map((txn, idx) => ({
    id: `overview-${txn.id}-${idx}`,
    type: 'transactionNode',
    position: { x: 80 + (idx % 3) * 320, y: 80 + Math.floor(idx / 3) * 220 },
    data: {
      transaction: txn,
      label: `Txn #${idx + 1}`,
    } as TransactionNodeData,
  }));

  const edges: Edge[] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    edges.push({
      id: `edge-overview-${i}`,
      source: `overview-${sorted[i].id}-${i}`,
      target: `overview-${sorted[i + 1].id}-${i + 1}`,
      animated: true,
      style: { stroke: '#52525b', strokeWidth: 1.5 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#52525b' },
    });
  }

  return { nodes, edges };
}

/**
 * FLOW MODE: Focuses on transaction relationships, references, and balance flow
 */
function buildFlowModeGraph(discrepancy: Discrepancy, allTransactions: Transaction[]): GraphResult {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const relatedIds = new Set(discrepancy.related_transaction_ids || []);
  const relatedTxns = allTransactions.filter((t) => relatedIds.has(t.id));
  const divergenceTxnId = discrepancy.investigation?.divergence?.transaction_id;

  const reference = discrepancy.reference || 'REF';
  const totalCredits = relatedTxns
    .filter((t) => t.type.toLowerCase() === 'credit')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalDebits = relatedTxns
    .filter((t) => t.type.toLowerCase() === 'debit')
    .reduce((sum, t) => sum + t.amount, 0);
  const currency = relatedTxns[0]?.currency || 'USD';

  // 1. Reference Node at Center Top
  const refNodeId = `ref-${reference}`;
  nodes.push({
    id: refNodeId,
    type: 'referenceNode',
    position: { x: 340, y: 40 },
    data: {
      reference,
      transactionCount: relatedTxns.length,
      totalCredit: totalCredits,
      totalDebit: totalDebits,
      currency,
    } as ReferenceNodeData,
  });

  // Handle specific discrepancy types in FLOW mode
  if (discrepancy.type === 'duplicate_transaction') {
    // Duplicate: Show original on left, duplicate on right
    relatedTxns.forEach((txn, idx) => {
      const isDivergence = idx > 0 || txn.id === divergenceTxnId;
      const role = idx === 0 ? 'original' : 'duplicate';
      const nodeId = `txn-${txn.id}-${idx}`;

      nodes.push({
        id: nodeId,
        type: 'transactionNode',
        position: { x: 80 + idx * 360, y: 220 },
        data: {
          transaction: txn,
          role,
          isDivergence,
          label: idx === 0 ? 'Original Ingestion' : 'Duplicate Ingestion',
        } as TransactionNodeData,
      });

      edges.push({
        id: `edge-ref-${nodeId}`,
        source: refNodeId,
        target: nodeId,
        animated: isDivergence,
        style: {
          stroke: isDivergence ? '#ef4444' : '#6366f1',
          strokeWidth: 2,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isDivergence ? '#ef4444' : '#6366f1',
        },
      });
    });

    if (relatedTxns.length >= 2) {
      // Direct collision edge
      edges.push({
        id: 'edge-duplicate-collision',
        source: `txn-${relatedTxns[0].id}-0`,
        target: `txn-${relatedTxns[1].id}-1`,
        sourceHandle: 'right',
        targetHandle: 'left',
        animated: true,
        label: 'COLLISION (DUPLICATE ID)',
        labelStyle: { fill: '#f87171', fontSize: 10, fontWeight: 700 },
        style: { stroke: '#ef4444', strokeWidth: 2, strokeDasharray: '5,5' },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#ef4444' },
      });
    }
  } else if (discrepancy.type === 'missing_counterpart') {
    // Real observed transaction on left, analytical expected counterpart on right
    const existingTxn = relatedTxns[0];
    if (existingTxn) {
      const existingNodeId = `txn-${existingTxn.id}-0`;
      nodes.push({
        id: existingNodeId,
        type: 'transactionNode',
        position: { x: 120, y: 220 },
        data: {
          transaction: existingTxn,
          role: 'observed',
          isDivergence: false,
          label: 'Observed Record',
        } as TransactionNodeData,
      });

      edges.push({
        id: `edge-ref-${existingNodeId}`,
        source: refNodeId,
        target: existingNodeId,
        style: { stroke: '#6366f1', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#6366f1' },
      });

      // Analytical missing node
      const expectedType = existingTxn.type.toLowerCase() === 'debit' ? 'credit' : 'debit';
      const analyticalNodeId = 'analytical-missing-counterpart';
      nodes.push({
        id: analyticalNodeId,
        type: 'analyticalNode',
        position: { x: 520, y: 220 },
        data: {
          title: `Expected ${expectedType.toUpperCase()} Counterpart`,
          description: `Reference ${reference} received a ${existingTxn.type} of $${existingTxn.amount.toFixed(2)}, but no balancing ${expectedType} was recorded.`,
          expectedType,
          expectedAmount: existingTxn.amount,
          currency: existingTxn.currency,
          status: 'missing',
          confidence: discrepancy.investigation?.root_cause?.confidence ?? 0.7,
        } as AnalyticalNodeData,
      });

      edges.push({
        id: `edge-ref-${analyticalNodeId}`,
        source: refNodeId,
        target: analyticalNodeId,
        animated: true,
        style: { stroke: '#f59e0b', strokeWidth: 2, strokeDasharray: '6,6' },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#f59e0b' },
      });

      // Flow dependency edge
      edges.push({
        id: 'edge-missing-link',
        source: existingNodeId,
        target: analyticalNodeId,
        sourceHandle: 'right',
        targetHandle: 'left',
        animated: true,
        label: 'Awaiting Balancing Entry',
        labelStyle: { fill: '#fbbf24', fontSize: 10, fontWeight: 700 },
        style: { stroke: '#f59e0b', strokeWidth: 1.5, strokeDasharray: '4,4' },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#f59e0b' },
      });
    }
  } else if (discrepancy.type === 'amount_mismatch') {
    // Amount mismatch: show upstream vs downstream
    relatedTxns.forEach((txn, idx) => {
      const isCredit = txn.type.toLowerCase() === 'credit';
      const isDivergence = txn.id === divergenceTxnId || idx > 0;
      const role = idx === 0 ? 'expected' : 'conflicting';
      const nodeId = `txn-${txn.id}-${idx}`;

      nodes.push({
        id: nodeId,
        type: 'transactionNode',
        position: { x: 100 + idx * 380, y: 220 },
        data: {
          transaction: txn,
          role,
          isDivergence,
          label: isCredit ? 'Payment Credit' : 'Settlement Debit',
        } as TransactionNodeData,
      });

      edges.push({
        id: `edge-ref-${nodeId}`,
        source: refNodeId,
        target: nodeId,
        style: { stroke: isDivergence ? '#ef4444' : '#6366f1', strokeWidth: 2 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isDivergence ? '#ef4444' : '#6366f1',
        },
      });
    });

    if (relatedTxns.length >= 2) {
      const diff = discrepancy.difference ?? Math.abs(relatedTxns[0].amount - relatedTxns[1].amount);
      edges.push({
        id: 'edge-amount-delta',
        source: `txn-${relatedTxns[0].id}-0`,
        target: `txn-${relatedTxns[1].id}-1`,
        sourceHandle: 'right',
        targetHandle: 'left',
        animated: true,
        label: `AMOUNT DELTA: $${diff.toFixed(2)}`,
        labelStyle: { fill: '#f87171', fontSize: 10, fontWeight: 700 },
        style: { stroke: '#ef4444', strokeWidth: 2, strokeDasharray: '5,5' },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#ef4444' },
      });
    }
  } else {
    // Balance drift / default
    const credits = relatedTxns.filter((t) => t.type.toLowerCase() === 'credit');
    const debits = relatedTxns.filter((t) => t.type.toLowerCase() === 'debit');

    // Layout credits on left, debits on right
    credits.forEach((txn, idx) => {
      const nodeId = `txn-${txn.id}-${idx}`;
      nodes.push({
        id: nodeId,
        type: 'transactionNode',
        position: { x: 60, y: 200 + idx * 160 },
        data: {
          transaction: txn,
          role: 'observed',
          isDivergence: false,
          label: 'Credit Inflow',
        } as TransactionNodeData,
      });

      edges.push({
        id: `edge-ref-${nodeId}`,
        source: refNodeId,
        target: nodeId,
        style: { stroke: '#10b981', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
      });
    });

    debits.forEach((txn, idx) => {
      const nodeId = `txn-${txn.id}-${idx}`;
      nodes.push({
        id: nodeId,
        type: 'transactionNode',
        position: { x: 620, y: 200 + idx * 160 },
        data: {
          transaction: txn,
          role: 'observed',
          isDivergence: txn.id === divergenceTxnId,
          label: 'Debit Outflow',
        } as TransactionNodeData,
      });

      edges.push({
        id: `edge-ref-${nodeId}`,
        source: refNodeId,
        target: nodeId,
        style: { stroke: '#f43f5e', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#f43f5e' },
      });
    });

    // Analytical Drift node below
    const diff = discrepancy.difference ?? Math.abs(totalCredits - totalDebits);
    const analyticalId = 'analytical-drift-node';
    nodes.push({
      id: analyticalId,
      type: 'analyticalNode',
      position: { x: 340, y: 380 },
      data: {
        title: 'Balance Drift Imbalance',
        description: `Net delta between credits ($${totalCredits.toFixed(2)}) and debits ($${totalDebits.toFixed(2)}) leaves an unreconciled discrepancy.`,
        expectedAmount: totalCredits,
        currency,
        status: 'drift',
        confidence: discrepancy.investigation?.root_cause?.confidence ?? 0.85,
      } as AnalyticalNodeData,
    });

    edges.push({
      id: 'edge-ref-drift',
      source: refNodeId,
      target: analyticalId,
      animated: true,
      label: `UNRECONCILED: $${diff.toFixed(2)}`,
      labelStyle: { fill: '#fb7185', fontSize: 10, fontWeight: 700 },
      style: { stroke: '#f43f5e', strokeWidth: 2, strokeDasharray: '4,4' },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#f43f5e' },
    });
  }

  return { nodes, edges };
}

/**
 * EVIDENCE MODE: Shows chronological sequence of evidence events leading to the finding
 */
function buildEvidenceModeGraph(discrepancy: Discrepancy, allTransactions: Transaction[]): GraphResult {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const evidenceChain = discrepancy.investigation?.evidence_chain || [];
  const divergenceTxnId = discrepancy.investigation?.divergence?.transaction_id;

  if (!evidenceChain.length) {
    // Fallback to flow if no evidence chain
    return buildFlowModeGraph(discrepancy, allTransactions);
  }

  // Create step nodes along a snake/horizontal chain
  evidenceChain.forEach((event, idx) => {
    // Find matching full transaction object if available
    const fullTxn = allTransactions.find((t) => t.id === event.transaction_id) || {
      id: event.transaction_id,
      timestamp: event.timestamp,
      amount: event.amount,
      currency: event.currency,
      type: event.transaction_type,
      reference: event.reference,
    };

    const isDivergence = event.role === 'divergence_point' || event.transaction_id === divergenceTxnId;
    const nodeId = `evidence-${event.transaction_id}-${idx}`;

    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const xPos = 80 + col * 340;
    const yPos = 60 + row * 220;

    nodes.push({
      id: nodeId,
      type: 'transactionNode',
      position: { x: xPos, y: yPos },
      data: {
        transaction: fullTxn,
        role: event.role,
        isDivergence,
        stepNumber: idx + 1,
        label: `Evidence #${idx + 1}`,
      } as TransactionNodeData,
    });

    if (idx > 0) {
      const prevNodeId = `evidence-${evidenceChain[idx - 1].transaction_id}-${idx - 1}`;
      const isConflictTransition = isDivergence || event.role === 'conflicting' || event.role === 'duplicate';

      edges.push({
        id: `edge-evidence-${idx}`,
        source: prevNodeId,
        target: nodeId,
        animated: isConflictTransition,
        label: isConflictTransition ? 'DIVERGED' : `Step ${idx} → ${idx + 1}`,
        labelStyle: {
          fill: isConflictTransition ? '#f87171' : '#94a3b8',
          fontSize: 9,
          fontWeight: 700,
        },
        style: {
          stroke: isConflictTransition ? '#ef4444' : '#64748b',
          strokeWidth: isConflictTransition ? 2 : 1.5,
          strokeDasharray: isConflictTransition ? '4,4' : undefined,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isConflictTransition ? '#ef4444' : '#64748b',
        },
      });
    }
  });

  // Root Cause Analytical Node at the end
  if (discrepancy.investigation?.root_cause) {
    const lastIdx = evidenceChain.length - 1;
    const lastNodeId = `evidence-${evidenceChain[lastIdx].transaction_id}-${lastIdx}`;
    const rcNodeId = 'analytical-root-cause';

    const col = (evidenceChain.length) % 3;
    const row = Math.floor(evidenceChain.length / 3);
    const xPos = 80 + col * 340;
    const yPos = 60 + row * 220;

    nodes.push({
      id: rcNodeId,
      type: 'analyticalNode',
      position: { x: xPos, y: yPos },
      data: {
        title: 'Root Cause Synthesis',
        description: discrepancy.investigation.root_cause.hypothesis,
        status: 'hypothesis',
        confidence: discrepancy.investigation.root_cause.confidence,
        reasoning: discrepancy.investigation.root_cause.reasoning,
      } as AnalyticalNodeData,
    });

    edges.push({
      id: 'edge-evidence-rootcause',
      source: lastNodeId,
      target: rcNodeId,
      animated: true,
      label: 'Root Cause Deduced',
      labelStyle: { fill: '#c084fc', fontSize: 10, fontWeight: 700 },
      style: { stroke: '#a855f7', strokeWidth: 2, strokeDasharray: '4,4' },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#a855f7' },
    });
  }

  return { nodes, edges };
}

/**
 * DEBUG MODE: Side-by-side Expected vs Observed converging at Divergence Point
 */
function buildDebugModeGraph(discrepancy: Discrepancy, allTransactions: Transaction[]): GraphResult {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const relatedIds = new Set(discrepancy.related_transaction_ids || []);
  const relatedTxns = allTransactions.filter((t) => relatedIds.has(t.id));
  const divergence = discrepancy.investigation?.divergence;
  const rootCause = discrepancy.investigation?.root_cause;

  // 1. Column 1: Expected Invariant State
  const expectedNodeId = 'debug-expected-state';
  const expValue = discrepancy.expected_value ?? relatedTxns[0]?.amount;
  nodes.push({
    id: expectedNodeId,
    type: 'analyticalNode',
    position: { x: 80, y: 80 },
    data: {
      title: 'Expected Invariant',
      description: `Transactions under ${discrepancy.reference || 'reference'} must preserve bilateral balance and single-entry idempotency.`,
      expectedAmount: expValue,
      expectedType: relatedTxns[0]?.type,
      currency: relatedTxns[0]?.currency,
      status: 'hypothesis',
      confidence: rootCause?.confidence ?? 0.9,
    } as AnalyticalNodeData,
  });

  // 2. Column 2: Observed Ledger Entries
  relatedTxns.slice(0, 2).forEach((txn, idx) => {
    const isDivergent = txn.id === divergence?.transaction_id || idx > 0;
    const nodeId = `debug-observed-${txn.id}-${idx}`;

    nodes.push({
      id: nodeId,
      type: 'transactionNode',
      position: { x: 500, y: 60 + idx * 170 },
      data: {
        transaction: txn,
        role: isDivergent ? 'conflicting' : 'observed',
        isDivergence: isDivergent,
        label: isDivergent ? 'Divergent Record' : 'Initial Record',
      } as TransactionNodeData,
    });
  });

  // 3. Divergence Node at Bottom Center
  const divergenceNodeId = 'debug-divergence-point';
  nodes.push({
    id: divergenceNodeId,
    type: 'analyticalNode',
    position: { x: 290, y: 340 },
    data: {
      title: 'First Divergence Point',
      description: divergence?.description || discrepancy.description,
      status: discrepancy.type === 'balance_drift' ? 'drift' : 'mismatch',
      confidence: rootCause?.confidence ?? 0.85,
    } as AnalyticalNodeData,
  });

  // Edges connecting Expected and Observed to Divergence Point
  edges.push({
    id: 'edge-expected-to-divergence',
    source: expectedNodeId,
    target: divergenceNodeId,
    animated: false,
    label: 'Expected Rule',
    labelStyle: { fill: '#a1a1aa', fontSize: 10 },
    style: { stroke: '#71717a', strokeWidth: 1.5 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#71717a' },
  });

  const observedFirst = `debug-observed-${relatedTxns[0]?.id || 'first'}-0`;
  edges.push({
    id: 'edge-observed-to-divergence',
    source: observedFirst,
    target: divergenceNodeId,
    animated: true,
    label: 'Deviation Triggered',
    labelStyle: { fill: '#f87171', fontSize: 10, fontWeight: 700 },
    style: { stroke: '#ef4444', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#ef4444' },
  });

  if (relatedTxns.length > 1) {
    const observedSecond = `debug-observed-${relatedTxns[1].id}-1`;
    edges.push({
      id: 'edge-observed-second-to-divergence',
      source: observedSecond,
      target: divergenceNodeId,
      animated: true,
      style: { stroke: '#ef4444', strokeWidth: 2, strokeDasharray: '4,4' },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#ef4444' },
    });
  }

  return { nodes, edges };
}
