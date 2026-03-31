// src/app/actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// --- CLIENTS ---
export async function createClient(data: any) {
  const client = await prisma.client.create({ data });
  revalidatePath("/clients/liste"); // Rafraîchit la page automatiquement
  return client;
}

export async function updateClientStatus(id: string, isBlacklist: boolean, reason?: string) {
  await prisma.client.update({
    where: { id },
    data: { isBlacklist, blacklistReason: reason, blacklistedAt: isBlacklist ? new Date() : null }
  });
  revalidatePath(`/clients/${id}`);
}

// --- VEHICULES ---
export async function createVehicle(data: any) {
  const vehicle = await prisma.vehicle.create({ data });
  revalidatePath("/vehicules/liste");
  return vehicle;
}

export async function updateVehicleStatus(id: string, status: any) {
  await prisma.vehicle.update({
    where: { id },
    data: { status }
  });
  revalidatePath(`/vehicules/${id}`);
}

// --- LOCATIONS ---
export async function createRental(data: any) {
  const rental = await prisma.rental.create({ data });
  // Mettre à jour le statut du véhicule en "RENTED"
  await prisma.vehicle.update({
    where: { id: data.vehicleId },
    data: { status: "RENTED" }
  });
  revalidatePath("/locations/liste");
  return rental;
}

export async function closeRental(id: string, mileageEnd: number, fuelEnd: string, returnDate: string) {
  const rental = await prisma.rental.update({
    where: { id },
    data: { status: "COMPLETED", mileageEnd, fuelLevelEnd: fuelEnd, returnDate: new Date(returnDate) }
  });
  // Remettre le véhicule en "AVAILABLE" et mettre à jour son kilométrage
  await prisma.vehicle.update({
    where: { id: rental.vehicleId },
    data: { status: "AVAILABLE", mileage: mileageEnd }
  });
  revalidatePath(`/locations/${id}`);
}
// --- RESERVATIONS ---
export async function createReservation(data: any) {
  // We must generate a "refCode" because your database requires it
  const refCode = `RES-${Math.floor(100000 + Math.random() * 900000)}`;

  const reservation = await prisma.reservation.create({
    data: {
      clientId: data.clientId,
      vehicleId: data.vehicleId,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      totalAmount: data.totalAmount,
      status: data.status,
      notes: data.notes,
      refCode: refCode, // This fixes the database error!
    }
  });
  
  revalidatePath("/reservations/liste");
  return reservation;
}

// --- DELETIONS ---
export async function deleteClient(id: string) {
  await prisma.client.delete({ where: { id } });
  revalidatePath("/clients/liste");
}

export async function deleteReservation(id: string) {
  await prisma.reservation.delete({ where: { id } });
  revalidatePath("/reservations/liste");
}