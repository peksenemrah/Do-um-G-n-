/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;
const app = express();

app.use(express.json());

// Initialize Gemini safely
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API successfully initialized on server.");
  } catch (error) {
    console.error("Failed to initialize Gemini API:", error);
  }
} else {
  console.log("No valid GEMINI_API_KEY found. AI features will run in demo/fallback mode.");
}

// API endpoint to generate creative, personalized birthday wishes
app.post("/api/generate-greeting", async (req, res) => {
  const { staffName, role, notes, institutionName } = req.body;

  if (!staffName) {
    return res.status(400).json({ error: "Personel adı boş olamaz." });
  }

  // Fallback Turkish templates if Gemini is not configured
  const fallbacks = [
    `Sevgili ${staffName}, yeni yaşınızın size, ailenize ve tüm sevdiklerinize sağlık, mutluluk ve huzur getirmesini dileriz. Okulumuza kattığınız tüm değerler için teşekkür ederiz! Genç dimağları geleceğe hazırladığımız bu yolda birlikteliğimiz daim olsun. İyi ki doğdunuz! 🎂🎈`,
    `Değerli ${staffName} öğretmenimiz/personelimiz, doğum gününüzü en içten dileklerimizle kutlarız. Yeni yaşınızda her şeyin gönlünüzce olmasını, sağlıklı, huzurlu ve başarı dolu bir eğitim-öğretim yılı geçirmenizi dileriz. Nice mutlu yıllara! 🌸🌟`,
    `Sevgili ${staffName}, bugün başarı merdivenlerini tırmanırken attığımız her adımda emeğiniz olan özel bir gün. Doğum gününüz kutlu olsun! Sağlıklı, sıhhatli ve her gününüzün bir öncekinden daha huzurlu geçeceği harika bir yaş dileriz. 🥧🥳`
  ];

  if (!ai) {
    // Return a random beautiful fallback
    const randomIndex = Math.floor(Math.random() * fallbacks.length);
    return res.json({
      greeting: fallbacks[randomIndex],
      isDemo: true,
      message: "Standart şablon kullanıldı (AI özellikleri için GEMINI_API_KEY ayarlanmalıdır)."
    });
  }

  try {
    const prompt = `Sen okuldaki personelin doğum gününü kutlayan sıcak, samimi ve profesyonel bir okul yöneticisisin.
Okul adı: ${institutionName || 'Okulumuz'}
Personel adı: ${staffName}
Branş/Görev: ${role || 'Değerli Personelimiz'}
${notes ? `Özel Notlar: ${notes}` : ''}

Bu kişiye özel, onun branşıyla/göreviyle tatlı bir ilişki kuran (örneğin matematik öğretmenine sayılarla veya denklemlerle ilgili, spor öğretmenine hareket veya şampiyonlukla ilgili hoş bir espri veya gönderme yapan, eğer temizlik görevlisiyse emeğine ve yarattığı hijyen dolu ortama vurgu yapan, müdür yardımcısı veya memursa düzen, disiplin ve çalışkanlığına teşekkür eden, rehber öğretmenine ruhsal destek ve rehberlik teması yükleyen), samimi, içten, WhatsApp'ta paylaşmaya çok uygun bir Türkçe doğum günü kutlaması yaz.
Yazacağın mesaj en fazla 3-4 cümle (yaklaşık 40-70 kelime) olsun. Kutlama mesajına şık emojiler de ekle.
Mesajın sonuna okul adı veya bir yönetici imzası EKLEME. Sadece kutlama gövdesini yaz.
Çıktı olarak sadece tebrik mesajını döndür, başka hiçbir açıklama, başlık, 'Tabii ki' gibi dolgu sözleri veya tırnak işareti ekleme.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const greetingText = response.text ? response.text.trim() : null;

    if (!greetingText) {
      throw new Error("Empty response from Gemini.");
    }

    return res.json({ greeting: greetingText, isDemo: false });
  } catch (error: any) {
    console.error("Gemini billing/api error:", error);
    const randomIndex = Math.floor(Math.random() * fallbacks.length);
    return res.json({
      greeting: fallbacks[randomIndex],
      isDemo: true,
      error: error.message || "Bilinmeyen API hatası",
      message: "Hata oluştuğu için standart şablon kullanıldı."
    });
  }
});

// Setup Vite and routing
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer();
