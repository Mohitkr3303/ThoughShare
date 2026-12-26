import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // same import as your todo route
import { rows } from "@/lib/questions";


export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  try {
    const { count } = await prisma.question.createMany({
      data: rows,
      skipDuplicates: true,
    });
    return NextResponse.json({ message: `Added ${count} questions` });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Seeding failed" }, { status: 500 });
  }
}