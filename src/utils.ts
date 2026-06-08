/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StaffMember, InstitutionConfig, CardTheme } from "./types";

// Standard Turkish Months helper
export const TURKISH_MONTHS = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
];

// Helper to get today's date adjusted to Turkey time
export function getLocalDate(): Date {
  // Safe date parsing in standard ISO format
  const now = new Date();
  return now;
}

// Check if a birthday is today, ignoring the year
export function isTodayBirthday(birthDateStr: string): boolean {
  if (!birthDateStr) return false;
  const today = getLocalDate();
  const [bYear, bMonth, bDay] = birthDateStr.split("-").map(Number);
  return today.getMonth() + 1 === bMonth && today.getDate() === bDay;
}

// Calculate days remaining until the next birthday occurrence
export function getDaysUntilBirthday(birthDateStr: string): number {
  if (!birthDateStr) return 999;
  const today = getLocalDate();
  const currentYear = today.getFullYear();

  const [bYear, bMonth, bDay] = birthDateStr.split("-").map(Number);
  
  // Create birthday this year
  const bdayThisYear = new Date(currentYear, bMonth - 1, bDay);
  
  // If the birthday already passed this year, set it to next year
  if (bdayThisYear.getTime() < new Date(currentYear, today.getMonth(), today.getDate()).getTime()) {
    bdayThisYear.setFullYear(currentYear + 1);
  }
  
  // Calculate difference in days
  const oneDayMs = 24 * 60 * 60 * 1000;
  const diffTime = bdayThisYear.getTime() - new Date(currentYear, today.getMonth(), today.getDate()).getTime();
  const diffDays = Math.ceil(diffTime / oneDayMs);
  
  return diffDays === 0 ? 0 : diffDays;
}

// Format birth date in beautiful Turkish format (e.g. "8 Haziran")
export function formatBirthDate(birthDateStr: string, includeYear: boolean = false): string {
  if (!birthDateStr) return "-";
  const [bYear, bMonth, bDay] = birthDateStr.split("-").map(Number);
  if (isNaN(bMonth) || isNaN(bDay)) return birthDateStr;
  
  const monthName = TURKISH_MONTHS[bMonth - 1] || "";
  const yearStr = includeYear && !isNaN(bYear) && bYear > 1900 ? ` ${bYear}` : "";
  return `${bDay} ${monthName}${yearStr}`;
}

// Map roles to fun thematic tags or avatars
export function getRoleColorAndIcon(role: string): { bg: string; text: string; icon: string } {
  const norm = role.toLowerCase();
  if (norm.includes("matematik") || norm.includes("fizik") || norm.includes("kimya") || norm.includes("fen") || norm.includes("sayı")) {
    return { bg: "bg-blue-100", text: "text-blue-700", icon: "📐" };
  }
  if (norm.includes("edebiyat") || norm.includes("türkçe") || norm.includes("dil") || norm.includes("tarih") || norm.includes("coğrafya") || norm.includes("sosyal")) {
    return { bg: "bg-amber-100", text: "text-amber-700", icon: "📚" };
  }
  if (norm.includes("beden") || norm.includes("spor") || norm.includes("antrenör")) {
    return { bg: "bg-emerald-100", text: "text-emerald-700", icon: "⚽" };
  }
  if (norm.includes("müzik") || norm.includes("resim") || norm.includes("görsel") || norm.includes("sanat")) {
    return { bg: "bg-purple-100", text: "text-purple-700", icon: "🎨" };
  }
  if (norm.includes("rehber") || norm.includes("pdr") || norm.includes("danışman")) {
    return { bg: "bg-teal-100", text: "text-teal-700", icon: "🤝" };
  }
  if (norm.includes("müdür") || norm.includes("yönetici") || norm.includes("başkan")) {
    return { bg: "bg-red-100", text: "text-red-700", icon: "🎖️" };
  }
  if (norm.includes("hizmet") || norm.includes("temizlik") || norm.includes("aşçı") || norm.includes("güvenlik") || norm.includes("teknisyen")) {
    return { bg: "bg-slate-100", text: "text-slate-700", icon: "🛠️" };
  }
  return { bg: "bg-indigo-100", text: "text-indigo-700", icon: "🏫" };
}

// Generate unique ID
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

