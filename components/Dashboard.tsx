import React, { useState } from 'react';
import { RecommendationResult } from '../types';
import { 
  BrainCircuit, 
  CalendarCheck, 
  Target, 
  Lightbulb, 
  Clock,
  ChevronRight,
  ChevronLeft,
  RotateCcw
} from 'lucide-react';

interface DashboardProps {
  data: RecommendationResult;
}

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  // -1: Main Recommendation, 0-6: Days of the week
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const handleNext = () => {
    setActiveIndex((prev) => {
      if (prev < data.learningPath.length - 1) {
        return prev + 1;
      }
      return -1; // Loop back to main
    });
  };

  const handlePrev = () => {
    setActiveIndex((prev) => {
      if (prev > -1) {
        return prev - 1;
      }
      return data.learningPath.length - 1; // Loop to last day
    });
  };

  const isMainView = activeIndex === -1;
  
  // Determine content based on active index
  const currentContent = isMainView 
    ? {
        label: "Önerilen Ders",
        title: data.courseRecommendation.title,
        tags: [data.courseRecommendation.type, data.courseRecommendation.level],
        description: data.rationale,
        icon: <Lightbulb size={20} />
      }
    : {
        label: `Öğrenme Rotası: ${data.learningPath[activeIndex].day}. Gün`,
        title: data.learningPath[activeIndex].title,
        tags: [data.learningPath[activeIndex].duration, `${data.learningPath[activeIndex].day}. Gün`],
        description: data.learningPath[activeIndex].focus,
        icon: <CalendarCheck size={20} />
      };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Top Row: Analysis & Recommendation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* User Analysis Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full">
          <div className="flex items-center gap-2 mb-4 text-indigo-600">
            <BrainCircuit size={24} />
            <h2 className="text-lg font-semibold">Kullanıcı Analizi</h2>
          </div>
          <p className="text-slate-600 leading-relaxed flex-grow">
            {data.userAnalysis}
          </p>
        </div>

        {/* Interactive Hero Card */}
        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-6 rounded-2xl shadow-lg text-white flex flex-col h-full relative overflow-hidden transition-all duration-300">
          
          {/* Background Decoration */}
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <Target size={120} />
          </div>

          {/* Header Label */}
          <div className="flex items-center gap-2 mb-2 text-indigo-100 animate-fade-in">
            {currentContent.icon}
            <span className="text-sm font-medium uppercase tracking-wider">{currentContent.label}</span>
          </div>

          {/* Main Title */}
          <h2 className="text-2xl font-bold mb-2 z-10 min-h-[64px] flex items-center">
            {currentContent.title}
          </h2>

          {/* Tags */}
          <div className="flex gap-3 mb-4 z-10">
            {currentContent.tags.map((tag, i) => (
              <span key={i} className="px-2 py-1 bg-white/20 rounded-md text-xs backdrop-blur-sm">
                {tag}
              </span>
            ))}
          </div>

          {/* Description */}
          <p className="text-indigo-100 text-sm mt-auto z-10 border-t border-white/20 pt-4 leading-relaxed min-h-[80px]">
            {currentContent.description}
          </p>

          {/* Navigation Controls */}
          <div className="flex justify-between items-center mt-4 z-20">
            
            {/* Reset Button (only visible if not on main view) */}
            <button 
              onClick={() => setActiveIndex(-1)}
              className={`p-2 rounded-full hover:bg-white/10 transition-colors ${isMainView ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
              title="Ana Öneriye Dön"
            >
              <RotateCcw size={18} />
            </button>

            {/* Arrows */}
            <div className="flex gap-2">
              <button 
                onClick={handlePrev}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all backdrop-blur-sm"
              >
                <ChevronLeft size={24} />
              </button>
              <button 
                onClick={handleNext}
                className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-all backdrop-blur-sm shadow-sm"
              >
                <ChevronRight size={24} />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Row: 7-Day Path */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 mb-6 text-slate-700">
          <CalendarCheck size={24} />
          <h2 className="text-lg font-semibold">1 Haftalık Öğrenme Rotası</h2>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {data.learningPath.map((day, index) => {
             const isActive = activeIndex === index;
             return (
              <div 
                key={day.day} 
                onClick={() => setActiveIndex(index)}
                className={`relative group cursor-pointer transition-all duration-300 ${isActive ? 'ring-2 ring-indigo-500 ring-offset-2 rounded-xl' : ''}`}
              >
                <div className={`absolute inset-0 rounded-xl transform transition-transform group-hover:-translate-y-1 group-hover:shadow-md ${isActive ? 'bg-indigo-100 shadow-md' : 'bg-indigo-50'}`}></div>
                <div className={`relative p-5 border rounded-xl h-full flex flex-col transition-colors ${isActive ? 'border-indigo-300 bg-indigo-50/50' : 'border-indigo-100 bg-white'}`}>
                  <div className="flex justify-between items-start mb-3">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${isActive ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-600'}`}>
                      {day.day}
                    </span>
                    <div className="flex items-center gap-1 text-slate-400 text-xs">
                      <Clock size={12} />
                      <span>{day.duration}</span>
                    </div>
                  </div>
                  <h3 className={`font-semibold mb-2 transition-colors ${isActive ? 'text-indigo-900' : 'text-slate-800'}`}>
                    {day.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-auto line-clamp-2">{day.focus}</p>
                </div>
              </div>
             );
          })}
        </div>
      </div>

    </div>
  );
};

export default Dashboard;