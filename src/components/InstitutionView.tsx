/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { InstitutionConfig } from "../types";
import { Save, Sparkles, HelpCircle, Check, BookOpen } from "lucide-react";

interface InstitutionViewProps {
  config: InstitutionConfig;
  onSaveConfig: (config: InstitutionConfig) => void;
}

export default function InstitutionView({ config, onSaveConfig }: InstitutionViewProps) {
  const [name, setName] = useState(config.name);
  const [signature, setSignature] = useState(config.signature);
  const [defaultMessageTemplate, setDefaultMessageTemplate] = useState(config.defaultMessageTemplate);
  const [accentColor, setAccentColor] = useState(config.accentColor || "emerald");
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(config.themeMode || "light");
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig({
      name: name.trim(),
      signature: signature.trim(),
      defaultMessageTemplate: defaultMessageTemplate.trim(),
      accentColor,
      themeMode
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const colorsList = [
    { name: "emerald", label: "Zümrüt Yeşil", bg: "bg-emerald-500", border: "border-emerald-600" },
    { name: "sky", label: "Gökyüzü Mavi", bg: "bg-sky-500", border: "border-sky-600" },
    { name: "rose", label: "Gül Pembe", bg: "bg-[#FF7675]", border: "border-[#D63031]" },
    { name: "amber", label: "Altın Sarısı", bg: "bg-amber-500", border: "border-amber-600" },
    { name: "purple", label: "Asil Mor", bg: "bg-purple-500", border: "border-purple-600" },
  ];

  return (
    <div className="space-y-6">
      {/* Informational Banner */}
      <div className="bg-[#FFE66D] border-4 border-[#2D3436] rounded-3xl p-6 text-[#2D3436] shadow-xl relative overflow-hidden">
        <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-15 rotate-12 scale-125 hidden md:block">
          <BookOpen size={160} />
        </div>
        <div className="relative z-10 max-w-xl space-y-2">
          <h2 className="text-xl font-black tracking-tight uppercase">Kurum Kimlik Kartı 🏫</h2>
          <p className="text-sm font-medium leading-relaxed">
            Burada belirttiğiniz kurum ismi ve imza başlığı, hazırlayacağınız WhatsApp kutlama görsellerinin üzerine otomatik olarak nakşedilir. Akıllı AI motoru da mektupları bu üslubunuza göre özelleştirir.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form panel */}
        <form onSubmit={handleSubmit} className="lg:col-span-12 bg-white rounded-3xl border-2 border-[#CED6E0] p-6 shadow-md space-y-6">
          <h3 className="text-sm font-black uppercase text-[#CED6E0] tracking-widest">Kurum Ayarları ve Şablon Yapısı</h3>

          {isSaved && (
            <div className="bg-[#55E6C1] border-2 border-[#2D3436] text-[#2D3436] text-xs font-bold p-3.5 rounded-xl flex items-center gap-2">
              <Check size={18} className="shrink-0" />
              <span>Kurum bilgileri başarıyla kaydedildi ve tüm şablonlar güncellendi!</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* Institution Name */}
            <div className="space-y-1.5 col-span-1 md:col-span-2">
              <label className="font-bold text-[#2D3436] text-xs block">
                Okul / Kurum Resmi Adı *
              </label>
              <input
                type="text"
                required
                placeholder="Örn: Cumhuriyet Anaokulu veya Kadıköy Anadolu Lisesi"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 border border-[#CED6E0] rounded-xl focus:ring-2 focus:ring-[#FF7675] focus:outline-none text-sm text-[#2D3436]"
              />
              <span className="text-[10px] text-slate-400">Tebrik kartının en üstünde yer alan resmi başlık yazısı.</span>
            </div>

            {/* Signature Title */}
            <div className="space-y-1.5">
              <label className="font-bold text-[#2D3436] text-xs block">
                Kutlama İmza Yazısı (Okul Yönetimi Adı) *
              </label>
              <input
                type="text"
                required
                placeholder="Örn: Okul Yönetimi, Hasan Yılmaz - Okul Müdürü"
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                className="w-full p-3 border border-[#CED6E0] rounded-xl focus:ring-2 focus:ring-[#FF7675] focus:outline-none text-sm text-[#2D3436]"
              />
              <span className="text-[10px] text-slate-400">Mesajın altına ve resmin alt köşesine eklenmesini istediğiniz yetkili ünvanı.</span>
            </div>

            {/* Accent Theme Colors */}
            <div className="space-y-1.5 col-span-1 md:col-span-2">
              <label className="font-bold text-[#2D3436] text-xs block">
                Uygulama Teması Ana Rengi
              </label>
              <div className="flex flex-wrap gap-3">
                {colorsList.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setAccentColor(c.name)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition-all ${accentColor === c.name ? 'border-[#2D3436] font-bold scale-105 shadow-md bg-slate-50' : 'border-[#CED6E0] hover:bg-slate-50 text-slate-600'}`}
                  >
                    <span className={`w-4 h-4 rounded-full ${c.bg} ${c.border} border`}></span>
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Default Message Template */}
            <div className="col-span-1 md:col-span-2 space-y-1.5">
              <label className="font-bold text-[#2D3436] text-xs block">
                Yapay Zeka Olmadığında Kullanılacak Standart Şablon (Fallback) *
              </label>
              <textarea
                rows={4}
                required
                placeholder="Örn: Sevgili personelimiz, doğum gününüzü en içten dileklerimizle kutlarız..."
                value={defaultMessageTemplate}
                onChange={(e) => setDefaultMessageTemplate(e.target.value)}
                className="w-full p-3 border border-[#CED6E0] rounded-xl focus:ring-2 focus:ring-[#FF7675] focus:outline-none text-sm text-[#2D3436] leading-relaxed"
              />
              <span className="text-[10px] text-slate-400">Gemini API'sine erişilemeyen çevrimdışı durumlarda veya tek tuşluk standart tebrikler için kullanılır.</span>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="submit"
              className="bg-[#55E6C1] hover:bg-[#58B19F] text-[#2D3436] text-xs font-black px-8 py-3 rounded-2xl border-b-4 border-[#3ca085] transition-all flex items-center gap-2 active:translate-y-[2px] active:border-b-2"
            >
              <Save size={16} />
              Kurum Bilgilerini Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
