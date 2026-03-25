import { motion } from "framer-motion";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Database, AlertTriangle, CheckCircle } from "lucide-react";
import type { CsvAnalysisResult } from "@workspace/api-client-react";

interface CsvResultDisplayProps {
  result: CsvAnalysisResult;
}

const COLORS = {
  FAKE: "hsl(0 84% 60%)",
  REAL: "hsl(142 71% 45%)"
};

export function CsvResultDisplay({ result }: CsvResultDisplayProps) {
  const pieData = [
    { name: "Fake News", value: result.fakeCount, color: COLORS.FAKE },
    { name: "Real News", value: result.realCount, color: COLORS.REAL }
  ];

  const fakeWordsData = result.topFakeWords.slice(0, 5).map(w => ({ name: w.word, score: w.score }));
  const realWordsData = result.topRealWords.slice(0, 5).map(w => ({ name: w.word, score: w.score }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-xl flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center text-primary">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <p className="text-muted-foreground text-sm font-medium">Total Records</p>
            <p className="text-3xl font-serif font-bold text-white">{result.totalRecords}</p>
          </div>
        </div>

        <div className="bg-card border border-destructive/20 rounded-2xl p-6 shadow-xl flex items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-destructive/10 blur-3xl -z-10 rounded-full" />
          <div className="w-14 h-14 rounded-full bg-destructive/20 flex items-center justify-center text-destructive">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-destructive/80 text-sm font-medium">Fake News Detected</p>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-serif font-bold text-destructive">{result.fakeCount}</p>
              <p className="text-sm text-destructive pb-1">({result.fakePercentage.toFixed(1)}%)</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-success/20 rounded-2xl p-6 shadow-xl flex items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-success/10 blur-3xl -z-10 rounded-full" />
          <div className="w-14 h-14 rounded-full bg-success/20 flex items-center justify-center text-success">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-success/80 text-sm font-medium">Real News Verified</p>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-serif font-bold text-success">{result.realCount}</p>
              <p className="text-sm text-success pb-1">({result.realPercentage.toFixed(1)}%)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribution Pie */}
        <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-xl">
          <h3 className="text-lg font-serif font-bold text-white mb-6">Dataset Distribution</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Word Frequencies */}
        <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-xl flex flex-col gap-6">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-destructive uppercase tracking-wider mb-4">Top Suspicious Words</h3>
            <div className="h-[120px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fakeWordsData} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} tick={{fill: '#999', fontSize: 12}} />
                  <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#141414', border: 'none' }}/>
                  <Bar dataKey="score" fill={COLORS.FAKE} radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-success uppercase tracking-wider mb-4">Top Credible Words</h3>
            <div className="h-[120px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={realWordsData} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} tick={{fill: '#999', fontSize: 12}} />
                  <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#141414', border: 'none' }}/>
                  <Bar dataKey="score" fill={COLORS.REAL} radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
