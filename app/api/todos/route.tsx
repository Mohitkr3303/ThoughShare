import { authOptions } from "@/lib/nextAuth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { title, content } = await request.json();
    if (title === "" && content === "")
      return NextResponse.json({
        status: false,
        message: "Fields is required",
        statusCode: 401,
      });

    const session = await getServerSession(authOptions);


    const todo = await prisma.todo.create({
      data: {
        title,
        content,
        authorId: Number(session?.user.id),
      },
    });

    if (!todo)
      return NextResponse.json({
        status: false,
        message: "Failed to Create Todo",
        statusCode: 500,
      });

    return NextResponse.json({
      status: true,
      data: todo,
      message: "Create Todo Successfully",
      statusCode: 201,
    });
  } catch (error) {
    console.error("Failed to Create Todo: ", error);
    return NextResponse.json({
      status: false,
      message: "Failed to Create Todo",
      statusCode: 500,
    });
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    const UserId = Number(session?.user.id)

    if (typeof UserId !== "number") {
      throw new Error("Github Value is not String");
    }

    const findTodo = await prisma.todo.findMany({
      where: {
        authorId:UserId,
      },
    });

    if (!findTodo) {
      return NextResponse.json({
        status: true,
        data: [],
        message: "Todo Not found"
      },{
      status: 200
    });
    }

    return NextResponse.json({
      status: true,
      message: "Todos Get Successfully",
      data: findTodo
    },{
      status: 200
    });
  } catch (error) {
    console.error("Failed To Get Todos List: ", error);
    return NextResponse.json({
      status: false,
      message: "Failed to Get Todos"
    },{
      status: 500
    });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    if (!id)
      return NextResponse.json({
        status: false,
        message: "Failed to get todo ID",
      },{
        status: 401
      });

    const todo = await prisma.todo.delete({
      where: {
        id: Number(id),
      },
    });

    if (!todo)
      return NextResponse.json({
        status: false,
        message: "Failed to delete todo"
      },{
        status: 500
      });

    return NextResponse.json({
      status: true,
      data: todo,
      message: "Todo Delete Successfully",
    },{
        status: 200
      });
  } catch (error) {
    console.error("Failed to delete TODO");
    return NextResponse.json({
      status: false,
      message: "Failed to delete todo",
    },{
        status: 500
      });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { id, title, content } = await request.json();
    if (!id && title === "" && content === "")
      return NextResponse.json(
        {
          status: false,
          message: "Failed to get todo ID",
        },
        {
          status: 401,
        },
      );

    const todo = await prisma.todo.update({
      where: {
        id,
      },
      data: {
        title,
        content,
      },
    });

    if (!todo)
      return NextResponse.json(
        {
          status: false,
          message: "Failed to Update todo",
        },
        {
          status: 500,
        },
      );

    return NextResponse.json(
      {
        status: true,
        data: todo,
        message: "Todo Update Successfully",
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Failed to update todo: ", error);
    return NextResponse.json(
      {
        status: false,
        message: "Failed to update todo",
      },
      {
        status: 500,
      },
    );
  }
}
