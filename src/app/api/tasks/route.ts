
import { NextRequest, NextResponse } from "next/server";
import { createTask, getTasks } from "@/services/task.service";
import { createTaskSchema } from "@/lib/validation";
import { TASK_STATUSES, TASK_PRIORITIES } from "@/lib/workflow";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const status = searchParams.get("status") || undefined;
    const priority = searchParams.get("priority") || undefined;
    const search = searchParams.get("search") || undefined;

    const page = Number(searchParams.get("page") ?? 1);
    const limit = Number(searchParams.get("limit") ?? 10);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return NextResponse.json(
        { error: "Invalid pagination parameters" },
        { status: 400 }
      );
    }

    if (status && !TASK_STATUSES.includes(status as (typeof TASK_STATUSES)[number])) {
      return NextResponse.json(
        { error: "Invalid status" },
        { status: 400 }
      );
    }

    if (
      priority &&
      !TASK_PRIORITIES.includes(priority as (typeof TASK_PRIORITIES)[number])
    ) {
      return NextResponse.json(
        { error: "Invalid priority" },
        { status: 400 }
      );
    }

    const result = await getTasks({
      status,
      priority,
      search,
      page,
      limit,
    });

    return NextResponse.json(result);
  } catch (error) {
  console.error("GET /api/tasks error:", error);

  return NextResponse.json(
    {
      error: "Failed to fetch tasks",
      details:
        error instanceof Error ? error.message : "Unknown error",
    },
    { status: 500 }
  );
}
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createTaskSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const task = await createTask(validation.data);

    return NextResponse.json(
      { task },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to create task" },
      { status: 500 }
    );
  }
}
