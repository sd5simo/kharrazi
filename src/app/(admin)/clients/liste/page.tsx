import { prisma } from "@/lib/prisma";
import ClientList from "./ClientList";

// 1. This tells Next.js to always fetch the freshest data from Supabase
export const dynamic = "force-dynamic";

export default async function ClientsListePage() {
  // 2. We ask Prisma to get the data from the database
  const clients = await prisma.client.findMany({
    orderBy: { createdAt: "desc" }
  });
  const rentals = await prisma.rental.findMany();

  // 3. We send the data into your beautiful UI component
  return <ClientList clients={clients} rentals={rentals} />;
}