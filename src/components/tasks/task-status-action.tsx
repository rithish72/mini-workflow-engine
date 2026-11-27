"use client";

import { useState } from "react";
import type { Task, TaskStatus } from "@/types/task";

interface TaskStatusActionProps {
	task: Task;
	onUpdated: () => void;
}

const nextStatus: Record<TaskStatus, TaskStatus | null> = {
	Todo: "In Progress",
	"In Progress": "Done",
	Done: null,
};

export default function TaskStatusAction({
	task,
	onUpdated,
}: TaskStatusActionProps) {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const next = nextStatus[task.status];

	async function handleStatusChange() {
		if (!next) return;

		try {
			setLoading(true);
			setError("");

			const response = await fetch(`/api/tasks/${task.id}`, {
				method: "PATCH",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					status: next,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Failed to update status.");
			}

			onUpdated();
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Something went wrong.",
			);
		} finally {
			setLoading(false);
		}
	}

	if (!next) {
		return (
			<span className="text-xs font-medium text-emerald-700">
				Completed
			</span>
		);
	}

	return (
		<div>
			<button
				type="button"
				onClick={handleStatusChange}
				disabled={loading}
				className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 disabled:opacity-50"
			>
				{loading ? "Updating..." : `Move to ${next}`}
			</button>

			{error && <p className="mt-1 text-xs text-red-600">{error}</p>}
		</div>
	);
}
