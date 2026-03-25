import { useState, useRef } from "react";
import { Layout } from "@/components/layout";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileSpreadsheet, X, Loader2, AlertCircle } from "lucide-react";
import { useAnalyzeCsv } from "@/hooks/use-detector";
import { CsvResultDisplay } from "@/components/csv-result-display";
import { cn } from "@/lib/utils";
import type { CsvAnalysisResult } from "@workspace/api-client-react";

export default function Upload() {
  const [csvContent, setCsvContent] = useState("");
  const [fileName, setFileName] = useState("");
  const [textCol, setTextCol] = useState("text");
  const [labelCol, setLabelCol] = useState("label");
  const [isDragging, setIsDragging] = useState(false);
  const [result, setResult] = useState<CsvAnalysisResult | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const analyzeMutation = useAnalyzeCsv();

  const handleFile = (file: File) => {
    if (!file || !file.name.endsWith('.csv')) {
      alert("Please upload a valid CSV file.");
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setCsvContent(text);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = () => {
    if (!csvContent.trim()) return;
    
    analyzeMutation.mutate(
      { 
        data: { 
          csvContent,
          textColumn: textCol,
          labelColumn: labelCol
        } 
      },
      {
        onSuccess: (data) => setResult(data)
      }
    );
  };

  const reset = () => {
    setResult(null);
    setCsvContent("");
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-12 w-full">
        <div className="mb-10 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-serif font-bold text-white mb-3">Dataset Analysis</h1>
            <p className="text-muted-foreground text-lg max-w-2xl">
              Upload a CSV dataset containing multiple articles to generate aggregate statistics, distribution charts, and lexical insights.
            </p>
          </div>
          {result && (
            <button
              onClick={reset}
              className="px-4 py-2 rounded-lg bg-secondary text-white hover:bg-white/10 border border-white/10 transition-colors text-sm font-medium"
            >
              Upload New Dataset
            </button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {result ? (
            <CsvResultDisplay key="results" result={result} />
          ) : (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl relative"
            >
               {analyzeMutation.isPending && (
                <div className="absolute inset-0 z-50 bg-background/90 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center">
                  <div className="relative">
                    <Loader2 className="w-16 h-16 text-primary animate-spin" />
                    <div className="absolute inset-0 blur-xl bg-primary/30 rounded-full" />
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-white mt-6 mb-2">Processing Dataset...</h3>
                  <p className="text-muted-foreground text-center max-w-md">
                    Running NLP inference on all rows. This might take a minute depending on the dataset size.
                  </p>
                </div>
              )}

              {analyzeMutation.isError && (
                <div className="mb-8 p-4 rounded-xl bg-destructive/10 border border-destructive/20 flex items-start gap-3 text-destructive">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Processing Failed</h4>
                    <p className="text-sm opacity-90 mt-1">
                      {analyzeMutation.error?.message || "Ensure your CSV has the correct column headers and is properly formatted."}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Upload Zone */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">1. Select File</h3>
                  <div 
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                    onDrop={handleDrop}
                    className={cn(
                      "w-full h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-6 text-center transition-all duration-200",
                      isDragging ? "border-primary bg-primary/5 scale-[1.02]" : "border-white/20 bg-secondary hover:border-white/40 hover:bg-white/5",
                      fileName && !isDragging && "border-success/50 bg-success/5"
                    )}
                  >
                    <input 
                      type="file" 
                      accept=".csv" 
                      className="hidden" 
                      ref={fileInputRef}
                      onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                    />
                    
                    {fileName ? (
                      <>
                        <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center text-success mb-4">
                          <FileSpreadsheet className="w-8 h-8" />
                        </div>
                        <p className="text-white font-medium break-all">{fileName}</p>
                        <p className="text-sm text-success mt-1">File loaded successfully</p>
                        <button 
                          onClick={(e) => { e.stopPropagation(); setFileName(""); setCsvContent(""); if(fileInputRef.current) fileInputRef.current.value=""; }}
                          className="mt-4 text-xs text-muted-foreground hover:text-white flex items-center gap-1"
                        >
                          <X className="w-3 h-3" /> Remove
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground mb-4">
                          <UploadCloud className="w-8 h-8" />
                        </div>
                        <p className="text-white font-medium mb-1">Drag & drop your CSV here</p>
                        <p className="text-sm text-muted-foreground mb-4">or click to browse files</p>
                        <button 
                          onClick={() => fileInputRef.current?.click()}
                          className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                          Browse Files
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Configuration Zone */}
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-white">2. Configuration</h3>
                  
                  <div className="bg-secondary border border-white/10 rounded-2xl p-6 space-y-4">
                    <p className="text-sm text-muted-foreground mb-4">
                      Specify the column headers in your CSV so the model knows where to look.
                    </p>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-white/80 block">Text Column Name</label>
                      <input
                        type="text"
                        value={textCol}
                        onChange={(e) => setTextCol(e.target.value)}
                        className="w-full bg-background border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-white/80 block">Label Column Name <span className="text-muted-foreground font-normal">(if evaluating accuracy)</span></label>
                      <input
                        type="text"
                        value={labelCol}
                        onChange={(e) => setLabelCol(e.target.value)}
                        className="w-full bg-background border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleSubmit}
                    disabled={!csvContent || analyzeMutation.isPending}
                    className="w-full py-4 rounded-xl font-semibold bg-primary text-background shadow-[0_0_20px_-5px_var(--color-primary)] hover:shadow-[0_0_30px_-5px_var(--color-primary)] hover:-translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none disabled:shadow-none transition-all duration-200 text-lg"
                  >
                    Analyze Full Dataset
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
