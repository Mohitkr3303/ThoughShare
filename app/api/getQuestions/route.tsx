import { authOptions } from "@/lib/nextAuth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

type QuestionRow = [
  subject: string,
  chapter: string,
  difficulty: string,
  text: string,
  options: string[],
  answer: number,
];

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        {
          status: false,
          message: "Unauthorised User",
        },
        {
          status: 500,
        },
      );
    }

    const rows: QuestionRow[] = [
      [
        "Biology",
        "Cell",
        "easy",
        "Which organelle is called the powerhouse of the cell?",
        ["Ribosome", "Mitochondrion", "Golgi body", "Lysosome"],
        1,
      ],
      [
        "Biology",
        "Genetics",
        "medium",
        "What is the F2 phenotypic ratio in a typical dihybrid cross?",
        ["3:1", "1:2:1", "9:3:3:1", "1:1"],
        2,
      ],
      [
        "Biology",
        "Genetics",
        "hard",
        "In AaBb × AaBb (independent assortment), what fraction of offspring is aabb?",
        ["1/16", "1/8", "3/16", "1/4"],
        0,
      ],
      [
        "Physics",
        "Laws of Motion",
        "easy",
        "What is the SI unit of force?",
        ["Joule", "Watt", "Newton", "Pascal"],
        2,
      ],
      [
        "Physics",
        "Laws of Motion",
        "medium",
        "A 10 N net force acts on a 2 kg body. What is its acceleration?",
        ["2 m/s²", "5 m/s²", "12 m/s²", "20 m/s²"],
        1,
      ],
      [
        "Physics",
        "Laws of Motion",
        "hard",
        "A block slides down a frictionless 30° incline (g = 10 m/s²). Its acceleration is:",
        ["10 m/s²", "8.7 m/s²", "5 m/s²", "2.5 m/s²"],
        2,
      ],
      [
        "Chemistry",
        "Mole Concept",
        "easy",
        "How many molecules are in one mole of a substance?",
        ["6.022 × 10²³", "3.011 × 10²³", "6.022 × 10²²", "1.6 × 10¹⁹"],
        0,
      ],
      [
        "Chemistry",
        "Mole Concept",
        "medium",
        "How many moles are in 36 g of water?",
        ["1", "2", "18", "36"],
        1,
      ],
      [
        "Chemistry",
        "Mole Concept",
        "hard",
        "What mass of CO₂ forms when 12 g of carbon burns completely?",
        ["12 g", "22 g", "32 g", "44 g"],
        3,
      ],
    ];

    const result = await prisma.question.createMany({
      data: rows.map(
        ([subject, chapter, difficulty, text, options, answer]) => ({
          subject,
          chapter,
          difficulty,
          text,
          options,
          answer,
        }),
      ),
      skipDuplicates: true,
    });

    return NextResponse.json({
      status: true,
      message: "Questions inserted successfully",
      count: result.count,
    });
  } catch (error) {}
}
