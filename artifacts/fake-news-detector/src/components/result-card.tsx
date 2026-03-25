import { motion } from "framer-motion";
import { CheckCircle2, AlertOctagon, TrendingUp, RefreshCw } from "lucide-react";
import { cn, formatPercent } from "@/lib/utils";
import type { AnalysisResult } from "@workspace/api-client-react";

interface ResultCardProps {
  result: AnalysisResult;
  onReset?: () => void;
}

export function ResultCard({ result, onReset }: ResultCardProps) {
  const isFake = result.label === "FAKE";
  const colorClass = isFake ? "text-destructive" : "text-success";
  const bgClass = isFake ? "bg-destructive/10" : "bg-success/10";
  const borderClass = isFake ? "border-destructive/20" : "border-success/20";
  const Icon = isFake ? AlertOctagon : CheckCircle2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <div className={cn(
        "relative overflow-hidden rounded-2xl border bg-card p-6 md:p-8 shadow-2xl",
        borderClass
      )}>
        {/* Background glow */}
        <div className={cn("absolute -top-24 -right-24 w-48 h-48 rounded-full blur-[80px] opacity-50", isFake ? "bg-destructive" : "bg-success")} />
        
        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start md:items-center">
          
          {/* Main Verdict Badge */}
          <div className="flex-shrink-0 flex flex-col items-center justify-center space-y-4">
            <div className={cn("w-32 h-32 rounded-full border-[6px] flex items-center justify-center shadow-lg", bgClass, borderClass)}>
              <Icon className={cn("w-16 h-16", colorClass)} />
            </div>
            <div className="text-center">
              <h2 className={cn("text-3xl font-serif font-bold uppercase tracking-wider", colorClass)}>
                {result.label}
              </h2>
              <p className="text-muted-foreground mt-1 text-sm font-medium">News Assessment</p>
            </div>
          </div>

          {/* Details & Confidence */}
          <div className="flex-grow w-full space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between items-end">
                <h3 className="text-lg font-semibold text-white">AI Confidence Score</h3>
                <span className={cn("text-2xl font-bold font-serif", colorClass)}>
                  {formatPercent(result.confidence)}
                </span>
              </div>
              <div className="h-3 w-full bg-secondary rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${result.confidence}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={cn("h-full rounded-full", isFake ? "bg-destructive" : "bg-success")}
                />
              </div>
            </div>

            {/* Headline Preview if exists */}
            {result.headline && (
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h4 className="text-sm text-muted-foreground mb-1">Analyzed Headline</h4>
                <p className="text-white font-serif font-medium">"{result.headline}"</p>
              </div>
            )}

            {/* Key Influencing Words */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Key Indicators</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.topWords.map((word, idx) => (
                  <span 
                    key={idx} 
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-sm font-medium border",
                      word.sentiment === "negative" ? "bg-destructive/10 text-destructive border-destructive/20" :
                      word.sentiment === "positive" ? "bg-success/10 text-success border-success/20" :
                      "bg-white/5 text-muted-foreground border-white/10"
                    )}
                  >
                    {word.word}
                    <span className="ml-2 text-xs opacity-60">
                      {word.score.toFixed(2)}
                    </span>
                  </span>
                ))}
              </div>
            </div>

            {onReset && (
              <div className="pt-4 flex justify-end">
                <button
                  onClick={onReset}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium bg-secondary text-white hover:bg-white/10 border border-white/10 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Analyze Another
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
