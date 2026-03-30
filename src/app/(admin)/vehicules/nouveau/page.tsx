"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, CheckCircle, Car } from "lucide-react";
// 1. On importe l'action pour sauvegarder dans Supabase
import { createVehicle } from "@/app/actions";

export default function NouveauVehiculePage() {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    plate: "", brand: "", model: "", year: "2025", category: "ECONOMY",
    color: "", fuelType: "Essence", transmission: "Manuelle", seats: "5",
    dailyRate: "", mileage: "0", lastOilChangeMileage: "0", nextOilChangeMileage: "10000",
    technicalInspectionDate: "", insuranceExpiry: "", vignetteExpiry: "", notes: "",
    status: "AVAILABLE" as const,
  });

  const isValid = form.plate && form.brand && form.model && form.dailyRate && !isSubmitting;

  const handleSubmit = async () => {
    if (!isValid) return;
    setIsSubmitting(true);
    
    try {
      // 2. On envoie les données formatées vers PostgreSQL
      await createVehicle({
        plate: form.plate, brand: form.brand, model: form.model, year: parseInt(form.year),
        category: form.category, color: form.color, fuelType: form.fuelType,
        transmission: form.transmission, seats: parseInt(form.seats),
        dailyRate: parseFloat(form.dailyRate), mileage: parseInt(form.mileage) || 0,
        lastOilChangeMileage: parseInt(form.lastOilChangeMileage) || 0,
        nextOilChangeMileage: parseInt(form.nextOilChangeMileage) || 10000,
        technicalInspectionDate: form.technicalInspectionDate ? new Date(form.technicalInspectionDate) : null,
        insuranceExpiry: form.insuranceExpiry ? new Date(form.insuranceExpiry) : null,
        vignetteExpiry: form.vignetteExpiry ? new Date(form.vignetteExpiry) : null,
        notes: form.notes || null, status: form.status,
      });
      setSaved(true);
      setTimeout(() => router.push("/vehicules/liste"), 1200);
    } catch (error) {
      console.error(error);
      setIsSubmitting(false);
    }
  };

  const F = ({ label, field, type = "text", placeholder = "", options }: any) => (
    <div>
      <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">{label}</label>
      {options ? (
        <select value={form[field as keyof typeof form]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} disabled={isSubmitting}
          className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-slate-200 focus:outline-none focus:border-brand-green-500/50 disabled:opacity-50">
          {options.map((o: any) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
        </select>
      ) : (
        <input type={type} value={form[field as keyof typeof form]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} placeholder={placeholder} disabled={isSubmitting}
          className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-green-500/50 disabled:opacity-50" />
      )}
    </div>
  );

  return (
    <div className="animate-fade-in max-w-2xl space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="w-8 h-8 flex items-center justify-center rounded-md text-slate-500 hover:text-slate-300 hover:bg-[#161b22] transition-colors"><ArrowLeft size={16} /></button>
        <div><h1 className="text-2xl font-bold text-white">Ajouter un Véhicule</h1><p className="text-slate-500 text-sm mt-0.5">Enregistrer un nouveau véhicule dans la base</p></div>
      </div>

      {saved && <div className="rounded-lg border border-brand-green-500/30 bg-brand-green-500/10 p-3 text-sm text-brand-green-400 flex items-center gap-2"><CheckCircle size={14} /> Véhicule ajouté à la base de données! Redirection...</div>}

      <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-6 space-y-4">
        <p className="text-sm font-bold text-slate-300 border-b border-[#21262d] pb-3 flex items-center gap-2"><Car size={14} className="text-brand-green-400" /> Identification</p>
        <div className="grid grid-cols-2 gap-4">
          <F label="Plaque d'immatriculation *" field="plate" placeholder="26384-A-25" />
          <F label="Marque *" field="brand" placeholder="Peugeot" />
          <F label="Modèle *" field="model" placeholder="208" />
          <F label="Année" field="year" type="number" />
          <F label="Catégorie" field="category" options={[{value:"ECONOMY",label:"Économique"},{value:"COMFORT",label:"Confort"},{value:"LUXURY",label:"Luxe"},{value:"SUV",label:"SUV"},{value:"VAN",label:"Van"}]} />
          <F label="Couleur" field="color" placeholder="Blanc" />
          <F label="Carburant" field="fuelType" options={["Essence","Diesel","Hybride","Électrique"]} />
          <F label="Transmission" field="transmission" options={["Manuelle","Automatique"]} />
          <F label="Nombre de places" field="seats" type="number" />
          <F label="Tarif journalier (MAD) *" field="dailyRate" type="number" placeholder="300" />
        </div>
      </div>

      <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-6 space-y-4">
        <p className="text-sm font-bold text-slate-300 border-b border-[#21262d] pb-3">Kilométrage & Entretien</p>
        <div className="grid grid-cols-3 gap-4">
          <F label="Kilométrage actuel" field="mileage" type="number" placeholder="0" />
          <F label="Dernière vidange (km)" field="lastOilChangeMileage" type="number" />
          <F label="Prochaine vidange (km)" field="nextOilChangeMileage" type="number" />
        </div>
      </div>

      <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-6 space-y-4">
        <p className="text-sm font-bold text-slate-300 border-b border-[#21262d] pb-3">Documents & Validités</p>
        <div className="grid grid-cols-3 gap-4">
          <F label="Visite technique" field="technicalInspectionDate" type="date" />
          <F label="Assurance" field="insuranceExpiry" type="date" />
          <F label="Vignette" field="vignetteExpiry" type="date" />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Notes</label>
          <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Observations sur l'état du véhicule..." rows={2} disabled={isSubmitting}
            className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-green-500/50 resize-none disabled:opacity-50" />
        </div>
      </div>

      <button onClick={handleSubmit} disabled={!isValid}
        className="w-full flex items-center justify-center gap-2 py-3 bg-brand-green-600 hover:bg-brand-green-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors">
        <Save size={15} /> {isSubmitting ? "Enregistrement..." : "Ajouter à la flotte"}
      </button>
    </div>
  );
}