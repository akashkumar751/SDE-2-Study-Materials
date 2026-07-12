import { useRef, useState } from 'react';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { extractTextFromFile } from '@/lib/resumeParser';

interface ResumeUploadZoneProps {
  rawText: string;
  fileName: string | null;
  onTextChange: (text: string, fileName?: string) => void;
}

export function ResumeUploadZone({ rawText, fileName, onTextChange }: ResumeUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError(null);
    const isSupported = /\.(pdf|txt)$/i.test(file.name);
    if (!isSupported) {
      setError('Only .pdf and .txt files are supported — for .docx, open it and paste the text below instead.');
      return;
    }

    setIsParsing(true);
    try {
      const text = await extractTextFromFile(file);
      if (text.trim().length < 20) {
        setError('Could not extract readable text from this file. Try pasting the resume text directly below.');
      } else {
        onTextChange(text, file.name);
      }
    } catch {
      setError('Failed to read this file. Try pasting the resume text directly below.');
    } finally {
      setIsParsing(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files[0];
          if (file) handleFile(file);
        }}
        className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors ${
          isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
        }`}
      >
        {isParsing ? (
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        ) : fileName ? (
          <FileText className="h-6 w-6 text-primary" />
        ) : (
          <Upload className="h-6 w-6 text-muted-foreground" />
        )}
        <p className="text-sm text-muted-foreground">
          {fileName ? (
            <>
              Loaded <span className="font-medium text-foreground">{fileName}</span>
            </>
          ) : (
            'Drag & drop a .pdf or .txt resume, or paste the text below'
          )}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isParsing}
          onClick={() => fileInputRef.current?.click()}
        >
          Choose File
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = '';
          }}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Textarea
        value={rawText}
        onChange={(e) => onTextChange(e.target.value)}
        placeholder="...or paste your resume text here"
        className="min-h-[160px] font-mono text-xs"
      />

      <p className="text-xs text-muted-foreground">
        Everything runs locally in your browser — your resume is never uploaded anywhere.
      </p>
    </div>
  );
}
