
import { NextResponse } from "next/server";
import {
  getTaskActivities,
  NotFoundError,
} from "@/services/task.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: Request,
  { params }: Context
) {
  try {
    const { id } = await params;
    const activities = await getTaskActivities(id);

    return NextResponse.json({ activities });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch activities" },
      { status: 500 }
    );
  }
}
