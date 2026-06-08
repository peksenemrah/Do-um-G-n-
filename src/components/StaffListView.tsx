/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { StaffMember } from "../types";
import { formatBirthDate, generateId, parseBulkInput } from "../utils";
import { 
  Plus, 
  Trash2, 
  Edit3, 
  FileSpreadsheet, 
  UserPlus, 
  Search, 
  Check, 
  X, 
  AlertCircle, 
  Info,
  Phone,
  Mail,
  Calendar
} from "lucide-react";

interface StaffListViewProps {
  staff: StaffMember[];
  onAddMember: (member: StaffMember) => void;
  onUpdateMember: (member: StaffMember) => void;
  onDeleteMember: (id: string) => void;
  onBulkAdd: (members: StaffMember[]) => void;
}

export default function StaffListView({
  staff,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  onBulkAdd
}: StaffListViewProps) {
  // Navigation internal mode: 'list' | 'add' | 'edit' | 'bulk'
  const [mode, setMode] = useState<'list' | 'add' | 'edit' | 'bulk'>('list');
  const [search, setSearch] = useState("");
  
  // Single Member Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState<'F' | 'M' | 'O'>('F');
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Bulk input text state
  const [bulkText, setBulkText] = useState("");
  const [bulkPreview, setBulkPreview] = useState<Omit<StaffMember, "id">[]>([]);
  const [errorBulk, setErrorBulk] = useState("");

  // Handler for single form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Lütfen personelin adını ve soyadını girin.");
      return;
    }
    if (!birthDate) {
      setErrorMsg("Lütfen doğum tarihi seçin.");
      return;
    }

    const payload: StaffMember = {
      id: mode === 'edit' && editingId ? editingId : generateId(),
      name: name.trim(),
      role: role.trim() || 'Okul Personeli',
      birthDate,
      phone: phone.trim(),
      email: email.trim(),
      gender,
      notes: notes.trim()
    };

    if (mode === 'edit') {
      onUpdateMember(payload);
    } else {
      onAddMember(payload);
    }

    resetForm();
  };

  const resetForm = () => {
    setMode('list');
    setEditingId(null);
    setName("");
    setRole("");
    setBirthDate("");
    setPhone("");
    setEmail("");
    setGender('F');
    setNotes("");
    setErrorMsg("");
  };

  const startEdit = (member: StaffMember) => {
    setEditingId(member.id);
    setName(member.name);
    setRole(member.role);
    setBirthDate(member.birthDate);
    setPhone(member.phone || "");
    setEmail(member.email || "");
    setGender(member.gender || 'F');
    setNotes(member.notes || "");
    setMode('edit');
  };

  // Live parser for bulk paste
  const handleBulkTextChange = (text: string) => {
    setBulkText(text);
    if (!text.trim()) {
      setBulkPreview([]);
      setErrorBulk("");
      return;
    }
    try {
      const parsed = parseBulkInput(text);
      setBulkPreview(parsed);
      setErrorBulk("");
    } catch (err: any) {
      setErrorBulk("Metin ayrıştırılırken hata oluştu.");
    }
  };

  const handleBulkSubmit = () => {
    if (bulkPreview.length === 0) {
      setErrorBulk("Kaydedilecek geçerli veri bulunamadı.");
      return;
    }

    const fullyFormedMembers: StaffMember[] = bulkPreview.map(m => ({
      ...m,
      id: generateId()
    }));

    onBulkAdd(fullyFormedMembers);
    setBulkText("");
    setBulkPreview([]);
    setMode('list');
  };

  // Filter staff members based on search
  const filteredStaff = staff.filter(m => 
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.role.toLowerCase().includes(search.toLowerCase()) ||
    (m.notes && m.notes.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header section with Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-3xl border-2 border-[#CED6E0] shadow-sm">
        <div>
          <h2 className="text-xl font-black text-[#2D3436] tracking-tight">Personel Yönetim Paneli</h2>
          <p className="text-slate-500 text-xs">Personelleri tek tek veya toplu / yapıştır-ekle yöntemiyle hızlıca yönetin.</p>
        </div>

        {mode === 'list' && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => { resetForm(); setMode('add'); }}
              className="bg-[#55E6C1] hover:bg-[#58B19F] text-[#2D3436] font-bold text-xs px-4 py-2.5 rounded-xl border-b-4 border-[#3ca085] transition-all flex items-center gap-1.5 active:translate-y-[2px] active:border-b-2"
            >
              <UserPlus size={15} />
              Yeni Personel Ekle
            </button>
            <button
              onClick={() => { setBulkText(""); setBulkPreview([]); setMode('bulk'); }}
              className="bg-[#FFE66D] hover:bg-[#f3d748] text-[#2D3436] font-bold text-xs px-4 py-2.5 rounded-xl border-b-4 border-[#c7b048] transition-all flex items-center gap-1.5 active:translate-y-[2px] active:border-b-2"
            >
              <FileSpreadsheet size={15} />
              Toplu Giriş (Excel / Metin)
            </button>
          </div>
        )}
      </div>

      {/* Mode Renderers */}
      {mode === 'list' ? (
        <div className="space-y-4">
          {/* List Toolbar */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="İsim, branş veya özel not kelimesiyle arayın..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-sm pl-10 pr-4 py-3 bg-white border border-[#CED6E0] rounded-xl focus:ring-2 focus:ring-[#FF7675] focus:outline-none text-[#2D3436]"
            />
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-3xl border-2 border-[#CED6E0] shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-[#FFF9F0] border-b border-[#CED6E0] text-slate-500 font-bold text-[11px] uppercase tracking-wider">
                    <th className="p-4 pl-6">Ad Soyad</th>
                    <th className="p-4">Görev / Branş</th>
                    <th className="p-4">Doğum Tarihi</th>
                    <th className="p-4">İletişim</th>
                    <th className="p-4">Sistem Notu</th>
                    <th className="p-4 text-right pr-6">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredStaff.length > 0 ? (
                    filteredStaff.map((member) => (
                      <tr key={member.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4 pl-6 font-bold text-slate-800">
                          <div className="flex items-center gap-2">
                            <span className="text-base select-none">
                              {member.gender === 'F' ? '👩' : member.gender === 'M' ? '👨' : '👤'}
                            </span>
                            <span>{member.name}</span>
                          </div>
                        </td>
                        <td className="p-4 text-slate-600">
                          <span className="bg-slate-100 px-2.5 py-1 rounded-md text-[11px] font-medium inline-block max-w-[200px] truncate">
                            {member.role}
                          </span>
                        </td>
                        <td className="p-4 text-slate-800 font-semibold">
                          <div className="flex items-center gap-1">
                            <Calendar size={13} className="text-slate-400" />
                            <span>{formatBirthDate(member.birthDate, true)}</span>
                          </div>
                        </td>
                        <td className="p-4 text-slate-500">
                          <div className="space-y-0.5">
                            {member.phone && (
                              <div className="flex items-center gap-1">
                                <Phone size={11} className="text-emerald-500 shrink-0" />
                                <span className="font-mono">{member.phone}</span>
                              </div>
                            )}
                            {member.email && (
                              <div className="flex items-center gap-1">
                                <Mail size={11} className="text-blue-400 shrink-0" />
                                <span className="truncate max-w-[150px]">{member.email}</span>
                              </div>
                            )}
                            {!member.phone && !member.email && <span className="text-slate-400">-</span>}
                          </div>
                        </td>
                        <td className="p-4 text-slate-500 max-w-[200px] truncate italic">
                          {member.notes ? `"${member.notes}"` : "-"}
                        </td>
                        <td className="p-4 text-right pr-6 whitespace-nowrap">
                          <div className="inline-flex gap-1.5">
                            <button
                              onClick={() => startEdit(member)}
                              className="text-[#2D3436] bg-slate-100 hover:bg-amber-100 hover:text-amber-700 p-2 rounded-lg transition-colors"
                              title="Düzenle"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`${member.name} personeli silinecektir, onaylıyor musunuz?`)) {
                                  onDeleteMember(member.id);
                                }
                              }}
                              className="text-rose-500 bg-rose-50 hover:bg-rose-100 p-2 rounded-lg transition-colors"
                              title="Sil"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-slate-400">
                        {search ? "Arama kriterine uygun personel bulunamadı." : "Sistemde henüz kayıtlı okul personeli yok."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination / Count Footer */}
            <div className="bg-[#FFF9F0] px-6 py-3.5 border-t border-[#CED6E0] flex justify-between items-center text-[11px] font-bold text-slate-500">
              <span>Toplam Kayıt: {filteredStaff.length} / {staff.length}</span>
              <span>Okul Doğum Günü Takip Servisi</span>
            </div>
          </div>
        </div>
      ) : mode === 'bulk' ? (
        /* BULK EXCEL INPUT MODE */
        <div className="bg-white rounded-3xl border-2 border-[#CED6E0] p-6 shadow-xl space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <h3 className="text-base font-black text-[#2D3436] flex items-center gap-2">
              <FileSpreadsheet size={18} className="text-[#FF7675]" />
              Toplu Yapıştır - Excel Modu
            </h3>
            <button
              onClick={resetForm}
              className="text-slate-400 hover:text-slate-600 text-xs flex items-center gap-1"
            >
              <X size={16} /> Geri Dön
            </button>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 border border-[#CED6E0] text-xs text-slate-600 space-y-2">
            <p className="font-bold text-[#2D3436] flex items-center gap-1">
              <Info size={14} className="text-[#FF7675]" />
              Sutun Yapısı ve Önemli İpuçları:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Dosyadaki (Excel, Word vb.) veya elle yazdığınız listeyi aşağıdaki metin alanına kopyalayabilirsiniz.</li>
              <li>Her satır bir personeli temsil etmelidir.</li>
              <li>Bilgileri ayırmak için virgül (<code className="font-bold">,</code>), noktalı virgül (<code className="font-bold">;</code>) veya tab boşluğu kullanabilirsiniz.</li>
              <li>Format: <code className="font-semibold bg-white border px-1 rounded">İsim Soyisim ; Branş / Görev ; Doğum Günü (Örn: 24.10.1989 veya 24-10) ; Telefon No (İsteğe Bağlı)</code></li>
              <li>Sadece doğum gününü belirtmeniz yeterlidir (Örn: <code className="font-semibold text-rose-600 bg-white border px-1 rounded">Merve Kaya; Sınıf Öğretmeni; 12.06</code>)</li>
            </ul>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Side */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#2D3436] block">
                Metin Kopyalama Alanı
              </label>
              <textarea
                rows={12}
                placeholder={`Selin Şahin; Matematik Öğretmeni; 08-06; 05553332211
Mehmet Kaya; Sınıf Öğretmeni; 24.10.1985
Ali Çelik; Okul Müdürü; 15.11`}
                value={bulkText}
                onChange={(e) => handleBulkTextChange(e.target.value)}
                className="w-full text-xs font-mono p-4 border border-[#CED6E0] rounded-2xl focus:ring-2 focus:ring-[#FF7675] focus:outline-none"
              />
              {errorBulk && (
                <p className="text-rose-500 text-xs flex items-center gap-1 font-semibold">
                  <AlertCircle size={14} /> {errorBulk}
                </p>
              )}
            </div>

            {/* Live Preview Side */}
            <div className="space-y-2 flex flex-col h-full min-h-0">
              <label className="text-xs font-bold text-slate-500 block">
                Canlı Önizleme ({bulkPreview.length} Kayıt Tespit Edildi)
              </label>
              <div className="flex-1 min-h-[250px] max-h-[300px] overflow-y-auto bg-[#FFF9F0] border-2 border-dashed border-[#CED6E0] rounded-2xl p-4">
                {bulkPreview.length > 0 ? (
                  <div className="space-y-2.5 text-xs">
                    {bulkPreview.map((m, idx) => (
                      <div key={idx} className="bg-white p-2.5 rounded-xl shadow-xs border border-slate-100 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-[#2D3436]">{m.name}</p>
                          <p className="text-[10px] text-slate-500">{m.role}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-[#FF7675]">{formatBirthDate(m.birthDate)}</p>
                          {m.phone && <p className="text-[9px] font-mono text-slate-400">{m.phone}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-center p-8 text-neutral-400">
                    Sol tarafa geçerli veri yapıştırdığınızda burada anında önizlenecektir.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              onClick={resetForm}
              className="bg-slate-100 hover:bg-slate-200 text-[#2D3436] text-xs font-bold px-5 py-2.5 rounded-xl transition-colors"
            >
              Vazgeç
            </button>
            <button
              onClick={handleBulkSubmit}
              disabled={bulkPreview.length === 0}
              className="bg-[#55E6C1] hover:bg-[#58B19F] text-[#2D3436] text-xs font-bold px-6 py-2.5 rounded-xl border-b-4 border-[#3ca085] disabled:opacity-50 transition-all flex items-center gap-1.5"
            >
              Sisteme Aktar (+{bulkPreview.length} Personel)
            </button>
          </div>
        </div>
      ) : (
        /* SINGLE MEMBER ADD / EDIT MODE */
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border-2 border-[#CED6E0] p-6 shadow-xl space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <h3 className="text-base font-black text-[#2D3436] flex items-center gap-2">
              <UserPlus size={18} className="text-[#FF7675]" />
              {mode === 'edit' ? `${name} Personelini Düzenle` : 'Yeni Personel Bilgileri'}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-slate-400 hover:text-slate-600 text-xs flex items-center gap-1"
            >
              <X size={16} /> Geri Dön
            </button>
          </div>

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Ad Soyad */}
            <div className="space-y-1">
              <label className="font-bold text-[#2D3436]">Adı Soyadı *</label>
              <input
                type="text"
                required
                placeholder="Örn: Ayşe Yılmaz"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 border border-[#CED6E0] rounded-xl focus:ring-1 focus:ring-[#FF7675] focus:outline-none"
              />
            </div>

            {/* Görev / Branş */}
            <div className="space-y-1">
              <label className="font-bold text-[#2D3436]">Görevi / Branşı</label>
              <input
                type="text"
                placeholder="Örn: Sınıf Öğretmeni, Okul Memuru"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full p-2.5 border border-[#CED6E0] rounded-xl focus:ring-1 focus:ring-[#FF7675] focus:outline-none"
              />
            </div>

            {/* Doğum Tarihi */}
            <div className="space-y-1">
              <label className="font-bold text-[#2D3436]">Doğum Tarihi *</label>
              <input
                type="date"
                required
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full p-2.5 border border-[#CED6E0] rounded-xl focus:ring-1 focus:ring-[#FF7675] focus:outline-none"
              />
            </div>

            {/* Cinsiyet */}
            <div className="space-y-1">
              <label className="font-bold text-[#2D3436]">Cinsiyet / Hitap Şekli</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setGender('F')}
                  className={`py-2 px-3 border rounded-xl font-medium transition-all ${gender === 'F' ? 'bg-[#FF7675]/15 border-[#FF7675] text-[#FF7675]' : 'border-slate-200'}`}
                >
                  👩 Kadın
                </button>
                <button
                  type="button"
                  onClick={() => setGender('M')}
                  className={`py-2 px-3 border rounded-xl font-medium transition-all ${gender === 'M' ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'border-slate-200'}`}
                >
                  👨 Erkek
                </button>
                <button
                  type="button"
                  onClick={() => setGender('O')}
                  className={`py-2 px-3 border rounded-xl font-medium transition-all ${gender === 'O' ? 'bg-slate-100 border-slate-400 text-slate-700' : 'border-slate-200'}`}
                >
                  👤 Diğer
                </button>
              </div>
            </div>

            {/* Telefon */}
            <div className="space-y-1">
              <label className="font-bold text-[#2D3436]">WhatsApp / Telefon No</label>
              <input
                type="tel"
                placeholder="05xxxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 border border-[#CED6E0] rounded-xl focus:ring-1 focus:ring-[#FF7675] focus:outline-none"
              />
              <span className="text-[10px] text-slate-400">Doğrudan WhatsApp'ta paylaşmak veya göndermek için gereklidir.</span>
            </div>

            {/* E-posta */}
            <div className="space-y-1">
              <label className="font-bold text-[#2D3436]">E-posta Adresi</label>
              <input
                type="email"
                placeholder="eposta@okul.k12.tr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 border border-[#CED6E0] rounded-xl focus:ring-1 focus:ring-[#FF7675] focus:outline-none"
              />
            </div>

            {/* Notlar */}
            <div className="col-span-1 md:col-span-2 space-y-1">
              <label className="font-bold text-[#2D3436]">Özel Notlar (Yapay Zeka bu alandaki yazıları kullanarak kişiselleştirilmiş dilekler üretir)</label>
              <textarea
                rows={3}
                placeholder="Örn: Bu sene tayin oldu, enerjisi harika. Satranç oynamayı çok sever. Kedileri besleyen merhametli hocamız..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-2.5 border border-[#CED6E0] rounded-xl focus:ring-1 focus:ring-[#FF7675] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={resetForm}
              className="bg-slate-100 hover:bg-slate-200 text-[#2D3436] text-xs font-bold px-5 py-2.5 rounded-xl transition-colors"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="bg-[#55E6C1] hover:bg-[#58B19F] text-[#2D3436] text-xs font-bold px-6 py-2.5 rounded-xl border-b-4 border-[#3ca085] transition-all flex items-center gap-1"
            >
              <Check size={14} />
              {mode === 'edit' ? 'Değişiklikleri Kaydet' : 'Personeli Kaydet'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
