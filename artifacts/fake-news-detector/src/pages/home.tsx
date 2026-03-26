import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, ShieldAlert, Cpu, Activity, Clock } from "lucide-react";
import { Layout } from "@/components/layout";
import { useGetStats, useGetHistory } from "@workspace/api-client-react";
import { cn, formatPercent, formatDate } from "@/lib/utils";

export default function Home() {
  const { data: stats } = useGetStats();
  const { data: historyData } = useGetHistory({ limit: 4 });

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
  };

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        {/* Background Image injected via CSS or standard img */}
        <div className="absolute inset-0 z-0 opacity-20 mix-blend-screen pointer-events-none">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Abstract Background" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <motion.div 
            className="text-center max-w-4xl mx-auto space-y-8"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
              <Cpu className="w-4 h-4" />
              <span>Advanced NLP Analysis Engine</span>
            </motion.div>
            
            <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-serif font-bold text-white leading-tight">
              Uncover the truth in a world of <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">misinformation.</span>
            </motion.h1>
            
            <motion.p variants={itemVariants} className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-light leading-relaxed">
              Instantly analyze articles and datasets using state-of-the-art Natural Language Processing to detect bias, sentiment, and factual integrity.
            </motion.p>
            
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              <Link 
                href="/analyze" 
                className="w-full sm:w-auto px-8 py-4 rounded-xl font-semibold bg-gradient-to-r from-primary to-blue-600 text-background shadow-[0_0_40px_-10px_var(--color-primary)] hover:shadow-[0_0_60px_-15px_var(--color-primary)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2"
              >
                Analyze Article
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link 
                href="/upload" 
                className="w-full sm:w-auto px-8 py-4 rounded-xl font-semibold bg-secondary text-white border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300 flex items-center justify-center gap-2"
              >
                Upload Dataset
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Live Stats Section */}
      <section className="border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-white/10">
            {[
              { label: "Total Analyzed", value: stats?.totalAnalyzed?.toLocaleString() || "—", icon: Activity },
              { label: "Fake News Detected", value: stats?.fakeDetected?.toLocaleString() || "—", icon: ShieldAlert, color: "text-destructive" },
              { label: "Verified Real", value: stats?.realDetected?.toLocaleString() || "—", icon: ShieldAlert, color: "text-success" },
              { label: "Model Accuracy", value: stats?.modelAccuracy ? formatPercent(stats.modelAccuracy) : "—", icon: Cpu, color: "text-primary" },
            ].map((stat, idx) => (
              <div key={idx} className="flex flex-col items-center justify-center pt-8 md:pt-0 first:pt-0">
                <stat.icon className={cn("w-6 h-6 mb-3 opacity-50", stat.color || "text-white")} />
                <h4 className={cn("text-4xl font-serif font-bold mb-1", stat.color || "text-white")}>
                  {stat.value}
                </h4>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent History Preview */}
      <section className="py-24 max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-serif font-bold text-white mb-2">Recent Scans</h2>
            <p className="text-muted-foreground">Latest articles processed by the global community.</p>
          </div>
          <Link href="/history" className="hidden md:flex items-center gap-2 text-primary hover:text-white transition-colors">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {historyData?.items?.map((item) => {
            const isFake = item.label === "FAKE";
            return (
              <Link key={item.id} href={`/analyze`} className="group block">
                <motion.div 
                  whileHover={{ y: -5 }}
                  className="bg-card border border-white/10 rounded-2xl p-6 h-full flex flex-col hover:border-primary/50 transition-colors shadow-lg"
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-bold tracking-wider",
                      isFake ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"
                    )}>
                      {item.label}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {formatPercent(item.confidence)}
                    </span>
                  </div>
                  <h3 className="text-white font-serif font-medium line-clamp-3 mb-4 group-hover:text-primary transition-colors">
                    {item.headline || item.articleText.substring(0, 100) + '...'}
                  </h3>
                  <div className="mt-auto pt-4 border-t border-white/5 text-xs text-muted-foreground">
                    {formatDate(item.analyzedAt)}
                  </div>
                </motion.div>
              </Link>
            )
          })}
          {!historyData?.items.length && (
            <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed border-white/10 rounded-2xl">
              No recent analyses found. Be the first to check an article.
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
