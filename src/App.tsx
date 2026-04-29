import React, { useState } from 'react';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import ExamSimulator from './components/ExamSimulator';
import RevisionHub from './components/RevisionHub';
import AiTutor from './components/AiTutor';
import { AnimatePresence, motion } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [context, setContext] = useState<string | undefined>();
  const hasHfKey = !!process.env.HUGGINGFACE_API_KEY;

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex font-sans">
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="flex-1 ml-64 min-h-screen relative">
        {!hasHfKey && (
          <div className="bg-amber-50 border-b border-amber-200 px-8 py-3 text-amber-800 flex justify-between items-center z-50">
            <p className="text-sm font-medium">⚠️ <b>AI Configuration Required:</b> Please set your <code className="bg-amber-100 px-1 rounded">HUGGINGFACE_API_KEY</code> in the Secrets panel to enable AI-powered exam generation and revision assets.</p>
            <a href="https://huggingface.co/settings/tokens" target="_blank" rel="noreferrer" className="text-xs font-bold underline">Get Key</a>
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="w-full"
          >
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'simulator' && <ExamSimulator onContextChange={setContext} />}
            {activeTab === 'revision' && <RevisionHub onContextChange={setContext} />}
          </motion.div>
        </AnimatePresence>
        
        <AiTutor context={context} />
      </main>
    </div>
  );
}
