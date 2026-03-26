import { Layout } from "@/components/layout";
import { useGetHistory } from "@workspace/api-client-react";
import { formatPercent, formatDate, cn } from "@/lib/utils";
import { Search, Filter, AlertCircle, RefreshCcw } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function History() {
  const { data, isLoading, isError, refetch } = useGetHistory({ limit: 50 });
  const [filter, setFilter] = useState<"ALL" | "FAKE" | "REAL">("ALL");
  const [search, setSearch] = useState("");

  const filteredItems = (data?.items || []).filter(item => {
    if (filter !== "ALL" && item.label !== filter) return false;
    if (search && !item.headline?.toLowerCase().includes(search.toLowerCase()) && 
        !item.articleText.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-12 w-full flex flex-col h-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
          <div>
            <h1 className="text-4xl font-serif font-bold text-white mb-3">Analysis History</h1>
            <p className="text-muted-foreground">Review previously evaluated articles and their confidence scores.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="relative flex-grow md:flex-grow-0 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Search articles..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-secondary border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            <div className="flex items-center bg-secondary border border-white/10 rounded-lg p-1">
              {(["ALL", "FAKE", "REAL"] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "px-3 py-1 text-xs font-medium rounded-md transition-all",
                    filter === f 
                      ? "bg-background text-white shadow-sm" 
                      : "text-muted-foreground hover:text-white"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-card border border-white/10 rounded-2xl overflow-hidden shadow-xl flex-1 flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-secondary/50 border-b border-white/10">
                  <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date / Time</th>
                  <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Verdict</th>
                  <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Confidence</th>
                  <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider w-1/2">Content Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                      <RefreshCcw className="w-6 h-6 animate-spin mx-auto mb-2 text-primary/50" />
                      Loading history...
                    </td>
                  </tr>
                )}
                
                {isError && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-destructive">
                      <AlertCircle className="w-6 h-6 mx-auto mb-2" />
                      Failed to load history. <button onClick={() => refetch()} className="underline font-bold">Retry</button>
                    </td>
                  </tr>
                )}

                {!isLoading && !isError && filteredItems.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-16 text-center text-muted-foreground">
                      <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                        <Filter className="w-8 h-8 opacity-50" />
                      </div>
                      <p className="text-lg font-medium text-white mb-1">No results found</p>
                      <p>Try adjusting your search or filters.</p>
                    </td>
                  </tr>
                )}

                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group cursor-default">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(item.analyzedAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={cn(
                        "px-2.5 py-1 rounded-md text-xs font-bold tracking-wider inline-flex items-center",
                        item.label === "FAKE" ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"
                      )}>
                        {item.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div 
                            className={cn("h-full rounded-full", item.label === "FAKE" ? "bg-destructive" : "bg-success")} 
                            style={{ width: `${item.confidence}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-white">{formatPercent(item.confidence)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xl">
                        <p className="text-sm text-white font-medium truncate mb-0.5">
                          {item.headline || "No Headline Provided"}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {item.articleText}
                        </p>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
