import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const colonias = await prisma.coloniaCoyoacan.findMany({
    orderBy: [{ postalCode: "asc" }, { name: "asc" }],
    select: { postalCode: true, name: true },
  });
  return NextResponse.json({ colonias });
}
