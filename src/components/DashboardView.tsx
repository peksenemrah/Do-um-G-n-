/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { StaffMember, InstitutionConfig } from "../types";
import { 
  formatBirthDate, 
  getDaysUntilBirthday, 
  isTodayBirthday, 
  getRoleColorAndIcon 
} from "../utils";
import { 
  Cake, 
  Calendar, 
  MessageCircle, 
  Sparkles, 
  ChevronRight, 
  Bell, 
  Search, 
  ExternalLink 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DashboardViewProps {
  staff: StaffMember[];
  institution: InstitutionConfig;
  onSelectStaffForCard: (member: StaffMember) => void;
  onNavigateToStaffList: () => void;
}

export default function DashboardView({
  staff,
  institution,
  onSelectStaffForCard,
  onNavigateToStaffList
}: DashboardViewProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // Get today's birthdays
  const todaysBirthdays = staff.filter(m => isTodayBirthday(m.birthDate));

  // Get upcoming birthdays sort by closest days
  const upcomingBirthdays = staff
    .filter(m => !isTodayBirthday(m.birthDate))
    .map(m => ({ ...m, daysLeft: getDaysUntilBirthday(m.birthDate) }))
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const filteredUpcoming = upcomingBirthdays.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Welcome & Banner */}
      <div className="bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-6 translate-y-6">
          <Cake size={200} />
        </div>
        <div className="relative z-10 space-y-2">
          <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-md">
            {institution.name || "Akıllı Okul Yönetimi"}
          </span>
          <h2 className="text-2xl font-bold tracking-tight">Doğum Günü Radyosu 🗓️</h2>
          <p className="text-indigo-100 text-sm max-w-sm">
            Okul personelinize hak ettiği değeri hissettirin. Doğum günü gelenleri listeleyin, WhatsApp tebrik kartlarını kolayca oluşturup paylaşın.
          </p>
        </div>
      </div>

      {/* Today's Birthdays Celebration Panel */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
            </span>
            Bugün Doğanlar ({todaysBirthdays.length})
          </h3>
          {todaysBirthdays.length > 0 && (
            <span className="text-xs text-rose-500 font-semibold bg-rose-50 px-2 py-0.5 rounded-full animate-soft-pulse">
              Kutlama Zamanı! 🎉
            </span>
          )}
        </div>

        <AnimatePresence mode="popLayout">
          {todaysBirthdays.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {todaysBirthdays.map((member) => {
                const badge = getRoleColorAndIcon(member.role);
                return (
                  <motion.div
                    key={member.id}
                    layoutId={member.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white border border-rose-100 p-5 rounded-2xl shadow-md hover:shadow-lg transition-all flex flex-col justify-between"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-2xl shadow-inner shrink-0">
                        🎈
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h4 className="font-bold text-slate-800 truncate">{member.name}</h4>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                          <span className={`${badge.bg} ${badge.text} px-2 py-0.5 rounded-md font-medium text-[11px]`}>
                            {badge.icon} {member.role}
                          </span>
                        </div>
                        {member.notes && (
                          <p className="text-xs text-slate-400 italic mt-1 line-clamp-1">
                            "{member.notes}"
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-rose-50 flex gap-2">
                      <button
                        onClick={() => onSelectStaffForCard(member)}
                        className="flex-1 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl py-2 px-3 text-xs font-semibold shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Sparkles size={14} />
                        Kutlama Görseli Hazırla
                      </button>

                      {member.phone && (
                        <a
                          href={`https://wa.me/${member.phone}?text=${encodeURIComponent(
                            `Sevgili ${member.name}, doğum gününüz kutlu olsun! Nice mutlu yıllara.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 p-2.5 rounded-xl transition-colors flex items-center justify-center shrink-0"
                          title="WhatsApp üzerinden yaz"
                        >
                          <MessageCircle size={16} />
                        </a>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-slate-50 border border-slate-100 rounded-2xl p-8 text-center text-slate-500 space-y-1.5"
            >
              <div className="mx-auto w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                <Bell size={18} />
              </div>
              <h4 className="font-semibold text-slate-700 text-sm">Bugün doğum günü olan personel bulunmuyor.</h4>
              <p className="text-xs text-slate-400">Gelecek doğum günlerini aşağıdaki listeden görebilirsiniz.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Upcoming Birthdays Tracker Timeline */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Calendar size={18} className="text-indigo-500" />
            Yaklaşan Doğum Günleri
          </h3>
          <button 
            onClick={onNavigateToStaffList}
            className="text-xs text-indigo-600 font-semibold hover:underline flex items-center gap-0.5"
          >
            Tümünü Gör ({staff.length})
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Mini Search Filter */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
            <Search size={14} />
          </span>
          <input
            type="text"
            placeholder="İsim veya branş ile ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-700 placeholder-slate-400"
          />
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl divide-y divide-slate-100 overflow-hidden shadow-sm">
          {filteredUpcoming.length > 0 ? (
            filteredUpcoming.slice(0, 7).map((member) => {
              const badge = getRoleColorAndIcon(member.role);
              return (
                <div 
                  key={member.id} 
                  className="flex items-center justify-between p-3.5 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-lg shrink-0">
                      {badge.icon}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-800 truncate">{member.name}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-slate-400">{member.role}</span>
                        <span className="h-1 w-1 bg-slate-300 rounded-full"></span>
                        <span className="text-[10px] font-medium text-slate-500">{formatBirthDate(member.birthDate)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="text-xs font-bold text-indigo-600 block">
                        {member.daysLeft} gün kaldı
                      </span>
                    </div>
                    <button
                      onClick={() => onSelectStaffForCard(member)}
                      className="bg-indigo-50 hover:bg-indigo-100 hover:text-indigo-700 text-indigo-600 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg active:scale-95 transition-all"
                    >
                      Hazırla
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-slate-400 text-xs">
              Eşleşen yaklaşan doğum günü bulunamadı.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