// Standard beautiful templates for cards
export const PRESET_THEMES: CardTheme[] = [
  {
    id: "elegant_classic",
    name: "Klasik Altın Altın",
    gradientStart: "from-[#1e293b]",
    gradientEnd: "to-[#0f172a]",
    bgHexStart: "#1e293b",
    bgHexEnd: "#0f172a",
    textColor: "#f8fafc",
    accentColor: "#fbbf24", // Gold
    accentClass: "text-amber-400 bg-amber-950",
    pattern: "elegant"
  },
  {
    id: "playful_balloons",
    name: "Neşeli Balonlar",
    gradientStart: "from-[#ec4899]",
    gradientEnd: "to-[#8b5cf6]",
    bgHexStart: "#ec4899",
    bgHexEnd: "#8b5cf6",
    textColor: "#ffffff",
    accentColor: "#fde047", // Yellow
    accentClass: "text-pink-100 bg-pink-900",
    pattern: "balloons"
  },
  {
    id: "modern_pastel",
    name: "Modern Soft",
    gradientStart: "from-[#f0fdf4]",
    gradientEnd: "to-[#dcfce7]",
    bgHexStart: "#f0fdf4",
    bgHexEnd: "#dcfce7",
    textColor: "#14532d", // Forest Green
    accentColor: "#15803d",
    accentClass: "text-emerald-700 bg-emerald-100",
    pattern: "nature"
  },
  {
    id: "tech_stars",
    name: "Kozmik Yıldızlar",
    gradientStart: "from-[#3b82f6]",
    gradientEnd: "to-[#1d4ed8]",
    bgHexStart: "#3b82f6",
    bgHexEnd: "#1d4ed8",
    textColor: "#ffffff",
    accentColor: "#60a5fa", // Cyan/Sky
    accentClass: "text-sky-100 bg-sky-900",
    pattern: "stars"
  },
  {
    id: "celebration_cake",
    name: "Yaş Pasta",
    gradientStart: "from-[#fdf2f8]",
    gradientEnd: "to-[#fce7f3]",
    bgHexStart: "#fdf2f8",
    bgHexEnd: "#fce7f3",
    textColor: "#9d174d", // Rose Text
    accentColor: "#db2777",
    accentClass: "text-pink-700 bg-pink-100",
    pattern: "cake"
  }
];

// Bulk paste text parser
// Parses text and handles common Turkish separators and date structures
export function parseBulkInput(text: string): Omit<StaffMember, "id">[] {
  if (!text || !text.trim()) return [];
  
  const lines = text.split("\n");
  const parsed: Omit<StaffMember, "id">[] = [];
  
  const today = getLocalDate();
  const defaultYear = today.getFullYear();

  for (let line of lines) {
    line = line.trim();
    if (!line) continue;
    
    // Attempt standard splitting options
    // 1. separator list check
    let parts: string[] = [];
    if (line.includes(";")) {
      parts = line.split(";");
    } else if (line.includes(",")) {
      parts = line.split(",");
    } else if (line.includes("\t")) {
      parts = line.split("\t");
    } else if (line.includes(" - ")) {
      parts = line.split(" - ");
    } else {
      // Last resort: simple spaces, but try splitting by commas if there
      parts = [line];
    }
    
    // Standardize part clean up
    parts = parts.map(p => p.trim()).filter(Boolean);
    
    if (parts.length === 0) continue;
    
    let name = parts[0] || "İsimsiz Personel";
    let role = parts[1] || "Okul Personeli";
    let rawDate = parts[2] || "";
    let phone = parts[3] || "";
    
    // If we only have name and date (e.g. 2 parts), let's detect if the second part is a date
    if (parts.length === 2) {
      if (detectDate(parts[1])) {
        rawDate = parts[1];
        role = "Okul Personeli";
      }
    }
    
    const parsedDate = parseDateString(rawDate, defaultYear);
    
    parsed.push({
      name,
      role,
      birthDate: parsedDate,
      phone: phone ? cleanPhoneNumber(phone) : "",
      gender: "F"
    });
  }
  
  return parsed;
}

// Helper to check if a string is a date
function detectDate(str: string): boolean {
  if (!str) return false;
  // Patterns like dd.mm.yyyy, dd/mm/yyyy, yyyy-mm-dd
  const dateRegex = /(\d{1,2})[\.\-\/](\d{1,2})[\.\-\/](\d{2,4})|(\d{4})[\-\.\/](\d{1,2})[\-\.\/](\d{1,2})/;
  return dateRegex.test(str);
}

// Clean phone numbers into clean international format without spaces
export function cleanPhoneNumber(phoneStr: string): string {
  if (!phoneStr) return "";
  let digits = phoneStr.replace(/\D/g, "");
  // If it starts with 0, drop the zero and add TR country prefix 90 if missing
  if (digits.startsWith("0")) {
    digits = digits.substring(1);
  }
  if (!digits.startsWith("90") && digits.length === 10) {
    digits = "90" + digits;
  }
  return digits;
}

