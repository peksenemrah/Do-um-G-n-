/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { AppState, StaffMember, InstitutionConfig } from "./types";
import { getDemoStaffList } from "./utils";
import { 
  Users, 
  Home, 
  School, 
  Cake, 
  Clock, 
  Menu, 
  X,
  Sparkles
} from "lucide-react";
import DashboardView from "./components/DashboardView";
import StaffListView from "./components/StaffListView";
import InstitutionView from "./components/InstitutionView";
import CardGenerator from "./components/CardGenerator";

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    // Try to load state from localStorage first
    const saved = localStorage.getItem("school_celebration_state");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // If the staff list is using the old mock data (7 or fewer items), update to the new complete actual list
        if (parsed && parsed.staff && parsed.staff.length <= 10) {
          parsed.staff = getDemoStaffList();
        }
        return parsed;
      } catch (e) {
        console.error("Local storage state is invalid, returning default config.", e);
      }
    }

    // Default configuration with beautiful preloaded school and staff details
    const defaultInstitution: InstitutionConfig = {
      name: "Cumhuriyet İlkokulu",
      signature: "Hasan Yılmaz - Okul Müdürü",
      defaultMessageTemplate: "Okulumuzun başarısında sunduğunuz özverili çalışmalar ve cana yakın enerjiniz için teşekkür ederiz. Doğum gününüz kutlu olsun! 🎉",
      accentColor: "rose",
      themeMode: "light"
    };

    return {
      staff: getDemoStaffList(),
      institution: defaultInstitution,
      selectedThemeId: "elegant_classic"
    };
  });

  // State to track current navigation page
  // Pages: 'dashboard' | 'staff' | 'institution' | 'generator'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'staff' | 'institution' | 'generator'>('dashboard');
  const [selectedStaffForGenerator, setSelectedStaffForGenerator] = useState<StaffMember | null>(null);
  
  // Mobile drawer sidebar state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Sync state to local storage on edits
  useEffect(() => {
    localStorage.setItem("school_celebration_state", JSON.stringify(state));
  }, [state]);

  // Real-time calendar time display
  const [timeStr, setTimeStr] = useState("");
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        weekday: 'long' 
      };
      setTimeStr(now.toLocaleDateString('tr-TR', options));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // CRUD handlers
  const handleAddMember = (m: StaffMember) => {
    setState(prev => ({
      ...prev,
      staff: [m, ...prev.staff]
    }));
  };

  const handleUpdateMember = (m: StaffMember) => {
    setState(prev => ({
      ...prev,
      staff: prev.staff.map(item => item.id === m.id ? m : item)
    }));
  };

  const handleDeleteMember = (id: string) => {
    setState(prev => ({
      ...prev,
      staff: prev.staff.filter(m => m.id !== id)
    }));
  };

  const handleBulkAddMembers = (newMembers: StaffMember[]) => {
    setState(prev => ({
      ...prev,
      staff: [...newMembers, ...prev.staff]
    }));
  };

  const handleSaveInstitution = (config: InstitutionConfig) => {
    setState(prev => ({
      ...prev,
      institution: config
    }));
  };

  // Helper to calculate this month's celebrating count
  const getThisMonthCount = () => {
    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    return state.staff.filter(m => {
      if (!m.birthDate) return false;
      const [_, bMonth] = m.birthDate.split("-").map(Number);
      return bMonth === currentMonth;
    }).length;
  };

  // Triggering visual greeting visual generator focus
  const triggerCardGenerator = (member: StaffMember) => {
    setSelectedStaffForGenerator(member);
    setActiveTab('generator');
    setIsMobileSidebarOpen(false);
  };

  return (
    <div className="w-full min-h-screen bg-[#FFF9F0] text-[#2D3436] flex flex-col md:flex-row font-sans">
      
      {/* Mobile Top Header containing sidebar navigation trigger */}
      <div className="md:hidden flex items-center justify-between bg-[#FF7675] p-4 text-white shadow-md border-b-2 border-[#2D3436]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-xs">
            <span className="text-lg">🎂</span>
          </div>
          <h1 className="font-extrabold text-sm tracking-tight">Kutlama Paneli</h1>
        </div>
        <button 
          onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          className="bg-white/20 p-2 rounded-lg text-white"
        >
          {isMobileSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-[#FF7675] p-6 flex flex-col justify-between shadow-2xl border-r-4 border-[#2D3436] transition-transform duration-300 md:relative md:translate-x-0
        ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white border-2 border-[#2D3436] rounded-xl flex items-center justify-center shadow-md rotate-3 shrink-0">
              <span className="text-2xl">🎂</span>
            </div>
            <div>
              <h1 className="text-white font-black text-lg tracking-tight leading-none">Doğum Günü</h1>
              <p className="text-rose-100 text-[10px] uppercase font-bold tracking-widest mt-0.5">Takip Sistemi 🏫</p>
            </div>
          </div>

          <nav className="space-y-2.5">
            <button
              onClick={() => { setActiveTab('dashboard'); setIsMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border-2 transition-all text-left ${
                activeTab === 'dashboard'
                  ? 'bg-[#D63031] text-white border-[#2D3436] font-bold shadow-inner'
                  : 'text-white/85 border-transparent hover:bg-white/10 font-medium'
              }`}
            >
              <Home size={18} />
              <span>Ana Sayfa</span>
            </button>

            <button
              onClick={() => { setActiveTab('staff'); setIsMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border-2 transition-all text-left ${
                activeTab === 'staff'
                  ? 'bg-[#D63031] text-white border-[#2D3436] font-bold shadow-inner'
                  : 'text-white/85 border-transparent hover:bg-white/10 font-medium'
              }`}
            >
              <Users size={18} />
              <span>Personel Listesi</span>
            </button>

            <button
              onClick={() => { setActiveTab('institution'); setIsMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border-2 transition-all text-left ${
                activeTab === 'institution'
                  ? 'bg-[#D63031] text-white border-[#2D3436] font-bold shadow-inner'
                  : 'text-white/85 border-transparent hover:bg-white/10 font-medium'
              }`}
            >
              <School size={18} />
              <span>Kurum Bilgileri</span>
            </button>
          </nav>
        </div>

        {/* Info box at bottom left */}
        <div className="space-y-4">
          <div className="bg-white/10 p-4 rounded-2xl border border-white/20 backdrop-blur-md">
            <span className="text-rose-200 text-[9px] font-black uppercase tracking-widest">Aktif Kurum</span>
            <p className="text-white font-bold text-sm truncate">{state.institution.name}</p>
            <p className="text-white/75 text-[10px] truncate mt-0.5">{state.institution.signature}</p>
          </div>
          
          <div className="text-rose-200 text-[9px] font-semibold text-center italic">
            © 2026 Okul Kutlama Paneli
          </div>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {isMobileSidebarOpen && (
        <div 
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
        />
      )}

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col p-4 md:p-8 gap-6 overflow-x-hidden">
        
        {/* Header containing current local Turkey date string */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2">
          <div>
            <h2 className="text-2xl md:text-3xl font-black text-[#2D3436] tracking-tight">
              {activeTab === 'dashboard' && "Günün Doğum Günü Raporu 🎈"}
              {activeTab === 'staff' && "Okul Çalışan Havuzu 👥"}
              {activeTab === 'institution' && "Okul Yönetim Profili 🏫"}
              {activeTab === 'generator' && "Tebrik Tasarım Stüdyosu 🎨"}
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mt-1">
              <Clock size={13} className="text-[#FF7675]" />
              <span>Bugün: {timeStr || "Yükleniyor..."}</span>
            </div>
          </div>

          {activeTab === 'dashboard' && (
            <button
              onClick={() => setActiveTab('staff')}
              className="bg-[#55E6C1] hover:bg-[#58B19F] text-[#2D3436] font-bold text-xs px-4 py-2.5 rounded-xl border-2 border-[#2D3436] border-b-4 transition-all hover:translate-y-[-1px] flex items-center gap-1.5 shrink-0"
            >
              <span>+</span> Personel Yönet
            </button>
          )}
        </header>

        {/* View render hub */}
        <div className="flex-1">
          {activeTab === 'dashboard' && (
            <DashboardView
              staff={state.staff}
              institution={state.institution}
              onSelectStaffForCard={triggerCardGenerator}
              onNavigateToStaffList={() => setActiveTab('staff')}
            />
          )}

          {activeTab === 'staff' && (
            <StaffListView
              staff={state.staff}
              onAddMember={handleAddMember}
              onUpdateMember={handleUpdateMember}
              onDeleteMember={handleDeleteMember}
              onBulkAdd={handleBulkAddMembers}
            />
          )}

          {activeTab === 'institution' && (
            <InstitutionView
              config={state.institution}
              onSaveConfig={handleSaveInstitution}
            />
          )}

          {activeTab === 'generator' && selectedStaffForGenerator && (
            <CardGenerator
              member={selectedStaffForGenerator}
              institution={state.institution}
              onBack={() => setActiveTab('dashboard')}
            />
          )}
        </div>

        {/* Bento Stats Footer (Visible on Dashboard page for premium metrics representation) */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
            <div className="bg-white rounded-2xl p-4 shadow-sm border-2 border-[#CED6E0] flex items-center gap-4">
              <span className="text-3xl bg-[#FF7675]/10 p-2.5 rounded-xl text-[#FF7675]">👥</span>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Toplam Personel</p>
                <p className="font-black text-xl text-[#2D3436] mt-0.5">{state.staff.length} Kişi</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm border-2 border-[#CED6E0] flex items-center gap-4">
              <span className="text-3xl bg-[#55E6C1]/10 p-2.5 rounded-xl text-[#2D3436]">📅</span>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bu Ayki Kutlamalar</p>
                <p className="font-black text-xl text-[#2D3436] mt-0.5">{getThisMonthCount()} Kişi</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm border-2 border-[#CED6E0] flex items-center gap-4">
              <span className="text-3xl bg-[#FFE66D]/10 p-2.5 rounded-xl text-[#2D3436]">✨</span>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">En Çok Kutlanan Ay</p>
                <p className="font-black text-xl text-[#2D3436] mt-0.5">Haziran 🍦</p>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
