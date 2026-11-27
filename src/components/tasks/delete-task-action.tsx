"use client";

import { useState } from "react";

interface DeleteTaskActionProps {
	taskId: string;
	taskTitle: string;
	onDeleted: () => void;
}

export default function DeleteTaskAction({
	taskId,
	taskTitle,
	onDeleted,
}: DeleteTaskActionProps) {
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	async function handleDelete() {
		try {
			setLoading(true);
			setError("");

			const response = await fetch(`/api/tasks/${taskId}`, {
				method: "DELETE",
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Failed to delete task.");
			}

			setShowConfirmation(false);
			onDeleted();
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Something went wrong.",
			);
		} finally {
			setLoading(false);
		}
	}

	return (
		<>
			<button
				type="button"
				onClick={() => setShowConfirmation(true)}
				className="text-xs font-semibold text-red-600 transition hover:text-red-800"
			>
				Delete
			</button>

			{showConfirmation && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
					<div
						role="dialog"
						aria-modal="true"
						aria-labelledby="delete-task-title"
						className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
					>
						<h2
							id="delete-task-title"
							className="text-lg font-bold text-slate-900"
						>
							Delete Task?
						</h2>

						<p className="mt-3 text-sm leading-6 text-slate-600">
							Are you sure you want to delete{" "}
							<span className="font-semibold text-slate-900">
								{taskTitle}
							</span>
							? This action cannot be undone.
						</p>

						<p className="mt-2 text-xs text-slate-500">
							The task's activity history will be preserved.
						</p>

						{error && (
							<p className="mt-3 text-sm text-red-600">{error}</p>
						)}

						<div className="mt-6 flex justify-end gap-3">
							<button
								type="button"
								disabled={loading}
								onClick={() => {
									setShowConfirmation(false);
									setError("");
								}}
								className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
							>
								Cancel
							</button>

							<button
								type="button"
								disabled={loading}
								onClick={handleDelete}
								className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
							>
								{loading ? "Deleting..." : "Delete Task"}
							</button>
						</div>
					</div>
				</div>
			)}
		</>
	);
}
