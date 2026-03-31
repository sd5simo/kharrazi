"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useStore } from "@/store";
import { ArrowLeft, Edit3, Save, X, ShieldBan, ShieldCheck, Phone, Mail, MapPin, CreditCard, Calendar, Car, AlertTriangle, CheckCircle, Clock, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

const fmt = (n: number) => n.toLocaleString("fr-MA");

function Chevron() {
  return <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>;
}

// 1. DÉPLACÉ À L'EXTÉRIEUR : Composant Field séparé
const Field = ({ label, value, onChange, disabled, type = "text" }: { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; disabled: boolean; type?: string }) => (
  <div>
    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1 block">
      {label}
    </label>
    <input
      type={type}
      value={value || ""}
      onChange={onChange}
      disabled={disabled}
      className={cn(
        "w-full px-3 py-2 bg-[#0d1117] border rounded-lg text-sm text-slate-200 transition-all",
        !disabled ? "border-brand-green-500/50 focus:outline-none" : "border-[#30363d] opacity-70 cursor-not-allowed"
      )}
    />
  </div>
);

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const store = useStore();
  
  const dbClient = store.clients.find((c) => c.id === id);

  const [client, setClient] = useState(dbClient);
  const [editing, setEditing] = useState(false);
  const [showBlacklistModal, setShowBlacklistModal] = useState(false);
  const [blacklistReason, setBlacklistReason] = useState("");
  const [activeTab, setActiveTab] = useState<"info" | "rentals" | "damages" | "infractions">("info");

  useEffect(() => {
    if (dbClient) setClient(dbClient);
  }, [dbClient]);

  if (!dbClient || !client) return (
    <div className="text-center py-20 text-slate-500">
      <p className="text-lg">Client introuvable</p>
      <button onClick={() => router.push("/clients/liste")} className="mt-3 text-brand-green-400 hover:underline text-sm">← Retour</button>
    </div>
  );

  const rentals = store.rentals.filter((r) => r.clientId === id);
  const infractions = store.infractions.filter((i) => i.clientId === id);
  const totalSpent = rentals.reduce((sum, r) => sum + r.paidAmount, 0);
  const rentalIds = rentals.map((r) => r.id);
  const damages = store.vehicles.flatMap((v) =>
    (v.damages || [])
      .filter((d) => d.rentalId && rentalIds.includes(d.rentalId))
      .map((d) => ({ ...d, vehicleId: v.id, vehiclePlate: v.plate, detectedAt: d.reportedAt, repairCost: d.cost }))
  );
  const activeRental = rentals.find((r) => r.status === "ACTIVE");

  const saveEdit = () => {
    store.updateClient(id, client as any);
    setEditing(false);
  };

  const toggleBlacklist = () => {
    store.toggleBlacklist(id, blacklistReason || undefined);
    setShowBlacklistModal(false);
    setBlacklistReason("");
  };

  const updateClient = (field: string) => (e: any) => setClient({ ...client, [field]: e.target.value } as any);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-start gap-3">
        <button onClick={() => router.back()} className="w-8 h-8 flex items-center justify-center rounded-md text-slate-500 hover:text-slate-300 hover:bg-[#161b22] mt-1">
          <ArrowLeft size={16} />
        </button>
        <div className="flex items-center gap-4 flex-1">
          <div className={cn("w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold text-white flex-shrink-0",
            dbClient.isBlacklist ? "bg-red-700/60 border-2 border-red-500/40" : "bg-gradient-to-br from-brand-green-600 to-brand-green-900 border-2 border-brand-green-500/30")}>
            {dbClient.firstName[0]}{dbClient.lastName[0]}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-white">{dbClient.firstName} {dbClient.lastName}</h1>
              {dbClient.isBlacklist && <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-500/15 text-red-400 border border-red-500/20 flex items-center gap-1"><ShieldBan size={11} />Blacklisté</span>}
              {activeRental && <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/20 flex items-center gap-1"><Car size={11} />En location</span>}
            </div>
            <p className="text-slate-500 text-sm mt-0.5">{dbClient.cin} · Client depuis {new Date(dbClient.createdAt).getFullYear()}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {editing ? (
            <>
              <button onClick={saveEdit} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brand-green-600 text-white text-xs font-bold"><Save size={13} /> Enregistrer</button>
              <button onClick={() => { setEditing(false); setClient(dbClient); }} className="px-3 py-2 rounded-lg bg-[#161b22] text-slate-400 text-xs font-bold border border-[#30363d]"><X size={13} /></button>
            </>
          ) : (
            <>
              <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#161b22] border border-[#21262d] text-slate-400 text-xs font-bold hover:text-white transition-colors"><Edit3 size={13} /> Modifier</button>
              <button onClick={() => setShowBlacklistModal(true)} className={cn("flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border",
                dbClient.isBlacklist ? "bg-brand-green-500/10 text-brand-green-400 border-brand-green-500/20" : "bg-red-500/10 text-red-400 border-red-500/20")}>
                {dbClient.isBlacklist ? "Retirer Blacklist" : "Blacklister"}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-4"><p className="text-xs text-slate-500">Total dépensé</p><p className="text-xl font-bold mt-1 text-brand-green-400">{fmt(totalSpent)} MAD</p></div>
        <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-4"><p className="text-xs text-slate-500">Locations</p><p className="text-xl font-bold mt-1 text-white">{rentals.length}</p></div>
        <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-4"><p className="text-xs text-slate-500">Dommages</p><p className={cn("text-xl font-bold mt-1", damages.length > 0 ? "text-brand-orange-400" : "text-white")}>{damages.length}</p></div>
        <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-4"><p className="text-xs text-slate-500">Infractions</p><p className={cn("text-xl font-bold mt-1", infractions.length > 0 ? "text-red-400" : "text-white")}>{infractions.length}</p></div>
      </div>

      <div className="flex gap-1 bg-[#161b22] border border-[#21262d] rounded-xl p-1">
        {([["info", "Info"], ["rentals", "Contrats"], ["damages", "Sinistres"], ["infractions", "Infractions"]] as const).map(([t, l]) => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={cn("flex-1 py-2 rounded-lg text-xs font-bold transition-all", activeTab === t ? "bg-brand-green-600 text-white" : "text-slate-500 hover:text-slate-300")}>
            {l}
          </button>
        ))}
      </div>

      {activeTab === "info" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-5 space-y-4">
            <p className="text-sm font-bold text-slate-200 border-b border-[#21262d] pb-3 text-center">Identité & Contact</p>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Prénom" value={(client as any).firstName} onChange={updateClient("firstName")} disabled={!editing} />
              <Field label="Nom" value={(client as any).lastName} onChange={updateClient("lastName")} disabled={!editing} />
              <Field label="CIN" value={(client as any).cin} onChange={updateClient("cin")} disabled={!editing} />
              <Field label="Téléphone" value={(client as any).phone} onChange={updateClient("phone")} disabled={!editing} />
            </div>
            <Field label="Email" value={(client as any).email} onChange={updateClient("email")} disabled={!editing} />
            <Field label="Ville" value={(client as any).city} onChange={updateClient("city")} disabled={!editing} />
            <Field label="Adresse" value={(client as any).address} onChange={updateClient("address")} disabled={!editing} />
          </div>
          <div className="space-y-4">
            <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-5 space-y-4">
              <p className="text-sm font-bold text-slate-200 border-b border-[#21262d] pb-3 text-center">Permis de conduire</p>
              <Field label="Numéro de permis" value={(client as any).licenseNum} onChange={updateClient("licenseNum")} disabled={!editing} />
              <Field label="Date d'expiration" value={(client as any).licenseExp} onChange={updateClient("licenseExp")} disabled={!editing} type="date" />
            </div>
            {dbClient.isBlacklist && (
              <div className="rounded-xl border border-red-500/25 bg-red-500/5 p-4 text-center">
                <p className="text-sm font-bold text-red-400 mb-1 flex justify-center gap-2"><ShieldBan size={14} /> Raison Blacklist</p>
                <p className="text-sm text-slate-400 italic">"{dbClient.blacklistReason || "Aucun motif précisé"}"</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "rentals" && (
        <div className="space-y-2">
          {rentals.length === 0 && <div className="text-center py-12 text-slate-600 text-sm italic">Aucun contrat enregistré</div>}
          {rentals.map(r => (
            <div key={r.id} className="p-4 rounded-xl border border-[#21262d] bg-[#161b22] flex justify-between items-center group cursor-pointer hover:border-brand-green-500/30 transition-all" onClick={() => router.push(`/locations/${r.id}`)}>
              <div>
                <p className="text-sm font-bold text-slate-200 font-mono">{r.contractNum}</p>
                <p className="text-xs text-slate-500 mt-0.5">{r.startDate} au {r.endDate}</p>
              </div>
              <div className="text-right flex items-center gap-3">
                <div>
                  <p className="text-sm font-bold text-white">{fmt(r.totalAmount)} MAD</p>
                  <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded", r.status === "ACTIVE" ? "bg-blue-500/10 text-blue-400" : "bg-brand-green-500/10 text-brand-green-400")}>{r.status}</span>
                </div>
                <Chevron />
              </div>
            </div>
          ))}
        </div>
      )}

      {showBlacklistModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowBlacklistModal(false)} />
          <div className="relative bg-[#161b22] border border-[#30363d] rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-scale-in">
            <h3 className="text-lg font-bold text-white mb-2 text-center">{dbClient.isBlacklist ? "Réactiver le client ?" : "Blacklister le client ?"}</h3>
            {!dbClient.isBlacklist && (
              <textarea value={blacklistReason} onChange={(e) => setBlacklistReason(e.target.value)} placeholder="Motif (ex: Impayés, Accident grave...)" rows={3}
                className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-xl text-sm text-slate-200 focus:outline-none focus:border-red-500/50 resize-none mb-4" />
            )}
            <div className="flex gap-3 mt-2">
              <button onClick={() => setShowBlacklistModal(false)} className="flex-1 py-2.5 rounded-xl bg-[#1c2130] text-slate-400 font-bold text-sm">Annuler</button>
              <button onClick={toggleBlacklist} className={cn("flex-1 py-2.5 rounded-xl text-white font-bold text-sm", dbClient.isBlacklist ? "bg-brand-green-600" : "bg-red-600")}>Confirmer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}