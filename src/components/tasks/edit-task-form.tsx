"use client";

import { FormEvent, useState } from "react";
import type { Task, TaskPriority } from "@/types/task";

interface EditTaskFormProps {
	task: Task;
	onUpdated: () => void;
	onCancel: () => void;
}

export default function EditTaskForm({
	task,
	onUpdated,
	onCancel,
}: EditTaskFormProps) {
	const [title, setTitle] = useState(task.title);
	const [description, setDescription] = useState(task.description || "");
	const [priority, setPriority] = useState<TaskPriority>(task.priority);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (!title.trim()) {
			setError("Task title is required.");
			return;
		}

		try {
			setLoading(true);
			setError("");

			const response = await fetch(`/api/tasks/${task.id}`, {
				method: "PATCH",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					title: title.trim(),
					description: description.trim() || null,
					priority,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Failed to update task.");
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

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
			<div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
				<div className="flex items-start justify-between">
					<div>
						<h2 className="text-xl font-bold text-slate-900">
							Edit Task
						</h2>
						<p className="mt-1 text-sm text-slate-500">
							Update task details and priority.
						</p>
					</div>

					<button
						type="button"
						onClick={onCancel}
						className="rounded-lg px-2 py-1 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
						aria-label="Close form"
					>
						×
					</button>
				</div>

				<form onSubmit={handleSubmit} className="mt-6 space-y-4">
					<div>
						<label
							htmlFor="edit-title"
							className="mb-1.5 block text-sm font-medium text-slate-700"
						>
							Task Title *
						</label>

						<input
							id="edit-title"
							value={title}
							onChange={(event) => setTitle(event.target.value)}
							maxLength={120}
							required
							className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
						/>
					</div>

					<div>
						<label
							htmlFor="edit-description"
							className="mb-1.5 block text-sm font-medium text-slate-700"
						>
							Description
						</label>

						<textarea
							id="edit-description"
							value={description}
							onChange={(event) =>
								setDescription(event.target.value)
							}
							rows={4}
							maxLength={2000}
							className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
						/>
					</div>

					<div>
						<label
							htmlFor="edit-priority"
							className="mb-1.5 block text-sm font-medium text-slate-700"
						>
							Priority
						</label>

						<select
							id="edit-priority"
							value={priority}
							onChange={(event) =>
								setPriority(event.target.value as TaskPriority)
							}
							className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
						>
							<option value="Low">Low</option>
							<option value="Medium">Medium</option>
							<option value="High">High</option>
						</select>
					</div>

					<p className="text-xs text-slate-500">
						Current status: {task.status}. Status changes are
						managed separately.
					</p>

					{error && (
						<p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
							{error}
						</p>
					)}

					<div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
						<button
							type="button"
							onClick={onCancel}
							disabled={loading}
							className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
						>
							Cancel
						</button>

						<button
							type="submit"
							disabled={loading}
							className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
						>
							{loading ? "Saving..." : "Save Changes"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
