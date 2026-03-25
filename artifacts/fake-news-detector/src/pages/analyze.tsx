import { useState } from "react";
import { Layout } from "@/components/layout";
import { motion, AnimatePresence } from "framer-motion";
import { useAnalyzeArticle } from "@/hooks/use-detector";
import { ResultCard } from "@/components/result-card";
import { AlertCircle, Loader2 } from "lucide-react";
import type { AnalysisResult } from "@workspace/api-client-react";

export default function Analyze() {
  const [headline, setHeadline] = useState("");
  const [articleText, setArticleText] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const analyzeMutation = useAnalyzeArticle();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!articleText.trim()) return;

    analyzeMutation.mutate(
      { data: { headline: headline.trim() || undefined, articleText } },
      {
        onSuccess: (data) => {
          setResult(data);
        }
      }
    );
  };

  const handleReset = () => {
    setResult(null);
    setHeadline("");
    setArticleText("");
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-12 w-full">
        <div className="mb-10">
          <h1 className="text-4xl font-serif font-bold text-white mb-3">Analyze Article</h1>
          <p className="text-muted-foreground text-lg">Paste a news article or excerpt below to evaluate its credibility using our NLP models.</p>
        </div>

        <AnimatePresence mode="wait">
          {result ? (
            <ResultCard key="result" result={result} onReset={handleReset} />
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-card border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden"
            >
              {analyzeMutation.isPending && (
                <div className="absolute inset-0 z-50 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center">
                  <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                  <p className="text-white font-serif font-medium text-lg">Analyzing linguistics & semantics...</p>
                  <p className="text-muted-foreground text-sm mt-2">This may take a few seconds.</p>
                </div>
              )}

              {analyzeMutation.isError && (
                <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 flex items-start gap-3 text-destructive">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Analysis Failed</h4>
                    <p className="text-sm opacity-90 mt-1">
                      {analyzeMutation.error?.message || "An unexpected error occurred while analyzing the text. Please try again."}
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="headline" className="text-sm font-medium text-white/80 block">
                    Headline <span className="text-muted-foreground font-normal">(Optional)</span>
                  </label>
                  <input
                    id="headline"
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g. Local Mayor Declares New Holiday"
                    className="w-full bg-secondary border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="content" className="text-sm font-medium text-white/80 block flex justify-between">
                    <span>Article Content <span className="text-destructive">*</span></span>
                    <span className="text-muted-foreground font-normal text-xs">{articleText.length} chars</span>
                  </label>
                  <textarea
                    id="content"
                    value={articleText}
                    onChange={(e) => setArticleText(e.target.value)}
                    required
                    placeholder="Paste the full article text here..."
                    className="w-full h-64 bg-secondary border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-y"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={!articleText.trim() || analyzeMutation.isPending}
                    className="px-8 py-3.5 rounded-xl font-semibold bg-primary text-background shadow-[0_0_20px_-5px_var(--color-primary)] hover:shadow-[0_0_30px_-5px_var(--color-primary)] hover:-translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none disabled:shadow-none transition-all duration-200"
                  >
                    Analyze Content
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
