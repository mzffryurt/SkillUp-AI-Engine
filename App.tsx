import React, { useState } from 'react';
import { generateRecommendation } from './services/geminiService';
import { UserProfile, RecommendationResult } from './types';
import Dashboard from './components/Dashboard';
import { Sparkles, Loader2, BookOpen, CheckSquare, X } from 'lucide-react';

const AVAILABLE_COURSES = [
  "Python ile Veri Analizi",
  "Dijital Dönüşüm Stratejileri",
  "Agile Proje Yönetimi",
  "Müşteri Deneyimi (CX) Tasarımı",
  "Temel SQL Eğitimi",
  "Liderlik ve Takım Yönetimi",
  "Growth Hacking 101",
  "Finansal Okuryazarlık",
  "Yapay Zeka Okuryazarlığı",
  "Zaman Yönetimi Teknikleri",
  "İleri Excel Teknikleri",
  "UX/UI Tasarım Prensipleri",
  "Etkili Sunum Teknikleri",
  "Blokzincir Teknolojileri",
  "Sosyal Medya Yönetimi",
  "Siber Güvenlik Temelleri",
  "Girişimcilik 101",
  "Büyük Veri (Big Data)",
  "Stres Yönetimi",
  "Temel Muhasebe"
];

const App: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>({
    interest: '',
    history: '',
    time: '15',
    goal: '',
  });

  const [interestInput, setInterestInput] = useState('');

  // Helper: Get array from comma-separated string
  const interests = profile.interest ? profile.interest.split(',').map(i => i.trim()).filter(i => i) : [];

  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleCourseToggle = (course: string) => {
    const currentHistory = profile.history ? profile.history.split(', ').filter(c => c.trim() !== '') : [];
    let newHistory;
    
    if (currentHistory.includes(course)) {
      newHistory = currentHistory.filter(c => c !== course);
    } else {
      newHistory = [...currentHistory, course];
    }
    
    setProfile(prev => ({ ...prev, history: newHistory.join(', ') }));
  };

  // Interest Tag Logic
  const addInterest = (val: string) => {
    const parts = val.split(',').map(p => p.trim()).filter(p => p);
    if (parts.length === 0) return;
    
    const newUnique = parts.filter(p => !interests.includes(p));
    if (newUnique.length > 0) {
      const newInterests = [...interests, ...newUnique];
      setProfile(prev => ({ ...prev, interest: newInterests.join(', ') }));
    }
    setInterestInput('');
  };

  const removeInterest = (indexToRemove: number) => {
    const newInterests = interests.filter((_, index) => index !== indexToRemove);
    setProfile(prev => ({ ...prev, interest: newInterests.join(', ') }));
  };

  const handleInterestKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addInterest(interestInput);
    } else if (e.key === 'Backspace' && interestInput === '' && interests.length > 0) {
      removeInterest(interests.length - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    // Ensure current input is added before submitting if user forgot to press enter
    if (interestInput.trim()) {
      addInterest(interestInput);
      // Note: Since setState is async, this specific interest might miss this immediate submit cycle if we don't handle it carefully.
      // However, for this UI, users typically press enter to add tag first. 
      // We will proceed with existing state for simplicity, or user can press submit again.
    }

    try {
      // Use the latest profile state (note: if addInterest was just called, profile might not be updated in this closure yet)
      // For a perfect UX, we would construct the payload manually here, but for this demo, standard flow is fine.
      const payload = { ...profile };
      if (interestInput.trim() && !interests.includes(interestInput.trim())) {
         payload.interest = payload.interest ? `${payload.interest}, ${interestInput.trim()}` : interestInput.trim();
      }

      const data = await generateRecommendation(payload);
      setResult(data);
    } catch (err) {
      setError("Öneri oluşturulurken bir hata meydana geldi. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-12">
          <div className="bg-indigo-600 p-3 rounded-full mb-4 shadow-lg shadow-indigo-200">
            <Sparkles className="text-white w-8 h-8" />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            SkillUp <span className="text-indigo-600">AI</span>
          </h1>
          <p className="mt-2 text-lg text-slate-600">
            Kişiselleştirilmiş Mikro Öğrenme & Tavsiye Motoru
          </p>
        </div>

        {/* Main Content - Vertical Stack */}
        <div className="flex flex-col gap-8">
          
          {/* Top Section: Input Form */}
          <div className="w-full">
            <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 p-6 border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-500" />
                Öğrenci Profili
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Interest Tags Input */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">İlgi Alanları</label>
                  <div className="w-full rounded-lg border-slate-200 border px-3 py-2 bg-white focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all flex flex-wrap gap-2 min-h-[46px]">
                    {interests.map((tag, index) => (
                      <span key={index} className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded-md text-sm flex items-center gap-1 animate-fade-in group">
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeInterest(index)}
                          className="text-indigo-400 hover:text-indigo-900 focus:outline-none flex items-center justify-center rounded-full p-0.5 hover:bg-indigo-200 transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                    <input
                      type="text"
                      value={interestInput}
                      onChange={(e) => setInterestInput(e.target.value)}
                      onKeyDown={handleInterestKeyDown}
                      onBlur={() => { if(interestInput.trim()) addInterest(interestInput); }}
                      className="flex-grow outline-none text-slate-800 bg-transparent min-w-[120px] py-0.5 placeholder:text-slate-400 text-sm"
                      placeholder={interests.length === 0 ? "Örn: Dijital Pazarlama, SEO" : ""}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-1 pl-1">Virgül (,) veya Enter ile ekleyin.</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                    <span>İzleme Geçmişi</span>
                    <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">Seçiniz</span>
                  </label>
                  <div className="border border-slate-200 rounded-lg p-1 bg-slate-50 max-h-48 overflow-y-auto custom-scrollbar">
                    {AVAILABLE_COURSES.map((course) => {
                      const isSelected = profile.history.split(', ').includes(course);
                      return (
                        <div 
                          key={course} 
                          onClick={() => handleCourseToggle(course)}
                          className={`flex items-center space-x-3 p-2.5 rounded-md cursor-pointer transition-all ${isSelected ? 'bg-indigo-50 border-indigo-100' : 'hover:bg-white'}`}
                        >
                          <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 bg-white'}`}>
                            {isSelected && <CheckSquare size={12} className="text-white" />}
                          </div>
                          <span className={`text-sm ${isSelected ? 'text-indigo-700 font-medium' : 'text-slate-600'}`}>{course}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-2 text-xs text-slate-500 leading-relaxed">
                    <span className="font-medium text-slate-700">Seçilenler:</span> {profile.history || "Henüz ders seçilmedi."}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Günlük Süre (dk)</label>
                  <div className="relative">
                    <input
                      type="range"
                      name="time"
                      min="5"
                      max="60"
                      step="5"
                      value={profile.time}
                      onChange={handleInputChange}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="mt-1 text-right text-sm text-indigo-600 font-semibold">
                      {profile.time} dakika
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Öğrenme Hedefi</label>
                  <input
                    type="text"
                    name="goal"
                    value={profile.goal}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border-slate-200 border px-4 py-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    placeholder="Örn: Grafik Tasarımcısı olmak"
                    required
                    autoComplete="off"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-indigo-200"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin w-5 h-5" />
                      Analiz Ediliyor...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Yapay Zeka Analizi Başlat
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Bottom Section: Results */}
          <div className="w-full">
            {error && (
              <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 border border-red-100 flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                {error}
              </div>
            )}

            {!result && !loading && !error && (
              <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-300">
                <Sparkles className="w-12 h-12 mb-4 opacity-20" />
                <p>Profil bilgilerini girip analizi başlatın.</p>
              </div>
            )}

            {loading && (
              <div className="space-y-6 animate-pulse">
                 {/* Skeleton Loader */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="h-48 bg-slate-200 rounded-2xl"></div>
                    <div className="h-48 bg-slate-200 rounded-2xl"></div>
                 </div>
                 <div className="h-40 bg-slate-200 rounded-2xl"></div>
                 <div className="h-40 bg-slate-200 rounded-2xl"></div>
              </div>
            )}

            {result && !loading && (
              <Dashboard data={result} />
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;