import { prisma } from "@/lib/prisma";

export async function GET(req) {
  const p = new URL(req.url).searchParams;
  if (p.get("meta")) {
    const chapters = await prisma.question.findMany({
      distinct: ["chapter"], select: { chapter: true }, orderBy: { chapter: "asc" },
    });
    return Response.json(chapters.map((c) => c.chapter));
  }
  const where = {};
  for (const key of ["chapter", "difficulty"]) if (p.get(key)) where[key] = p.get(key);
  const all = await prisma.question.findMany({
    where, select: { id: true, subject: true, text: true, options: true },
  });
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return Response.json(all.slice(0, Number(p.get("count")) || 20));
}

export async function POST(req) {
  const { ids, picked } = await req.json();
  const rows = await prisma.question.findMany({ where: { id: { in: ids } } });
  let score = 0;
  const correct = {};
  for (const q of rows) {
    correct[q.id] = q.answer;
    if (picked[q.id] !== undefined) score += picked[q.id] === q.answer ? 4 : -1;
  }
  return Response.json({ score, total: rows.length * 4, correct });
}
