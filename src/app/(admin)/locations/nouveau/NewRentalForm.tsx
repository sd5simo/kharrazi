"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, CheckCircle, FileText, Printer, X } from "lucide-react";
import { createRental } from "@/app/actions";
import { cn } from "@/lib/utils";

export default function NewRentalForm({ clients, vehicles, rentals }: { clients: any[], vehicles: any[], rentals: any[] }) {
  const router = useRouter();
  const [showPreview, setShowPreview] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [extras, setExtras] = useState<{ label: string; amount: string }[]>([]);
  const [newExtra, setNewExtra] = useState({ label: "", amount: "" });
  const [form, setForm] = useState({
    clientId: "", vehicleId: "", startDate: "", endDate: "",
    deposit: "2000", fuelLevelStart: "Plein", mileageStart: "",
    notes: "", paidAmount: "",
  });

  const availableVehicles = vehicles.filter((v) => v.status === "AVAILABLE");
  const selectedVehicle = vehicles.find((v) => v.id === form.vehicleId);
  const selectedClient = clients.find((c) => c.id === form.clientId);
  const days = form.startDate && form.endDate ? Math.max(0, Math.ceil((new Date(form.endDate).getTime() - new Date(form.startDate).getTime()) / 86400000)) : 0;
  const baseAmount = selectedVehicle ? selectedVehicle.dailyRate * days : 0;
  const extrasTotal = extras.reduce((s, e) => s + (parseFloat(e.amount) || 0), 0);
  const totalAmount = baseAmount + extrasTotal;
  const isValid = form.clientId && form.vehicleId && form.startDate && form.endDate && days > 0 && !isSubmitting;

  const handleSubmit = async () => {
    if (!isValid || selectedClient?.isBlacklist) return;
    setIsSubmitting(true);
    
    try {
      await createRental({
        clientId: form.clientId, vehicleId: form.vehicleId,
        startDate: new Date(form.startDate), endDate: new Date(form.endDate),
        dailyRate: selectedVehicle!.dailyRate, totalDays: days, totalAmount,
        paidAmount: parseFloat(form.paidAmount) || totalAmount,
        deposit: parseFloat(form.deposit) || 0, depositReturned: false,
        fuelLevelStart: form.fuelLevelStart,
        mileageStart: parseInt(form.mileageStart) || selectedVehicle!.mileage,
        status: "ACTIVE", extras: extras.map(e => ({ label: e.label, amount: parseFloat(e.amount) })),
        notes: form.notes || null,
      });
      setSaved(true);
      setTimeout(() => router.push("/locations/liste"), 1500);
    } catch (error) {
      console.error(error);
      setIsSubmitting(false);
    }
  };

  const nextContractNum = `CTR-${new Date().getFullYear()}-${String(rentals.length + 1).padStart(3, "0")}`;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="w-8 h-8 flex items-center justify-center rounded-md text-slate-500 hover:text-slate-300 hover:bg-[#161b22] transition-colors"><ArrowLeft size={16} /></button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white">Nouvelle Location</h1>
          <p className="text-slate-500 text-sm mt-0.5">Contrat N° <span className="text-brand-green-400 font-mono">{nextContractNum}</span></p>
        </div>
        <button onClick={() => setShowPreview(!showPreview)} className={cn("flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border transition-colors", showPreview ? "bg-brand-orange-500/10 border-brand-orange-500/20 text-brand-orange-400" : "bg-[#161b22] border-[#30363d] text-slate-400 hover:text-slate-200")}>
          <FileText size={14} />{showPreview ? "Masquer" : "Aperçu contrat"}
        </button>
      </div>

      {saved && <div className="mb-4 rounded-lg border border-brand-green-500/30 bg-brand-green-500/10 p-3 text-sm text-brand-green-400 flex items-center gap-2"><CheckCircle size={14} /> Location enregistrée ! Redirection...</div>}

      <div className={cn("grid gap-6", showPreview ? "grid-cols-2" : "grid-cols-1 max-w-2xl")}>
        <div className="space-y-4">
          <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-6 space-y-4">
            <p className="text-sm font-bold text-slate-300 border-b border-[#21262d] pb-3">Parties du contrat</p>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">Client *</label>
              <select value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} disabled={isSubmitting} className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-slate-200 focus:outline-none focus:border-brand-green-500/50">
                <option value="">Sélectionner un client...</option>
                {clients.filter(c => !c.isBlacklist).map((c) => <option key={c.id} value={c.id}>{c.firstName} {c.lastName} — {c.cin}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">Véhicule disponible *</label>
              <select value={form.vehicleId} onChange={(e) => { const v = vehicles.find(x => x.id === e.target.value); setForm({ ...form, vehicleId: e.target.value, mileageStart: v?.mileage.toString() ?? "" }); }} disabled={isSubmitting} className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-slate-200 focus:outline-none focus:border-brand-green-500/50">
                <option value="">Sélectionner un véhicule...</option>
                {availableVehicles.map((v) => <option key={v.id} value={v.id}>{v.brand} {v.model} {v.year} · {v.plate} · {v.dailyRate} MAD/j</option>)}
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-6 space-y-4">
            <p className="text-sm font-bold text-slate-300 border-b border-[#21262d] pb-3">Dates & Conditions</p>
            <div className="grid grid-cols-2 gap-4">
              {[["startDate", "Date de départ"], ["endDate", "Date de retour prévue"]].map(([f, l]) => (
                <div key={f}>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">{l} *</label>
                  <input type="date" value={form[f as keyof typeof form]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} disabled={isSubmitting} className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-slate-200 focus:outline-none focus:border-brand-green-500/50" />
                </div>
              ))}
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">Kilométrage départ</label>
                <input type="number" value={form.mileageStart} onChange={(e) => setForm({ ...form, mileageStart: e.target.value })} placeholder="km" disabled={isSubmitting} className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-slate-200 focus:outline-none focus:border-brand-green-500/50" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">Carburant</label>
                <select value={form.fuelLevelStart} onChange={(e) => setForm({ ...form, fuelLevelStart: e.target.value })} disabled={isSubmitting} className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-slate-200 focus:outline-none focus:border-brand-green-500/50">
                  {["Vide", "1/4", "1/2", "3/4", "Plein"].map((f) => <option key={f}>{f}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">Caution (MAD)</label>
              <input type="number" value={form.deposit} onChange={(e) => setForm({ ...form, deposit: e.target.value })} disabled={isSubmitting} className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-slate-200 focus:outline-none focus:border-brand-green-500/50" />
            </div>
          </div>

          {/* Extras */}
          <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-6 space-y-3">
            <div className="flex items-center justify-between border-b border-[#21262d] pb-3">
              <p className="text-sm font-bold text-slate-300">Extras & Suppléments</p>
            </div>
            {extras.map((e, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="flex-1 text-sm text-slate-300">{e.label}</span>
                <span className="text-sm font-semibold text-slate-200">{parseFloat(e.amount).toLocaleString("fr-FR")} MAD</span>
                <button onClick={() => setExtras(extras.filter((_, j) => j !== i))} className="text-red-400/50 hover:text-red-400"><X size={13} /></button>
              </div>
            ))}
            <div className="flex gap-2">
              <input value={newExtra.label} onChange={(e) => setNewExtra({ ...newExtra, label: e.target.value })} placeholder="GPS, siège bébé..." className="flex-1 px-3 py-2 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-slate-200 focus:outline-none" />
              <input type="number" value={newExtra.amount} onChange={(e) => setNewExtra({ ...newExtra, amount: e.target.value })} placeholder="MAD" className="w-24 px-3 py-2 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-slate-200 focus:outline-none" />
              <button onClick={() => { if (newExtra.label && newExtra.amount) { setExtras([...extras, newExtra]); setNewExtra({ label: "", amount: "" }); } }} className="px-3 py-2 bg-brand-green-600 hover:bg-brand-green-500 text-white rounded-lg">+</button>
            </div>
          </div>

          {days > 0 && selectedVehicle && (
            <div className="rounded-xl border border-brand-green-500/20 bg-[#161b22] p-5 space-y-2">
              <p className="text-sm font-bold text-slate-300 border-b border-[#21262d] pb-2">Récapitulatif financier</p>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Location ({days}j × {selectedVehicle.dailyRate} MAD)</span><span className="text-slate-200">{baseAmount.toLocaleString("fr-FR")} MAD</span></div>
              {extras.map((e, i) => <div key={i} className="flex justify-between text-sm"><span className="text-slate-500">+ {e.label}</span><span className="text-slate-200">{parseFloat(e.amount).toLocaleString("fr-FR")} MAD</span></div>)}
              <div className="flex justify-between text-sm font-bold border-t border-[#21262d] pt-2"><span className="text-slate-300">Total</span><span className="text-brand-green-400 text-base">{totalAmount.toLocaleString("fr-FR")} MAD</span></div>
            </div>
          )}

          <button onClick={handleSubmit} disabled={!isValid || isSubmitting} className="w-full flex items-center justify-center gap-2 py-3 bg-brand-green-600 hover:bg-brand-green-500 disabled:opacity-40 text-white font-semibold rounded-lg transition-colors">
            <Save size={15} /> {isSubmitting ? "Création..." : "Créer le contrat"}
          </button>
        </div>

        {/* L'Aperçu PDF Reste Identique (Masqué ici pour la clarté mais vous pouvez garder le vôtre tel quel) */}
        {showPreview && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-300">Aperçu contrat</p>
              <button onClick={() => window.print()} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-brand-orange-500/10 border border-brand-orange-500/20 text-brand-orange-400"><Printer size={12} /> Imprimer</button>
            </div>
            <div className="overflow-auto max-h-[80vh] rounded-xl bg-white p-8 text-[11px] text-black">
              <div className="text-right"><p className="text-base font-bold">CONTRAT N°: {nextContractNum}</p></div>
              {/* Gardez votre code PDF d'origine ici */}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}