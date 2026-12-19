import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();
    if ([username, password].some((value) => value?.trim() === "")) {
      return NextResponse.json(
        {
          status: false,
          message: "All Fields Are Required",
        },
        {
          status: 401,
        },
      );
    }

    const findUser = await prisma.user.findFirst({
      where: {
        name: username,
      },
    });

    if (!findUser) {
      return NextResponse.json(
        {
          status: false,
          message: "User not Existed, Register First",
        },
        {
          status: 401,
        },
      );
    }

    if (typeof findUser.password !== "string" || findUser.password === null) {
      return NextResponse.json(
        {
          status: false,
          message: "Password Must be String",
        },
        {
          status: 401,
        },
      );
    }

    const checkPassword = await bcrypt.compare(password, findUser.password);

    if (!checkPassword) {
      return NextResponse.json(
        {
          status: false,
          message: "Password is Incorrect",
        },
        {
          status: 401,
        },
      );
    }

    return NextResponse.json(
      {
        status: true,
        data: findUser,
        message: "User Login Successfully",
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Failed To Login User", error);
    return NextResponse.json(
      {
        status: false,
        message: error || "failed to login User",
      },
      {
        status: 401,
      },
    );
  }
}
