"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Discrepancy, AICopilotResponse, ApiService } from '@/lib/api';

interface AICopilotPanelProps {
  selectedDiscrepancy: Discrepancy | null;
  apiService: ApiService;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  responseObj?: AICopilotResponse;
  timestamp: Date;
}

const QUICK_PROMPTS = [
  { label: 'Explain discrepancy', query: 'Explain this discrepancy and how it violates expected financial invariants.' },
  { label: 'Where is divergence?', query: 'Where and when did the divergence first occur in the transaction timeline?' },
  { label: 'Why high severity?', query: 'Why is this finding flagged with this severity level and what is the financial risk?' },
  { label: 'Summarize evidence', query: 'Summarize all verified transaction evidence supporting this discrepancy.' },
  { label: 'What to check first?', query: 'What is the most critical transaction or record I should investigate first?' },
  { label: 'Plausible causes', query: 'What plausible domain or operational reasons could explain this financial divergence?' },
];

export function AICopilotPanel({ selectedDiscrepancy, apiService }: AICopilotPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Reset or initialize context when selected discrepancy changes
  useEffect(() => {
    setErrorMessage(null);
    if (!selectedDiscrepancy) {
      setMessages([]);
      return;
    }

    // Greet with active finding context
    const greetingMsg: Message = {
      id: `init-${selectedDiscrepancy.id}`,
      role: 'assistant',
      content: `AI Copilot is synchronized with finding **${selectedDiscrepancy.title}** (${selectedDiscrepancy.id}). You can select a quick prompt below or ask custom questions about the verified transaction evidence.`,
      timestamp: new Date(),
    };
    setMessages([greetingMsg]);
  }, [selectedDiscrepancy]);

  const handleSend = async (queryText: string) => {
    if (!selectedDiscrepancy || !queryText.trim() || isLoading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: queryText.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);
    setErrorMessage(null);

    const historyForApi = messages
      .filter((m) => m.id !== `init-${selectedDiscrepancy.id}`)
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const response = await apiService.investigateWithAI({
        finding_id: selectedDiscrepancy.id,
        query: queryText.trim(),
        chat_history: historyForApi,
      });

      const assistantMsg: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response.answer,
        responseObj: response,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to query AI Copilot');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(inputQuery);
    }
  };

  const handleClearHistory = () => {
    if (selectedDiscrepancy) {
      setMessages([
        {
          id: `init-${selectedDiscrepancy.id}`,
          role: 'assistant',
          content: `Conversation reset. Grounded context active for **${selectedDiscrepancy.title}**.`,
          timestamp: new Date(),
        },
      ]);
    } else {
      setMessages([]);
    }
  };

  if (!selectedDiscrepancy) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5 shadow-xl">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-950/80 border border-purple-800/80 text-purple-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">AI Investigation Copilot</h3>
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Grounded Financial Reasoning</p>
          </div>
        </div>
        <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 p-6 text-center text-xs text-zinc-500">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-zinc-600 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          Select an investigation finding on the left to ask the AI Copilot about its verified evidence, divergence, and root cause.
        </div>
      </div>
    );
  }

  const confidenceScore = selectedDiscrepancy.investigation?.root_cause?.confidence;

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 shadow-xl overflow-hidden backdrop-blur">
      {/* Copilot Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-950/80 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-950/80 border border-purple-800/80 text-purple-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-white">AI Investigation Copilot</h3>
              <span className="rounded bg-purple-950/80 border border-purple-800/80 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-purple-300">
                GROUNDED IN EVIDENCE
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 truncate max-w-sm">
              Context: <strong className="text-zinc-200">{selectedDiscrepancy.id}</strong> • Ref: {selectedDiscrepancy.reference || 'N/A'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {confidenceScore !== undefined && (
            <span className="rounded-md bg-zinc-800/80 border border-zinc-700 px-2 py-1 text-[10px] font-mono text-zinc-300">
              Engine Conf: {Math.round(confidenceScore * 100)}%
            </span>
          )}
          <button
            type="button"
            onClick={handleClearHistory}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition text-xs"
            title="Reset Conversation"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-14.736-2M15 9H8m0 0L8 8m0 0l1-1m-1 1l1-1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Quick Prompt Chips */}
      <div className="border-b border-zinc-800/80 bg-zinc-950/40 px-4 py-2.5">
        <p className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1.5 font-semibold">
          Quick Investigation Inquiries
        </p>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isLoading}
              onClick={() => handleSend(prompt.query)}
              className="rounded-lg border border-zinc-800 bg-zinc-900/90 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-purple-600 hover:bg-purple-950/30 hover:text-purple-200 disabled:opacity-50"
            >
              {prompt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation Thread */}
      <div className="max-h-[360px] min-h-[160px] overflow-y-auto p-4 space-y-3.5">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const resp = msg.responseObj;

          return (
            <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
              <div className="flex items-center gap-2 mb-1 text-[10px] text-zinc-500">
                <span className="font-semibold">{isUser ? 'You' : 'AI Copilot'}</span>
                <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {resp && resp.provider && (
                  <span className="rounded bg-zinc-800 px-1 py-0.2 text-[9px] text-zinc-400">
                    {resp.provider} ({resp.model})
                  </span>
                )}
              </div>

              <div
                className={`rounded-xl p-3.5 text-xs leading-relaxed max-w-[95%] shadow-sm ${
                  isUser
                    ? 'bg-indigo-600 text-white rounded-br-none'
                    : 'bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-bl-none space-y-3'
                }`}
              >
                {isUser ? (
                  <div>{msg.content}</div>
                ) : (
                  <>
                    {/* Offline / Unconfigured Notice */}
                    {resp?.status === 'unconfigured' && (
                      <div className="rounded-lg border border-amber-800/80 bg-amber-950/40 p-2.5 text-amber-200 text-[11px] space-y-1">
                        <div className="font-bold flex items-center gap-1.5 text-amber-300">
                          <span className="h-2 w-2 rounded-full bg-amber-400" />
                          Offline Engine Mode (LLM Not Configured)
                        </div>
                        <p className="opacity-90">
                          To enable live grounded LLM interpretation, set <code className="rounded bg-zinc-900 px-1 py-0.5 text-amber-100 font-mono">LLM_API_KEY</code> on the backend. Confirmed facts below still come from the deterministic engine.
                        </p>
                      </div>
                    )}

                    {/* Divergence Pill */}
                    {resp?.divergence_summary && (
                      <div className="inline-flex items-center gap-1.5 rounded-md bg-red-950/80 border border-red-800/80 px-2 py-1 text-[10px] font-bold text-red-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                        {resp.divergence_summary}
                      </div>
                    )}

                    {/* Main Narrative */}
                    <div className="whitespace-pre-wrap leading-relaxed text-zinc-300">
                      {msg.content}
                    </div>

                    {/* Confirmed Facts Callout */}
                    {resp && resp.confirmed_facts && resp.confirmed_facts.length > 0 && (
                      <div className="rounded-lg border border-emerald-900/60 bg-emerald-950/30 p-2.5 text-[11px] space-y-1">
                        <span className="font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                          ✓ Confirmed Facts (Deterministic Evidence)
                        </span>
                        <ul className="list-disc list-inside space-y-0.5 text-emerald-200/90 pl-1">
                          {resp.confirmed_facts.map((fact, i) => (
                            <li key={i}>{fact}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Likely Hypotheses Callout */}
                    {resp && resp.likely_hypotheses && resp.likely_hypotheses.length > 0 && (
                      <div className="rounded-lg border border-purple-900/60 bg-purple-950/30 p-2.5 text-[11px] space-y-1">
                        <span className="font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1">
                          💡 Likely Hypotheses & Explanations
                        </span>
                        <ul className="list-disc list-inside space-y-0.5 text-purple-200/90 pl-1">
                          {resp.likely_hypotheses.map((hyp, i) => (
                            <li key={i}>{hyp}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Recommended Checks Callout */}
                    {resp && resp.recommended_checks && resp.recommended_checks.length > 0 && (
                      <div className="rounded-lg border border-sky-900/60 bg-sky-950/30 p-2.5 text-[11px] space-y-1">
                        <span className="font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1">
                          ➔ Recommended Next Actions
                        </span>
                        <ul className="list-disc list-inside space-y-0.5 text-sky-200/90 pl-1">
                          {resp.recommended_checks.map((chk, i) => (
                            <li key={i}>{chk}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-purple-400 animate-pulse p-2">
            <div className="flex space-x-1">
              <div className="h-2 w-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="h-2 w-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="h-2 w-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <span className="font-medium text-[11px]">AI Copilot reasoning from verified evidence...</span>
          </div>
        )}

        {errorMessage && (
          <div className="rounded-lg border border-red-900/80 bg-red-950/40 p-3 text-xs text-red-300">
            <span className="font-semibold">Error:</span> {errorMessage}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Query Input Box */}
      <div className="border-t border-zinc-800 bg-zinc-950 p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder={`Ask AI about ${selectedDiscrepancy.id} (e.g. "What should I check next?")...`}
            rows={2}
            className="flex-1 resize-none rounded-xl border border-zinc-800 bg-zinc-900 p-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 disabled:opacity-50"
          />
          <button
            type="button"
            disabled={!inputQuery.trim() || isLoading}
            onClick={() => handleSend(inputQuery)}
            className="flex h-9 items-center justify-center rounded-xl bg-purple-600 px-4 text-xs font-semibold text-white shadow transition hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[10px] text-zinc-500">
              <span>Press Enter to send, Shift+Enter for new line</span>
              <span>AI interprets evidence. It does not invent the investigation.</span>
        </div>
      </div>
    </div>
  );
}
