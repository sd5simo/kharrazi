"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, CheckCircle, Car } from "lucide-react";
import { createVehicle } from "@/app/actions";

// 1. DÉPLACÉ À L'EXTÉRIEUR (Renommé de F à FormField)
const FormField = ({ label, value, onChange, disabled, type = "text", placeholder = "", options }: any) => (
  <div>
    <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">{label}</label>
    {options ? (
      <select value={value} onChange={onChange} disabled={disabled}
        className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-slate-200 focus:outline-none focus:border-brand-green-500/50 disabled:opacity-50">
        {options.map((o: any) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
      </select>
    ) : (
      <input type={type} value={value} onChange={onChange} placeholder={placeholder} disabled={disabled}
        className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-green-500/50 disabled:opacity-50" />
    )}
  </div>
);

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

  const updateForm = (field: string) => (e: any) => setForm({ ...form, [field]: e.target.value });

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
          <FormField label="Plaque d'immatriculation *" value={form.plate} onChange={updateForm("plate")} disabled={isSubmitting} placeholder="26384-A-25" />
          <FormField label="Marque *" value={form.brand} onChange={updateForm("brand")} disabled={isSubmitting} placeholder="Peugeot" />
          <FormField label="Modèle *" value={form.model} onChange={updateForm("model")} disabled={isSubmitting} placeholder="208" />
          <FormField label="Année" value={form.year} onChange={updateForm("year")} disabled={isSubmitting} type="number" />
          <FormField label="Catégorie" value={form.category} onChange={updateForm("category")} disabled={isSubmitting} options={[{value:"ECONOMY",label:"Économique"},{value:"COMFORT",label:"Confort"},{value:"LUXURY",label:"Luxe"},{value:"SUV",label:"SUV"},{value:"VAN",label:"Van"}]} />
          <FormField label="Couleur" value={form.color} onChange={updateForm("color")} disabled={isSubmitting} placeholder="Blanc" />
          <FormField label="Carburant" value={form.fuelType} onChange={updateForm("fuelType")} disabled={isSubmitting} options={["Essence","Diesel","Hybride","Électrique"]} />
          <FormField label="Transmission" value={form.transmission} onChange={updateForm("transmission")} disabled={isSubmitting} options={["Manuelle","Automatique"]} />
          <FormField label="Nombre de places" value={form.seats} onChange={updateForm("seats")} disabled={isSubmitting} type="number" />
          <FormField label="Tarif journalier (MAD) *" value={form.dailyRate} onChange={updateForm("dailyRate")} disabled={isSubmitting} type="number" placeholder="300" />
        </div>
      </div>

      <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-6 space-y-4">
        <p className="text-sm font-bold text-slate-300 border-b border-[#21262d] pb-3">Kilométrage & Entretien</p>
        <div className="grid grid-cols-3 gap-4">
          <FormField label="Kilométrage actuel" value={form.mileage} onChange={updateForm("mileage")} disabled={isSubmitting} type="number" placeholder="0" />
          <FormField label="Dernière vidange (km)" value={form.lastOilChangeMileage} onChange={updateForm("lastOilChangeMileage")} disabled={isSubmitting} type="number" />
          <FormField label="Prochaine vidange (km)" value={form.nextOilChangeMileage} onChange={updateForm("nextOilChangeMileage")} disabled={isSubmitting} type="number" />
        </div>
      </div>

      <div className="rounded-xl border border-[#21262d] bg-[#161b22] p-6 space-y-4">
        <p className="text-sm font-bold text-slate-300 border-b border-[#21262d] pb-3">Documents & Validités</p>
        <div className="grid grid-cols-3 gap-4">
          <FormField label="Visite technique" value={form.technicalInspectionDate} onChange={updateForm("technicalInspectionDate")} disabled={isSubmitting} type="date" />
          <FormField label="Assurance" value={form.insuranceExpiry} onChange={updateForm("insuranceExpiry")} disabled={isSubmitting} type="date" />
          <FormField label="Vignette" value={form.vignetteExpiry} onChange={updateForm("vignetteExpiry")} disabled={isSubmitting} type="date" />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Notes</label>
          <textarea value={form.notes} onChange={updateForm("notes")} placeholder="Observations sur l'état du véhicule..." rows={2} disabled={isSubmitting}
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