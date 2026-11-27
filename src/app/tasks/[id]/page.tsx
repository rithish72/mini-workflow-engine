"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { Task } from "@/types/task";

interface TaskActivity {
	id: string;
	taskId: string;
	action: string;
	oldValue: string | null;
	newValue: string | null;
	createdAt: string;
}

const statusStyles: Record<string, string> = {
	Todo: "bg-slate-100 text-slate-700",
	"In Progress": "bg-blue-100 text-blue-700",
	Done: "bg-emerald-100 text-emerald-700",
};

const priorityStyles: Record<string, string> = {
	Low: "bg-slate-100 text-slate-700",
	Medium: "bg-amber-100 text-amber-700",
	High: "bg-red-100 text-red-700",
};

function formatDate(date: string) {
	return new Date(date).toLocaleString("en-IN", {
		dateStyle: "medium",
		timeStyle: "short",
	});
}

function formatAction(action: string) {
	return action
		.replaceAll(".", " ")
		.replaceAll("_", " ")
		.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function TaskDetailsContent() {
	const params = useParams<{ id: string }>();
	const taskId = params.id;

	const [task, setTask] = useState<Task | null>(null);
	const [activities, setActivities] = useState<TaskActivity[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [taskDeleted, setTaskDeleted] = useState(false);

	useEffect(() => {
		async function fetchTaskDetails() {
			try {
				setLoading(true);
				setError("");
				setTaskDeleted(false);

				const [taskResult, activityResult] = await Promise.all([
					fetch(`/api/tasks/${taskId}`),
					fetch(`/api/tasks/${taskId}/activities`),
				]);

				if (taskResult.ok) {
					const taskData = await taskResult.json();
					setTask(taskData.task ?? taskData);
				} else if (taskResult.status === 404) {
					setTask(null);
					setTaskDeleted(true);
				} else {
					throw new Error("Unable to load task details.");
				}

				if (activityResult.ok) {
					const activityData = await activityResult.json();
					setActivities(activityData.activities ?? []);
				} else {
					throw new Error("Unable to load activity history.");
				}
			} catch (err) {
				setError(
					err instanceof Error
						? err.message
						: "Something went wrong.",
				);
			} finally {
				setLoading(false);
			}
		}

		if (taskId) {
			fetchTaskDetails();
		}
	}, [taskId]);

	if (loading) {
		return (
			<div className="flex min-h-[50vh] items-center justify-center">
				<p className="text-sm text-slate-500">
					Loading task details...
				</p>
			</div>
		);
	}

	if (error) {
		return (
			<div className="rounded-xl border border-red-200 bg-red-50 p-6">
				<h2 className="font-semibold text-red-800">
					Unable to load task
				</h2>
				<p className="mt-2 text-sm text-red-600">{error}</p>
				<Link
					href="/tasks"
					className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:underline"
				>
					Back to Tasks
				</Link>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<div>
				<Link
					href="/tasks"
					className="text-sm font-medium text-blue-700 hover:underline"
				>
					← Back to Tasks
				</Link>

				<h1 className="mt-4 text-2xl font-bold text-slate-900">
					{task ? task.title : "Deleted Task"}
				</h1>

				<p className="mt-2 text-sm text-slate-500">
					{task
						? "View task information and activity history."
						: "This task has been deleted. Its activity history is preserved below."}
				</p>
			</div>

			{taskDeleted && (
				<div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
					<p className="text-sm font-medium text-amber-800">
						This task no longer exists, but its activity history is
						available.
					</p>
				</div>
			)}

			{task && (
				<div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
					<h2 className="text-lg font-semibold text-slate-900">
						Overview
					</h2>

					<div className="mt-5 grid gap-5 sm:grid-cols-2">
						<div>
							<p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
								Status
							</p>
							<span
								className={`mt-2 inline-flex rounded-full px-3 py-1 text-sm font-medium ${
									statusStyles[task.status] ||
									"bg-slate-100 text-slate-700"
								}`}
							>
								{task.status}
							</span>
						</div>

						<div>
							<p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
								Priority
							</p>
							<span
								className={`mt-2 inline-flex rounded-full px-3 py-1 text-sm font-medium ${
									priorityStyles[task.priority] ||
									"bg-slate-100 text-slate-700"
								}`}
							>
								{task.priority}
							</span>
						</div>

						<div>
							<p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
								Created At
							</p>
							<p className="mt-2 text-sm text-slate-800">
								{formatDate(task.createdAt)}
							</p>
						</div>

						<div>
							<p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
								Last Updated
							</p>
							<p className="mt-2 text-sm text-slate-800">
								{formatDate(task.updatedAt)}
							</p>
						</div>
					</div>

					<div className="mt-6 border-t border-slate-100 pt-5">
						<h3 className="text-sm font-semibold text-slate-700">
							Description
						</h3>
						<p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
							{task.description || "No description provided."}
						</p>
					</div>
				</div>
			)}

			<div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
				<div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
					<div>
						<h2 className="text-lg font-semibold text-slate-900">
							Activity History
						</h2>
						<p className="mt-1 text-sm text-slate-500">
							Track changes made to this task.
						</p>
					</div>

					<span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
						{activities.length} activities
					</span>
				</div>

				{activities.length === 0 ? (
					<div className="mt-6 rounded-xl bg-slate-50 p-6 text-center">
						<p className="text-sm text-slate-500">
							No activity history available.
						</p>
					</div>
				) : (
					<div className="mt-6 space-y-5">
						{activities.map((activity) => (
							<div key={activity.id} className="flex gap-4">
								<div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
									<span className="text-sm">↻</span>
								</div>

								<div className="min-w-0 flex-1 border-b border-slate-100 pb-5">
									<p className="text-sm font-semibold text-slate-800">
										{formatAction(activity.action)}
									</p>

									{(activity.oldValue ||
										activity.newValue) && (
										<p className="mt-1 break-words text-sm text-slate-600">
											{activity.oldValue || "—"}{" "}
											<span className="text-slate-400">
												→
											</span>{" "}
											{activity.newValue || "—"}
										</p>
									)}

									<p className="mt-2 text-xs text-slate-400">
										{formatDate(activity.createdAt)}
									</p>
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
}

export default function TaskDetailsPage() {
	return (
		<Suspense
			fallback={
				<div className="flex min-h-screen items-center justify-center">
					<p className="text-sm text-slate-500">
						Loading task details...
					</p>
				</div>
			}
		>
			<TaskDetailsContent />
		</Suspense>
	);
}