// Normalize date into YYYY-MM-DD
function parseDateString(dateStr: string, defaultYear: number): string {
  if (!dateStr) {
    // Generate a default date of today
    const now = getLocalDate();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return `${defaultYear - 30}-${mm}-${dd}`;
  }
  
  // Format clean up
  const clean = dateStr.replace(/\s+/g, "").replace(/\//g, ".").replace(/-/g, ".");
  const p = clean.split(".");
  
  let year = defaultYear - 30; // Default year
  let month = 1;
  let day = 1;

  if (p.length >= 3) {
    // Check if the first bit or last bit is YYYY
    if (p[0].length === 4) {
      // YYYY.MM.DD
      year = parseInt(p[0]);
      month = parseInt(p[1]);
      day = parseInt(p[2]);
    } else {
      // DD.MM.YYYY
      day = parseInt(p[0]);
      month = parseInt(p[1]);
      year = parseInt(p[2]);
    }
  } else if (p.length === 2) {
    // DD.MM (without year) - extremely common for birthday trackers!
    day = parseInt(p[0]);
    month = parseInt(p[1]);
  } else {
    // Try regex
    const numbers = dateStr.replace(/\D/g, "");
    if (numbers.length === 8) {
      // DDMMYYYY
      day = parseInt(numbers.substring(0, 2));
      month = parseInt(numbers.substring(2, 4));
      year = parseInt(numbers.substring(4, 8));
    } else if (numbers.length === 4) {
      // DDMM
      day = parseInt(numbers.substring(0, 2));
      month = parseInt(numbers.substring(2, 4));
    }
  }

  // Final check bounds
  if (isNaN(month) || month < 1 || month > 12) month = 1;
  if (isNaN(day) || day < 1 || day > 31) day = 1;
  if (isNaN(year) || year < 1920 || year > defaultYear) year = defaultYear - 30;

  const yyyy = String(year);
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");

  return `${yyyy}-${mm}-${dd}`;
}

// Generate beautiful Turkish Seed Data specifically aligned with GMT+3 / standard June calendar
export function getDemoStaffList(): StaffMember[] {
  return [
    { id: "staff-1", name: "Neşe Dilber", role: "Sınıf Öğretmeni", birthDate: "1985-01-01", gender: "F" },
    { id: "staff-2", name: "Demet Kesen", role: "Okul Personeli", birthDate: "1985-01-03", gender: "F" },
    { id: "staff-3", name: "Sevgi Öztürk", role: "Okul Personeli", birthDate: "1985-01-03", gender: "F" },
    { id: "staff-4", name: "Arzu Şahin Gür", role: "Matematik Öğretmeni", birthDate: "1985-01-11", gender: "F" },
    { id: "staff-5", name: "Derya Aktaş Savaşır", role: "Sınıf Öğretmeni", birthDate: "1985-01-12", gender: "F" },
    { id: "staff-6", name: "Ahmet Ayyıldız", role: "Okul Müdür Yardımcısı", birthDate: "1985-01-15", gender: "M" },
    { id: "staff-7", name: "Sevcan Timuçin Kartal", role: "İngilizce Öğretmeni", birthDate: "1985-01-17", gender: "F" },
    { id: "staff-8", name: "Esen Demiröz", role: "Sınıf Öğretmeni", birthDate: "1985-02-06", gender: "F" },
    { id: "staff-9", name: "Salih Sevgi", role: "Beden Eğitimi Öğretmeni", birthDate: "1985-02-17", gender: "M" },
    { id: "staff-10", name: "Sevilay İleri", role: "Okul Memuru", birthDate: "1985-02-17", gender: "F" },
    { id: "staff-11", name: "Nurcan Öztayşi", role: "Edebiyat Öğretmeni", birthDate: "1985-02-18", gender: "F" },
    { id: "staff-12", name: "Ebrar Rukiye Doğan", role: "Rehber Öğretmen (PDR)", birthDate: "1985-03-04", gender: "F" },
    { id: "staff-13", name: "Kübra Yılmaz", role: "Sınıf Öğretmeni", birthDate: "1985-03-18", gender: "F" },
    { id: "staff-14", name: "Aysel Ötenen", role: "Okul Personeli", birthDate: "1985-03-21", gender: "F" },
    { id: "staff-15", name: "Sevda Vural", role: "Sınıf Öğretmeni", birthDate: "1985-04-08", gender: "F" },
    { id: "staff-16", name: "Barış Samancı", role: "Fen Bilgisi Öğretmeni", birthDate: "1985-04-09", gender: "M" },
    { id: "staff-17", name: "Mustafa Mert Toplu", role: "Matematik Öğretmeni", birthDate: "1985-04-15", gender: "M" },
    { id: "staff-18", name: "Sevgi Ayyıldız", role: "Okul Personeli", birthDate: "1985-04-18", gender: "F" },
    { id: "staff-19", name: "Güldemet Çalışkan", role: "Sınıf Öğretmeni", birthDate: "1985-04-20", gender: "F" },
    { id: "staff-20", name: "Bülent Eroğlu", role: "Tarih Öğretmeni", birthDate: "1985-04-24", gender: "M" },
    { id: "staff-21", name: "Tuna Doğru", role: "Okul Çalışanı", birthDate: "1985-04-30", gender: "M" },
    { id: "staff-22", name: "Ayşegül Aylanç", role: "Sınıf Öğretmeni", birthDate: "1985-05-01", gender: "F" },
    { id: "staff-23", name: "Yasin Erbulundu", role: "Beden Eğitimi Öğretmeni", birthDate: "1985-05-08", gender: "M" },
    { id: "staff-24", name: "Aylin Karaahmet", role: "Türkçe Öğretmeni", birthDate: "1985-05-11", gender: "F" },
    { id: "staff-25", name: "Gül Alibaş Sütçü", role: "Okul Memuru", birthDate: "1985-05-13", gender: "F" },
    { id: "staff-26", name: "Müşerref Bozdağ", role: "Sınıf Öğretmeni", birthDate: "1985-05-13", gender: "F" },
    { id: "staff-27", name: "İlknur Akın", role: "Müzik Öğretmeni", birthDate: "1985-06-04", gender: "F" },
    { id: "staff-28", name: "Özlem Eravcı", role: "Sınıf Öğretmeni", birthDate: "1985-06-07", gender: "F" },
    { id: "staff-29", name: "Nihal Ermez", role: "Rehber Öğretmen (PDR)", birthDate: "1985-06-07", gender: "F" },
    { id: "staff-30", name: "Saadet Ata Sucu", role: "Görsel Sanatlar Öğretmeni", birthDate: "1985-06-08", gender: "F" },
    { id: "staff-31", name: "Arzu Akgüner", role: "Sınıf Öğretmeni", birthDate: "1985-06-20", gender: "F" },
    { id: "staff-32", name: "Sevcan Çınar", role: "Okul Personeli", birthDate: "1985-06-27", gender: "F" },
    { id: "staff-33", name: "Işıl Keleş Sabancı", role: "Coğrafya Öğretmeni", birthDate: "1985-06-27", gender: "F" },
    { id: "staff-34", name: "Demet Güleç", role: "Sınıf Öğretmeni", birthDate: "1985-06-30", gender: "F" },
    { id: "staff-35", name: "Ayşegül Şölen", role: "Okul Personeli", birthDate: "1985-07-04", gender: "F" },
    { id: "staff-36", name: "Selis Tekatlı", role: "Sınıf Öğretmeni", birthDate: "1985-07-17", gender: "F" },
    { id: "staff-37", name: "Eylül Demir Al", role: "İngilizce Öğretmeni", birthDate: "1985-07-28", gender: "F" },
    { id: "staff-38", name: "Ezgi Gülhan", role: "Sınıf Öğretmeni", birthDate: "1985-07-29", gender: "F" },
    { id: "staff-39", name: "Aylin Türkkolu", role: "Okul Memuru", birthDate: "1985-08-09", gender: "F" },
    { id: "staff-40", name: "Ümit Bal", role: "Beden Eğitimi Öğretmeni", birthDate: "1985-08-11", gender: "M" },
    { id: "staff-41", name: "Ayşe Elmacı", role: "Sınıf Öğretmeni", birthDate: "1985-08-11", gender: "F" },
    { id: "staff-42", name: "Ekin Ölmez Özdeş", role: "Fizik Öğretmeni", birthDate: "1985-10-01", gender: "F" },
    { id: "staff-43", name: "İbrahim Güçlü", role: "Okul Personeli", birthDate: "1985-10-21", gender: "M" },
    { id: "staff-44", name: "Atay Akpınar", role: "Kimya Öğretmeni", birthDate: "1985-11-05", gender: "M" },
    { id: "staff-45", name: "Emel Sert", role: "Sınıf Öğretmeni", birthDate: "1985-11-21", gender: "F" },
    { id: "staff-46", name: "Feride Nur Aktan", role: "Rehber Öğretmen (PDR)", birthDate: "1985-12-14", gender: "F" },
    { id: "staff-47", name: "Ezo Kunt", role: "Resim Öğretmeni", birthDate: "1985-12-15", gender: "F" }
  ];
}
