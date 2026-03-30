import { prisma } from "@/lib/prisma";
import VehicleList from "./VehicleList";

export const dynamic = "force-dynamic"; // Toujours chercher les données fraîches

export default async function VehiculesListePage() {
  // On télécharge les vrais véhicules et locations depuis Supabase
  const vehicles = await prisma.vehicle.findMany({
    orderBy: { createdAt: "desc" }
  });
  const rentals = await prisma.rental.findMany();

  // On les envoie au design
  return <VehicleList vehicles={vehicles} rentals={rentals} />;
}