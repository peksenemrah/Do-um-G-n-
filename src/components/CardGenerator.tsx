/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from "react";
import { StaffMember, InstitutionConfig, CardTheme } from "../types";
import { PRESET_THEMES, formatBirthDate, cleanPhoneNumber } from "../utils";
import { 
  Sparkles, 
  Download, 
  MessageCircle, 
  RefreshCw, 
  ArrowLeft, 
  Check, 
  Sliders, 
  Info,
  Layers,
  FileImage
} from "lucide-react";

interface CardGeneratorProps {
  member: StaffMember;
  institution: InstitutionConfig;
  onBack: () => void;
}

export default function CardGenerator({
  member,
  institution,
  onBack
}: CardGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const [selectedThemeId, setSelectedThemeId] = useState<string>("elegant_classic");
  const [customMessage, setCustomMessage] = useState<string>("");
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>("");
  const [isImageCopied, setIsImageCopied] = useState<boolean>(false);

  const selectedTheme = PRESET_THEMES.find(t => t.id === selectedThemeId) || PRESET_THEMES[0];

  // Load default template on mount
  useEffect(() => {
    // Generate default greeting text on load
    const standardGreeting = `Sevgili ${member.name}, okulumuza kattığınız cana yakın enerjiniz ve özverili çalışmalarınız için teşekkür ederiz. Yeni yaşınızın size, ailenize ve tüm sevdiklerinize sağlık, esenlik ve bolca mutluluk getirmesini dileriz. Doğum gününüz kutlu olsun! 🎉`;
    setCustomMessage(standardGreeting);
  }, [member]);

  // Handle trigger for Gemini API Text Generator
  const generateAIGreeting = async () => {
    setIsGeneratingAI(true);
    setAiError("");
    try {
      const response = await fetch("/api/generate-greeting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staffName: member.name,
          role: member.role,
          notes: member.notes,
          institutionName: institution.name
        })
      });
      const data = await response.json();
      if (data.greeting) {
        setCustomMessage(data.greeting);
      } else {
        throw new Error("Yaratıcı tebrik metni üretilemedi.");
      }
    } catch (err: any) {
      console.error(err);
      setAiError("Yapay Zeka ile bağlantı kurulamadı. Standart şablon aktif edildi.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Canvas drawing function that runs whenever the message or theme changes
  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas dimensions to 800x800 for high resolution sharing
    const width = 800;
    const height = 800;
    canvas.width = width;
    canvas.height = height;

    // 1. Draw gradient background
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, selectedTheme.bgHexStart);
    gradient.addColorStop(1, selectedTheme.bgHexEnd);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // 2. Draw Theme Patterns
    ctx.save();
    if (selectedTheme.pattern === "balloons") {
      drawBalloonsPattern(ctx, width, height, selectedTheme.accentColor);
    } else if (selectedTheme.pattern === "stars") {
      drawStarsPattern(ctx, width, height, selectedTheme.accentColor);
    } else if (selectedTheme.pattern === "elegant") {
      drawElegantBorders(ctx, width, height, selectedTheme.accentColor);
    } else if (selectedTheme.pattern === "nature") {
      drawPastelFoliage(ctx, width, height, selectedTheme.accentColor);
    } else if (selectedTheme.pattern === "cake") {
      drawCelebrationCake(ctx, width, height, selectedTheme.accentColor);
    }
    ctx.restore();

    // 3. Draw Header Title and Institution name
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = selectedTheme.textColor;
    
    // Draw Institution Name Small and Clean
    ctx.font = "bold 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = `${selectedTheme.textColor}dd`;
    const instUpper = (institution.name || "CUMHURİYET İLKOKULU").toUpperCase();
    ctx.fillText(instUpper, width / 2, 80);

    // Divider line below school name
    ctx.strokeStyle = `${selectedTheme.accentColor}cc`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 120, 105);
    ctx.lineTo(width / 2 + 120, 105);
    ctx.stroke();

    // Decorative Icon or emoji rendering
    ctx.font = "64px 'Plus Jakarta Sans', sans-serif";
    let iconEmoji = "🎉";
    if (selectedTheme.pattern === "cake") iconEmoji = "🎂";
    if (selectedTheme.pattern === "nature") iconEmoji = "✨";
    if (selectedTheme.pattern === "balloons") iconEmoji = "🎈";
    ctx.fillText(iconEmoji, width / 2, 190);

    // Headline
    ctx.font = "black 52px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = selectedTheme.accentColor;
    ctx.shadowColor = "rgba(0, 0, 0, 0.2)";
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillText("İYİ Kİ DOĞDUNUZ!", width / 2, 270);
    ctx.restore();

    // 4. Draw Staff Name and Role card
    ctx.save();
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0, 0, 0, 0.15)";
    ctx.shadowBlur = 10;
    
    // Name
    ctx.font = "extrabold 48px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = selectedTheme.textColor;
    ctx.fillText(member.name, width / 2, 350);

    // Role
    ctx.font = "italic 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = `${selectedTheme.textColor}cc`;
    ctx.fillText(member.role, width / 2, 395);
    ctx.restore();

    // Decorative bracket line
    ctx.save();
    ctx.strokeStyle = `${selectedTheme.accentColor}aa`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(150, 430);
    ctx.lineTo(width - 150, 430);
    ctx.stroke();
    ctx.restore();

    // 5. Draw customized warm message
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = selectedTheme.textColor;
    ctx.font = "500 24px 'Plus Jakarta Sans', sans-serif";
    
    // Auto-wrap and draw message
    wrapText(ctx, customMessage, width / 2, 480, 560, 36);
    ctx.restore();

    // 6. Draw Signature / Signoff bottom right
    ctx.save();
    ctx.textAlign = "right";
    ctx.fillStyle = `${selectedTheme.textColor}bb`;
    ctx.font = "bold 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("En İçten Dileklerimizle,", width - 100, 715);
    
    ctx.fillStyle = selectedTheme.accentColor;
    ctx.font = "black italic 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(institution.signature || "Semih Kurt - Okul Müdürü", width - 100, 745);
    ctx.restore();
  };

  // Recursive wrapper text implementation
  const wrapText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) => {
    const words = text.split(" ");
    let line = "";
    let currentY = y;

    for (let n = 0; n < words.length; n++) {
      let testLine = line + words[n] + " ";
      let metrics = ctx.measureText(testLine);
      let testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, currentY);
        line = words[n] + " ";
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
  };

  // Draw background decorative items depending on theme
  const drawBalloonsPattern = (ctx: CanvasRenderingContext2D, w: number, h: number, accentHex: string) => {
    const colors = ["#FF7675", "#55E6C1", "#FFE66D", "#FD79A8", "#9b59b6"];
    
    // Function to draw balloon vector
    const drawBalloon = (bx: number, by: number, radius: number, color: string) => {
      ctx.beginPath();
      ctx.arc(bx, by, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      
      // string line
      ctx.beginPath();
      ctx.moveTo(bx, by + radius);
      ctx.bezierCurveTo(bx - 10, by + radius + 30, bx + 15, by + radius + 60, bx, by + radius + 110);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // gloss highlight
      ctx.beginPath();
      ctx.arc(bx - radius/2, by - radius/2, radius/4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.fill();
    };

    drawBalloon(80, 180, 45, colors[0]);
    drawBalloon(125, 220, 35, colors[2]);
    drawBalloon(w - 90, 150, 40, colors[1]);
    drawBalloon(w - 140, 210, 30, colors[3]);
    
    // Floating tiny confetti shapes
    for (let i = 0; i < 25; i++) {
      ctx.beginPath();
      const cx = Math.random() * w;
      const cy = Math.random() * h;
      const r = Math.random() * 4 + 2;
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)] + "99";
      ctx.fill();
    }
  };

  const drawStarsPattern = (ctx: CanvasRenderingContext2D, w: number, h: number, accentHex: string) => {
    const drawStar = (cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) => {
      let rot = (Math.PI / 2) * 3;
      let x = cx;
      let y = cy;
      const step = Math.PI / spikes;

      ctx.beginPath();
      ctx.moveTo(cx, cy - outerRadius);
      for (let i = 0; i < spikes; i++) {
        x = cx + Math.cos(rot) * outerRadius;
        y = cy + Math.sin(rot) * outerRadius;
        ctx.lineTo(x, y);
        rot += step;

        x = cx + Math.cos(rot) * innerRadius;
        y = cy + Math.sin(rot) * innerRadius;
        ctx.lineTo(x, y);
        rot += step;
      }
      ctx.lineTo(cx, cy - outerRadius);
      ctx.closePath();
      ctx.fillStyle = accentHex;
      ctx.fill();
    };

    // Twinkling star layout elements
    drawStar(110, 140, 5, 20, 10);
    drawStar(w - 120, 240, 5, 16, 8);
    drawStar(80, h - 180, 4, 12, 6);
    drawStar(w - 110, h - 120, 5, 25, 12);

    // Floating circles / sparks
    for (let i = 0; i < 30; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 3 + 1, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
      ctx.fill();
    }
  };

  const drawElegantBorders = (ctx: CanvasRenderingContext2D, w: number, h: number, accentHex: string) => {
    // Beautiful professional double line frame
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, w - 60, h - 60);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
    ctx.lineWidth = 1;
    ctx.strokeRect(38, 38, w - 76, h - 76);

    // Ornamental corner markers
    const size = 30;
    const corners = [
      [30, 30],
      [w - 30 - size, 30],
      [30, h - 30 - size],
      [w - 30 - size, h - 30 - size]
    ];
    corners.forEach(([cx, cy]) => {
      ctx.fillStyle = accentHex;
      ctx.fillRect(cx - 3, cy - 3, size + 6, 6);
      ctx.fillRect(cx - 3, cy - 3, 6, size + 6);
    });
  };

  const drawPastelFoliage = (ctx: CanvasRenderingContext2D, w: number, h: number, accentHex: string) => {
    // Minimalist soft botanical leaves or organic fluid circles in the background
    ctx.fillStyle = "rgba(21, 128, 61, 0.08)";
    
    // Large circles
    ctx.beginPath();
    ctx.arc(-50, -50, 250, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(w + 100, h / 2, 220, 0, Math.PI * 2);
    ctx.fill();

    // Little floral leaves at the bottom left-hand
    ctx.beginPath();
    ctx.ellipse(80, h - 100, 30, 60, Math.PI / 4, 0, Math.PI * 2);
    ctx.ellipse(120, h - 130, 20, 45, Math.PI / 6, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(21, 128, 61, 0.15)";
    ctx.fill();
  };

  const drawCelebrationCake = (ctx: CanvasRenderingContext2D, w: number, h: number, accentHex: string) => {
    // Elegant warm sprinkles/celebration dots
    const colors = ["#f43f5e", "#db2777", "#fb7185", "#fbbf24", "#38bdf8"];
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      const cx = Math.random() * w;
      const cy = Math.random() * h;
      // Draw standard cylinder sprinkles
      const l = Math.random() * 8 + 6;
      const angle = Math.random() * Math.PI;
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * l, cy + Math.sin(angle) * l);
      ctx.strokeStyle = colors[Math.floor(Math.random() * colors.length)] + "90";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.stroke();
    }
  };

  // Trigger redraw on mount, on customized state edits, or whenever state changes
  useEffect(() => {
    redrawCanvas();
  }, [selectedThemeId, customMessage, member, institution]);

  // Download logic
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    try {
      const imgUrl = canvas.toDataURL("image/jpeg", 0.95);
      const downloadLink = document.createElement("a");
      downloadLink.href = imgUrl;
      const cleanName = member.name.toLowerCase().replace(/\s+/g, "_");
      downloadLink.download = `${cleanName}_dogum_gunu.jpg`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    } catch (err) {
      alert("Görsel indirilirken tarayıcı kaynaklı bir kısıt kısıtı oluştu.");
    }
  };

  // WhatsApp Draft generation
  const handleWhatsAppSend = () => {
    // Try copying card explanation to clipboard
    const waText = `🎂 *${institution.name || "Cumhuriyet İlkokulu"} Doğum Günü Tebrik Bildirisi* 🥳\n\nSevgili *${member.name}* (${member.role}), bugün yeni yaşınıza girmenin heyecanını paylaşıyoruz!\n\n"${customMessage}"\n\n- *En içten dileklerimizle, ${institution.signature}* 🏫🌟`;
    
    const waPhone = cleanPhoneNumber(member.phone || "");
    const waUrl = waPhone 
      ? `https://wa.me/${waPhone}?text=${encodeURIComponent(waText)}`
      : `https://wa.me/?text=${encodeURIComponent(waText)}`;
    
    window.open(waUrl, "_blank");
  };

  return (
    <div className="space-y-6">
      {/* Top action header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-xs text-[#2D3436] bg-white border border-[#CED6E0] hover:bg-slate-50 font-bold px-3.5 py-2 rounded-xl transition-colors shadow-sm"
        >
          <ArrowLeft size={15} /> Geri Dön
        </button>
        <span className="text-xs bg-[#FF7675]/10 text-[#FF7675] font-bold px-3 py-1 rounded-full border border-[#FF7675]/20">
          Kutlama Kartı Laboratuvarı 🚀
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Visual Frame Live Preview */}
        <div className="lg:col-span-5 flex flex-col items-center bg-[#2D3436] rounded-[36px] p-6 shadow-2xl relative overflow-hidden">
          <div className="w-full flex items-center justify-between mb-4">
            <span className="text-white/60 text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              WhatsApp Görsel Canlı Önizleme
            </span>
            <span className="text-[10px] text-white/40 font-mono">800x800 PX</span>
          </div>

          {/* Actual HTML5 Canvas */}
          <div className="w-full max-w-[340px] aspect-square overflow-hidden rounded-2xl border-2 border-white/15 bg-slate-800 shadow-inner">
            <canvas 
              ref={canvasRef} 
              className="w-full h-full object-contain cursor-zoom-in"
              title="Önizlemeyi indirmek için aşağıdaki butonu kullanın."
            />
          </div>

          {/* Quick instructions */}
          <p className="text-white/40 text-[10px] mt-4 text-center px-4 leading-relaxed">
            Yukarıdaki görsel dinamik olarak tarayıcınızda çizilir. İndirdiğinizde yüksek çözünürlüklü olarak kaydedilir.
          </p>

          <div className="w-full mt-5 pt-4 border-t border-white/10 flex flex-col gap-2.5">
            <button
              onClick={handleDownload}
              className="w-full bg-[#55E6C1] hover:bg-[#58B19F] text-[#2D3436] text-xs font-black py-3.5 rounded-xl border-b-4 border-[#3ca085] flex items-center justify-center gap-2 active:translate-y-[2px] transition-all"
            >
              <Download size={15} /> Görseli Cihaza İndir (JPG)
            </button>
            <button
              onClick={handleWhatsAppSend}
              className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-black py-3.5 rounded-xl border-b-4 border-[#128C7E] flex items-center justify-center gap-2 active:translate-y-[2px] transition-all"
            >
              <MessageCircle size={15} /> WhatsApp Üzerinden Paylaş
            </button>
          </div>
        </div>

        {/* Right Side: Design controls, live text customizer, and AI generation */}
        <div className="lg:col-span-7 space-y-6">
          {/* Theme switcher */}
          <div className="bg-white rounded-3xl border-2 border-[#CED6E0] p-5 shadow-sm space-y-3.5">
            <h4 className="text-xs font-bold text-[#2D3436] flex items-center gap-1.5 uppercase tracking-wide">
              <Sliders size={15} className="text-[#FF7675]" />
              Kutlama Kartı Teması Seçin
            </h4>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PRESET_THEMES.map((theme) => {
                const isSelected = theme.id === selectedThemeId;
                return (
                  <button
                    key={theme.id}
                    onClick={() => setSelectedThemeId(theme.id)}
                    className={`p-3 rounded-2xl border-2 text-left transition-all ${
                      isSelected 
                        ? 'border-[#2D3436] bg-slate-50 font-bold scale-[1.02]' 
                        : 'border-slate-100 hover:border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={`w-3.5 h-3.5 rounded-full bg-gradient-to-tr ${theme.gradientStart} ${theme.gradientEnd} border border-black/10`}></span>
                      <span className="text-[11px] font-bold text-[#2D3436] truncate">{theme.name}</span>
                    </div>
                    <span className="text-[9px] text-slate-400 block truncate">Deseni: {theme.pattern}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI Generator Panel */}
          <div className="bg-[#FFF9F0] rounded-3xl border-4 border-[#FFE66D] p-5 shadow-sm space-y-4 relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <span className="bg-[#FFE66D] text-[#866500] text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider block w-fit">
                  Google Gemini Destekli
                </span>
                <h4 className="text-sm font-black text-[#2D3436]">Kişisel Yapay Zeka Mesaj Sihirbazı</h4>
                <p className="text-[11px] text-slate-500 max-w-md lead-snug">
                  Gemini yapay zeka motorumuz, bu personelin branşına ({member.role}) ve varsa eklediğiniz özel notlara bakarak tamamen ona özel samimi bir kutlama üretir.
                </p>
              </div>

              <div className="text-2xl shrink-0">🤖</div>
            </div>

            {member.notes && (
              <div className="bg-white/80 border border-[#FFE66D] rounded-xl p-3 text-[11px] text-slate-600 italic">
                <span className="font-bold block not-italic text-slate-700 text-[10px]">Tespit Edilen Personel Notu:</span>
                "{member.notes}"
              </div>
            )}

            {aiError && (
              <p className="text-rose-500 text-[11px] font-semibold flex items-center gap-1">
                <Info size={12} /> {aiError}
              </p>
            )}

            <button
              onClick={generateAIGreeting}
              disabled={isGeneratingAI}
              className="bg-[#2D3436] hover:bg-slate-800 disabled:bg-slate-400 text-white font-black text-xs py-3 px-5 rounded-2xl flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all w-full"
            >
              {isGeneratingAI ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  Kişiye Özel Akıllı Mesaj Yazılıyor...
                </>
              ) : (
                <>
                  <Sparkles size={14} className="text-[#FFE66D]" />
                  Yapay Zeka İle Mesajı Yeniden Yaz
                </>
              )}
            </button>
          </div>

          {/* Live Message customizing textarea */}
          <div className="bg-white rounded-3xl border-2 border-[#CED6E0] p-5 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
              <h4 className="text-xs font-bold text-[#2D3436] uppercase tracking-wide">
                Kutlama Mesaj Gövdesi
              </h4>
              <span className="text-[10px] text-slate-400">Canlı Güncellenir ({customMessage.length} karakter)</span>
            </div>

            <textarea
              rows={4}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full text-xs text-[#2D3436] p-3 border border-[#CED6E0] rounded-xl focus:ring-1 focus:ring-[#FF7675] focus:outline-none leading-relaxed"
              placeholder="Görselde yayınlanacak kutlama tebriğini buraya yazınız..."
            />

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-[11px] text-slate-500">
              💡 <span className="font-semibold text-slate-700">Uzman Önerisi:</span> Metni çok uzun tutmamanız (3 cümleyi aşmamanız), doğum günü kartının kompozisyonu ve yazıların okunabilirliği açısından harika sonuçlar üretir.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
