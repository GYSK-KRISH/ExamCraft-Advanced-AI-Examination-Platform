import React, { useState, useEffect } from 'react';
import { Network, Search, GitBranch, Lightbulb, Map as MapIcon, ArrowRight, Loader2, FileText } from 'lucide-react';
import { motion } from 'motion/react';
import { generateMindMap, generateRevisionNotes } from '../services/huggingfaceService';
import { cn } from '@/src/lib/utils';

const subjects = [
  { name: 'Physics', topics: ['Rotational Dynamics', 'Thermodynamics', 'Optics'], color: 'bg-blue-500' },
  { name: 'Chemistry', topics: ['Organic Synthesis', 'Electrochemistry', 'p-Block'], color: 'bg-orange-500' },
  { name: 'Math', topics: ['Integral Calculus', 'Vectors & 3D', 'Matrices'], color: 'bg-purple-500' },
];

export default function RevisionHub({ onContextChange }: { onContextChange?: (ctx: string) => void }) {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiContent, setAiContent] = useState<{ mindMap?: string; notes?: string }>({});

  useEffect(() => {
    if (selectedTopic) {
      onContextChange?.(`The student is currently revising the topic: ${selectedTopic}.`);
    }
  }, [selectedTopic, onContextChange]);

  const handleTopicClick = async (topic: string) => {
    setSelectedTopic(topic);
    setLoading(true);
    try {
      const [map, notes] = await Promise.all([
        generateMindMap(topic),
        generateRevisionNotes(`Detailed content about ${topic} including core formulas and exam patterns.`)
      ]);
      setAiContent({ mindMap: map, notes: notes });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-12">
      <header>
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 italic serif">Revision Intelligence</h1>
        <p className="text-gray-500 mt-2">AI-synthesized mind maps and priority retention metrics.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {subjects.map((sub) => (
          <div key={sub.name} className="space-y-4">
             <div className="flex items-center gap-2 mb-2">
                <div className={cn("w-2 h-6 rounded-full", sub.color)} />
                <h3 className="font-bold text-lg">{sub.name}</h3>
             </div>
             {sub.topics.map((topic) => (
               <motion.button
                 key={topic}
                 whileHover={{ scale: 1.02 }}
                 whileTap={{ scale: 0.98 }}
                 onClick={() => handleTopicClick(topic)}
                 className="w-full bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between group"
               >
                  <div className="flex items-center gap-4">
                     <div className="p-3 bg-gray-50 rounded-xl group-hover:bg-black group-hover:text-white transition-colors">
                        <MapIcon size={20} />
                     </div>
                     <span className="font-medium text-gray-700">{topic}</span>
                  </div>
                  <ArrowRight size={18} className="text-gray-300 group-hover:text-black group-hover:translate-x-1 transition-all" />
               </motion.button>
             ))}
          </div>
        ))}
      </div>

      {selectedTopic && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-xl relative overflow-hidden"
        >
          {loading && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-black" />
                <p className="font-bold text-gray-500">Synthesizing Revision Assets...</p>
              </div>
            </div>
          )}
          
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Network size={200} />
          </div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <span className="bg-black text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">Hugging Face AI</span>
              <h2 className="text-3xl font-bold tracking-tight">{selectedTopic} Revision Hub</h2>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-10">
              <div className="space-y-8">
                <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                   <h4 className="font-bold flex items-center gap-2 mb-4 text-orange-600">
                     <Lightbulb size={18} /> AI Generated Mind Map
                   </h4>
                   <pre className="text-gray-600 font-mono text-sm whitespace-pre-wrap bg-white p-4 rounded-xl border border-gray-100">
                      {aiContent.mindMap || "Generating nodes..."}
                   </pre>
                </div>

                <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
                   <h4 className="font-bold flex items-center gap-2 mb-4 text-blue-600">
                     <FileText size={18} /> Revision Notes
                   </h4>
                   <p className="text-gray-700 italic">
                      {aiContent.notes || "Summarizing key points..."}
                   </p>
                </div>
              </div>

              <div className="bg-black text-white p-8 rounded-3xl shadow-2xl">
                 <h4 className="font-bold flex items-center gap-2 mb-6">
                    <GitBranch size={18} className="text-blue-400" /> Topic Weightage & Priority
                 </h4>
                 <div className="space-y-6">
                    <div>
                       <div className="flex justify-between text-sm mb-2 opacity-80">
                          <span>Conceptual Depth</span>
                          <span>High</span>
                       </div>
                       <div className="h-2 bg-white/10 rounded-full">
                          <div className="h-full bg-blue-400 w-[85%] rounded-full" />
                       </div>
                    </div>
                    <div>
                       <div className="flex justify-between text-sm mb-2 opacity-80">
                          <span>Exam Frequency</span>
                          <span>Critical</span>
                       </div>
                       <div className="h-2 bg-white/10 rounded-full">
                          <div className="h-full bg-emerald-400 w-[95%] rounded-full" />
                       </div>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

