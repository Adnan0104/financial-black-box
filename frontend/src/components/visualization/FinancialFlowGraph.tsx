"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Panel,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  ReactFlowInstance,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { Discrepancy, Transaction } from '@/lib/api';
import { TransactionNode } from './TransactionNode';
import { ReferenceNode } from './ReferenceNode';
import { AnalyticalNode } from './AnalyticalNode';
import { GraphLegend } from './GraphLegend';
import { VisualizationModeSelector, VisualizationMode } from './VisualizationModeSelector';
import { NodeInspector, InspectedNodeData } from './NodeInspector';
import { buildFinancialGraph } from './graphBuilder';

interface FinancialFlowGraphProps {
  discrepancy: Discrepancy | null;
  transactions: Transaction[];
}

export function FinancialFlowGraph({ discrepancy, transactions }: FinancialFlowGraphProps) {
  const [mode, setMode] = useState<VisualizationMode>('FLOW');
  const [inspectedNode, setInspectedNode] = useState<InspectedNodeData | null>(null);
  const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null);

  const nodeTypes = useMemo(
    () => ({
      transactionNode: TransactionNode,
      referenceNode: ReferenceNode,
      analyticalNode: AnalyticalNode,
    }),
    []
  );

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  // Rebuild graph when discrepancy, transactions, or mode changes
  useEffect(() => {
    const { nodes: newNodes, edges: newEdges } = buildFinancialGraph(
      discrepancy,
      transactions,
      mode
    );
    setNodes(newNodes);
    setEdges(newEdges);
    setInspectedNode(null);

    // Auto fit view after nodes populate
    const timer = setTimeout(() => {
      if (rfInstance) {
        rfInstance.fitView({ padding: 0.2, duration: 400 });
      }
    }, 50);

    return () => clearTimeout(timer);
  }, [discrepancy, transactions, mode, rfInstance, setNodes, setEdges]);

  // Handle node clicks for deep inspection
  const handleNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    if (node.type === 'transactionNode') {
      setInspectedNode({ type: 'transaction', data: node.data as any });
    } else if (node.type === 'referenceNode') {
      setInspectedNode({ type: 'reference', data: node.data as any });
    } else if (node.type === 'analyticalNode') {
      setInspectedNode({ type: 'analytical', data: node.data as any });
    }
  }, []);

  const handlePaneClick = useCallback(() => {
    setInspectedNode(null);
  }, []);

  const handleFitView = useCallback(() => {
    if (rfInstance) {
      rfInstance.fitView({ padding: 0.2, duration: 300 });
    }
  }, [rfInstance]);

  if (!transactions.length) {
    return (
      <div className="flex h-[480px] w-full flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-500 mb-3">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h4 className="text-base font-semibold text-zinc-300">Visual Debugger Awaiting Data</h4>
        <p className="mt-1 max-w-sm text-xs text-zinc-500">
          Upload a CSV file and run an investigation to visually debug financial transaction flow and divergence points.
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col rounded-2xl border border-zinc-800 bg-zinc-950 overflow-hidden shadow-2xl">
      {/* Top Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-900/90 px-4 py-3 backdrop-blur z-10">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-950/80 border border-indigo-800/80 text-indigo-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-white">Visual Financial Debugger</h3>
              {discrepancy && (
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                  {discrepancy.type.replaceAll('_', ' ')}
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-400 truncate max-w-md">
              {discrepancy
                ? `Tracing ${discrepancy.title} (${discrepancy.reference || 'All records'})`
                : 'Transaction Flow Overview'}
            </p>
          </div>
        </div>

        {/* Mode Selector and Actions */}
        <div className="flex items-center gap-2">
          <VisualizationModeSelector mode={mode} onChange={setMode} />
          <button
            type="button"
            onClick={handleFitView}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-700 hover:text-white transition"
            title="Fit View"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
            Fit
          </button>
        </div>
      </div>

      {/* Graph Canvas */}
      <div className="relative h-[520px] w-full bg-zinc-950">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          onPaneClick={handlePaneClick}
          onInit={setRfInstance}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.2}
          maxZoom={1.5}
          className="bg-zinc-950"
        >
          <Background color="#27272a" gap={20} size={1} />
          <Controls
            className="!border-zinc-800 !bg-zinc-900/90 !fill-zinc-300 [&>button]:!border-zinc-800 [&>button]:!bg-zinc-900 [&>button]:!text-zinc-300 hover:[&>button]:!bg-zinc-800"
            showInteractive={false}
          />
          <MiniMap
            className="!rounded-xl !border-zinc-800 !bg-zinc-900/90"
            nodeColor={(n) => {
              if (n.type === 'transactionNode') {
                return (n.data as any)?.transaction?.type === 'credit' ? '#10b981' : '#f43f5e';
              }
              if (n.type === 'analyticalNode') return '#f59e0b';
              return '#6366f1';
            }}
            maskColor="rgba(9, 9, 11, 0.75)"
          />

          <Panel position="bottom-left" className="!m-3">
            <GraphLegend />
          </Panel>
        </ReactFlow>

        {/* Node Inspector Side Panel */}
        <NodeInspector inspectedNode={inspectedNode} onClose={() => setInspectedNode(null)} />
      </div>
    </div>
  );
}
