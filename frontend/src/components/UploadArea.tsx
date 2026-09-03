"use client";

import React, { useRef, useState, Fragment } from 'react';
import { UploadResponse, ApiService } from '@/lib/api';

interface UploadAreaProps {
  onUpload: (result: UploadResponse) => void;
  onError: (error: string) => void;
  onUploadStart: () => void;
  isUploading: boolean;
}

export function UploadArea({ onUpload, onError, onUploadStart, isUploading }: UploadAreaProps) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDragOver = (e: React.DragEvent | React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const dropped = files[0];
      if (!dropped.name.toLowerCase().endsWith('.csv')) {
        onError('File must be a CSV');
        return;
      }
      setFile(dropped);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    const apiService = new ApiService();

    try {
      onUploadStart();
      const result = await apiService.uploadTransactions(formData);
      onUpload(result);
    } catch (error: unknown) {
      onError(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setFile(null);
    }
  };

  return (
    <div
      className={`relative rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-200 ${
        dragActive
          ? 'border-indigo-500 bg-indigo-950/30'
          : 'border-zinc-800 bg-zinc-950/70 hover:border-zinc-700'
      }`}
    >
      <div
        onClick={() => inputRef.current?.click()}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className="cursor-pointer"
      >
        <input
          type="file"
          ref={inputRef}
          accept=".csv"
          onChange={handleFileChange}
          onClick={(event) => event.stopPropagation()}
          className="hidden"
          disabled={isUploading}
        />

        <div className="space-y-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-400 mx-auto">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-7 w-7"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M7 16h4v2m0-6l3 3-3 3m5 0V9a2 2 0 00-2-2H5a2 2 0 002 2v6a2 2 0 002 2h8a2 2 0 002-2v-2m-2 4H9"
              />
            </svg>
          </div>

          <div>
            <h3 className="text-base font-semibold text-white">
              Drag & Drop Transaction CSV File
            </h3>
            <p className="text-xs text-zinc-400 max-w-md mx-auto mt-1">
              Upload real financial CSV data to reconstruct transactions, detect discrepancies, and investigate with AI.
            </p>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={(event) => {
                event.stopPropagation();
                if (!file) {
                  inputRef.current?.click();
                  return;
                }
                void handleSubmit(event);
              }}
              type="button"
              disabled={isUploading}
              className="inline-flex items-center justify-center px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white shadow-lg transition hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <Fragment>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-3.5 w-3.5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Uploading Transactions...
                </Fragment>
              ) : file ? (
                `Upload "${file.name}"`
              ) : (
                'Choose CSV File'
              )}
            </button>
          </div>

          {file && !isUploading && (
            <p className="font-mono text-xs text-indigo-300 truncate max-w-xs mx-auto">
              Ready: {file.name} ({(file.size / 1024).toFixed(1)} KB)
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
