import { prisma } from "@/lib/prisma";
import NewRentalForm from "./NewRentalForm";

export const dynamic = "force-dynamic";

export default async function NouvelleLocationPage() {
  // On récupère les données fraîches depuis Supabase (PostgreSQL)
  const clients = await prisma.client.findMany({ orderBy: { lastName: "asc" } });
  const vehicles = await prisma.vehicle.findMany({ orderBy: { brand: "asc" } });
  const rentals = await prisma.rental.findMany();

  // On injecte les données dans notre formulaire interactif
  return <NewRentalForm clients={clients} vehicles={vehicles} rentals={rentals} />;
}