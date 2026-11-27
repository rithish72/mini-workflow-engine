
import prisma from "@/lib/prisma";
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from "@/lib/validation";
import {
  isValidTransition,
  type TaskStatus,
} from "@/lib/workflow";

export class NotFoundError extends Error {
  constructor(message = "Task not found") {
    super(message);
    this.name = "NotFoundError";
  }
}

export class InvalidTransitionError extends Error {
  constructor(message = "Invalid workflow status transition") {
    super(message);
    this.name = "InvalidTransitionError";
  }
}

// Create task + activity in one transaction
export async function createTask(data: CreateTaskInput) {
  return prisma.$transaction(async (tx) => {
    const task = await tx.task.create({
      data: {
        ...data,
        status: "Todo",
      },
    });

    await tx.taskActivity.create({
      data: {
        taskId: task.id,
        action: "created",
        newValue: JSON.stringify({
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: task.status,
        }),
      },
    });

    return task;
  });
}

// List tasks with database-side filtering and pagination
export async function getTasks(params: {
  status?: string;
  priority?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const {
    status,
    priority,
    search,
    page = 1,
    limit = 10,
  } = params;

  const where = {
    ...(status && { status }),
    ...(priority && { priority }),
    ...(search && {
      OR: [
        { title: { contains: search } },
        { description: { contains: search } },
      ],
    }),
  };

  const [tasks, total] = await prisma.$transaction([
    prisma.task.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.task.count({ where }),
  ]);

  return {
    tasks,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Get one task
export async function getTaskById(id: string) {
  const task = await prisma.task.findUnique({
    where: { id },
  });

  if (!task) {
    throw new NotFoundError();
  }

  return task;
}

// Update task + activity in one transaction
export async function updateTask(
  id: string,
  data: UpdateTaskInput
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.task.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundError();
    }

    // Validate workflow status transition
    if (
      data.status &&
      data.status !== existing.status &&
      !isValidTransition(
        existing.status as TaskStatus,
        data.status
      )
    ) {
      throw new InvalidTransitionError(
        `Cannot change task status from "${existing.status}" to "${data.status}"`
      );
    }

    const updated = await tx.task.update({
      where: { id },
      data,
    });

    // Record changes in activity history
    for (const key of Object.keys(data) as (keyof UpdateTaskInput)[]) {
      const oldValue = existing[key as keyof typeof existing];
      const newValue = updated[key as keyof typeof updated];

      if (oldValue === newValue) continue;

      await tx.taskActivity.create({
        data: {
          taskId: id,
          action:
            key === "status" ? "status changed" : "updated",
          oldValue: oldValue == null ? null : String(oldValue),
          newValue: newValue == null ? null : String(newValue),
        },
      });
    }

    return updated;
  });
}

// Delete task + preserve deletion history
export async function deleteTask(id: string) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.task.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundError();
    }

    await tx.taskActivity.create({
      data: {
        taskId: id,
        action: "deleted",
        oldValue: JSON.stringify(existing),
      },
    });

    await tx.task.delete({
      where: { id },
    });

    return { message: "Task deleted successfully" };
  });
}

// Get task activity history
export async function getTaskActivities(id: string) {
  const activities = await prisma.taskActivity.findMany({
    where: { taskId: id },
    orderBy: { createdAt: "asc" },
  });

  if (activities.length === 0) {
    throw new NotFoundError("Task or activity history not found");
  }

  return activities;
}

