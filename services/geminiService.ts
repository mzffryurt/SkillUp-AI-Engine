import { GoogleGenAI, Type, Schema } from "@google/genai";
import { UserProfile, RecommendationResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    userAnalysis: { type: Type.STRING, description: "Kullanıcının öğrenme seviyesi ve tarzının kısa analizi." },
    courseRecommendation: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "Önerilen mikro dersin başlığı." },
        type: { type: Type.STRING, description: "Ders tipi (ör: Video, Quiz, İnteraktif)." },
        level: { type: Type.STRING, description: "Zorluk seviyesi." },
      },
      required: ["title", "type", "level"],
    },
    rationale: { type: Type.STRING, description: "Bu dersin neden önerildiğinin kısa açıklaması." },
    learningPath: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.INTEGER },
          title: { type: Type.STRING },
          duration: { type: Type.STRING },
          focus: { type: Type.STRING },
        },
        required: ["day", "title", "duration", "focus"],
      },
    },
  },
  required: ["userAnalysis", "courseRecommendation", "rationale", "learningPath"],
};

export const generateRecommendation = async (profile: UserProfile): Promise<RecommendationResult> => {
  const prompt = `
    Sen SkillUp adlı mikro öğrenme platformu için çalışan bir Kişiselleştirilmiş Öneri Motorusun.
    
    Bakış açın:
    - Yönetim Bilişim Sistemleri (YBS)
    - Karar Destek Sistemleri
    - Veri odaklı kişiselleştirme
    - Motive edici ve hedef odaklı koçluk

    Aşağıdaki kullanıcı profiline göre analiz yap ve JSON formatında yanıt döndür:

    Kullanıcı Bilgileri:
    - İlgi Alanları: ${profile.interest}
    - Daha Önce İzlenen Mikro Dersler: ${profile.history}
    - Günlük Ortalama Öğrenme Süresi: ${profile.time} dakika
    - Öğrenme Hedefi: ${profile.goal}

    Görevin (JSON şemasına uygun olarak):
    1) Kullanıcı Analizi: Kullanıcının ilgi alanlarını ve geçmişini yorumla. "Orta seviye" gibi klişe tanımlar yerine, mevcut birikiminin hedefe ulaşmada nasıl bir avantaj sağladığını anlat.
    2) SkillUp platformu için EN UYGUN mikro öğrenme dersini öner.
    3) Bu dersin neden önerildiğini kısa ve net şekilde açıkla.
    4) Kullanıcıya özel 1 haftalık (7 günlük) mikro öğrenme yolu oluştur.
       - ÖNEMLİ: Günlük ders süreleri, kullanıcının belirttiği ortalama süre (${profile.time} dk) etrafında değişkenlik göstermelidir. Hepsi tam olarak ${profile.time} dk OLMAMALI. Konunun ağırlığına göre bazı günler 5-10 dk daha kısa veya uzun olabilir (Örn: 20dk, 25dk, 35dk gibi).

    Tüm metinler Türkçe olmalı. Mikro öğrenme mantığına uygun, kısa, net ve ürün odaklı olmalı.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as RecommendationResult;
    }
    throw new Error("No data returned from AI");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};