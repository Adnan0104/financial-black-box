import { useRef, useState, Fragment } from 'react';
import { UploadResponse } from '@/lib/api';
import { ApiService } from '@/lib/api';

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
      setFile(files[0]);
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
    <div className="border-2 border-dashed border-zinc-300 rounded-lg p-8 text-center transition-all duration-200 hover:border-zinc-400">
      {dragActive && (
        <div className="bg-zinc-50/50 rounded-lg p-6 mb-4">
          <p className="text-zinc-600 font-medium">Release to upload</p>
        </div>
      )}
      
      <div onClick={() => inputRef.current?.click()}
    onDragEnter={handleDragEnter}
onDragLeave={handleDragLeave}
onDragOver={handleDragOver}
onDrop={handleDrop}
className="cursor-pointer">

         <input type="file"
           ref={inputRef}
               accept=".csv"
               onChange={handleFileChange}
           onClick={(event) => event.stopPropagation()}
               className="hidden"
               disabled={isUploading} />

        <div className="space-y-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-zinc-400 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16h4v2m0-6l3 3-3 3m5 0V9a2 2 0 00-2-2H5a2 2 0 002 2v6a2 2 0 002 2h8a2 2 0 002-2v-2m-2 4H9" />
          </svg>

          <h3 className="font-semibold text-zinc-800">Drag & Drop CSV File</h3>
          <p className="text-zinc-500 max-w-md mx-auto">
            or click to browse for a CSV file containing your financial transactions
          </p>

          <button onClick={(event) => { event.stopPropagation(); void handleSubmit(event); }}
                  type="button"
                  className="mt-4 flex items-center justify-center px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm"
          >
            {isUploading ? (
              <Fragment>
                <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                </svg>
                Uploading...
              </Fragment>
            ) : 'Upload CSV'}
          </button>

          {file && !isUploading && (
            <p className="mt-2 text-sm text-zinc-600 truncate max-w-xs mx-auto">
              Selected: {file.name}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
