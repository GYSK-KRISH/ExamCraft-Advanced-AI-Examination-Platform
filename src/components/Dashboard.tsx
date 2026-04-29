import React, { useState, useEffect } from 'react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area
} from 'recharts';
import { Trophy, Zap, Target, Timer, BarChart3, TrendingUp, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import { analyzeWeakness } from '../services/huggingfaceService';

const mockAnalytics = {
  conceptScore: 82,
  speedScore: 75,
  accuracyScore: 90,
  staminaScore: 68,
  precisionScore: 85,
  radarData: [
    { subject: 'Concept', A: 82, fullMark: 100 },
    { subject: 'Speed', A: 75, fullMark: 100 },
    { subject: 'Accuracy', A: 90, fullMark: 100 },
    { subject: 'Stamina', A: 68, fullMark: 100 },
    { subject: 'Precision', A: 85, fullMark: 100 },
  ],
  trendData: [
    { name: 'Mon', score: 65 },
    { name: 'Tue', score: 72 },
    { name: 'Wed', score: 68 },
    { name: 'Thu', score: 85 },
    { name: 'Fri', score: 78 },
    { name: 'Sat', score: 92 },
    { name: 'Sun', score: 88 },
  ]
};

const StatCard = ({ icon: Icon, label, value, trend, color }: any) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
  >
    <div className="flex items-start justify-between">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      <div className="text-right">
        <span className="text-sm font-medium text-gray-500">{label}</span>
        <h3 className="text-2xl font-bold mt-1 text-gray-900">{value}</h3>
      </div>
    </div>
    <div className="mt-4 flex items-center gap-2">
      <div className="flex-1 bg-gray-100 h-1.5 rounded-full overflow-hidden">
        <div 
          className="bg-black h-full" 
          style={{ width: `${value}%` }} 
        />
      </div>
      <span className="text-xs font-mono text-gray-400">{trend}%</span>
    </div>
  </motion.div>
);

export default function Dashboard() {
  const [weakness, setWeakness] = useState<any>(null);

  useEffect(() => {
    // Simulated background analysis
    const runAnalysis = async () => {
      try {
        const result = await analyzeWeakness([
          { topic: 'Calculus', isCorrect: false },
          { topic: 'Dynamics', isCorrect: false },
          { topic: 'Algebra', isCorrect: true }
        ]);
        setWeakness(result);
      } catch (e) {}
    };
    runAnalysis();
  }, []);
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-gray-900">Performance Intelligence</h1>
          <p className="text-gray-500 mt-2">AI-driven cognitive diagnostics and behavioral analysis.</p>
        </div>
        <div className="bg-black text-white px-6 py-3 rounded-2xl flex items-center gap-3">
          <Trophy size={20} className="text-yellow-400" />
          <div>
            <p className="text-[10px] uppercase tracking-widest opacity-60">Predicted AIR</p>
            <p className="text-lg font-bold">#12,542</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Target} label="Accuracy" value={90} trend={+12} color="bg-emerald-500" />
        <StatCard icon={Zap} label="Speed" value={75} trend={+5} color="bg-amber-500" />
        <StatCard icon={Timer} label="Stamina" value={68} trend={-2} color="bg-indigo-500" />
        <StatCard icon={BarChart3} label="Precision" value={85} trend={+18} color="bg-rose-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center">
          <h3 className="text-lg font-bold mb-6 self-start flex items-center gap-2 italic serif">
             <TrendingUp size={18} /> Cognitive Map
          </h3>
          <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={mockAnalytics.radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Radar
                  name="Performance"
                  dataKey="A"
                  stroke="#000"
                  fill="#000"
                  fillOpacity={0.1}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col">
           <h3 className="text-lg font-bold mb-6 flex items-center gap-2 italic serif">
             <AlertTriangle size={18} className="text-rose-500" /> Behavioral Gaps (AI)
           </h3>
           <div className="space-y-4">
              {weakness ? weakness.labels.slice(0, 3).map((label: string, i: number) => (
                <div key={label} className="p-4 bg-rose-50 rounded-2xl border border-rose-100">
                   <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-rose-900 text-sm">{label}</span>
                      <span className="text-[10px] bg-rose-200 text-rose-800 px-2 py-0.5 rounded-full font-bold">CRITICAL</span>
                   </div>
                   <div className="h-1.5 bg-rose-200 rounded-full overflow-hidden">
                      <div 
                        className="bg-rose-500 h-full" 
                        style={{ width: `${weakness.scores[i] * 100}%` }} 
                      />
                   </div>
                </div>
              )) : (
                <div className="animate-pulse space-y-4">
                   <div className="h-20 bg-gray-50 rounded-2xl" />
                   <div className="h-20 bg-gray-50 rounded-2xl" />
                   <div className="h-20 bg-gray-50 rounded-2xl" />
                </div>
              )}
           </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2 italic serif">
          Performance Velocity
        </h3>
        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={mockAnalytics.trendData}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#000" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#000" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af' }} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
              />
              <Area 
                type="monotone" 
                dataKey="score" 
                stroke="#000" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#colorScore)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
