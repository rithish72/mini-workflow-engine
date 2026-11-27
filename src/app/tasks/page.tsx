"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/layout/dashboard-layout";
import CreateTaskForm from "@/components/tasks/create-task-form";
import EditTaskForm from "@/components/tasks/edit-task-form";
import TaskStatusAction from "@/components/tasks/task-status-action";
import DeleteTaskAction from "@/components/tasks/delete-task-action";

import type {
	Task,
	TaskListResponse,
	TaskStatus,
	TaskPriority,
} from "@/types/task";

const statusOptions = ["All Statuses", "Todo", "In Progress", "Done"];
const priorityOptions = ["All Priorities", "Low", "Medium", "High"];

function statusStyle(status: TaskStatus) {
	switch (status) {
		case "Todo":
			return "bg-slate-100 text-slate-700";
		case "In Progress":
			return "bg-amber-100 text-amber-700";
		case "Done":
			return "bg-emerald-100 text-emerald-700";
	}
}

function priorityStyle(priority: TaskPriority) {
	switch (priority) {
		case "Low":
			return "bg-slate-100 text-slate-600";
		case "Medium":
			return "bg-blue-100 text-blue-700";
		case "High":
			return "bg-red-100 text-red-700";
	}
}

export default function TasksPage() {
	const [tasks, setTasks] = useState<Task[]>([]);
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState("All Statuses");
	const [priority, setPriority] = useState("All Priorities");
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [total, setTotal] = useState(0);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	const [showCreateForm, setShowCreateForm] = useState(false);
	const [editingTask, setEditingTask] = useState<Task | null>(null);

	const fetchTasks = useCallback(async () => {
		try {
			setLoading(true);
			setError("");

			const params = new URLSearchParams({
				page: String(page),
				limit: "10",
			});

			if (search.trim()) {
				params.set("search", search.trim());
			}

			if (status !== "All Statuses") {
				params.set("status", status);
			}

			if (priority !== "All Priorities") {
				params.set("priority", priority);
			}

			const response = await fetch(`/api/tasks?${params.toString()}`);

			if (!response.ok) {
				throw new Error("Unable to load tasks.");
			}

			const data: TaskListResponse = await response.json();

			setTasks(data.tasks);
			setTotal(data.pagination.total);
			setTotalPages(data.pagination.totalPages);
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Something went wrong.",
			);
		} finally {
			setLoading(false);
		}
	}, [page, search, status, priority]);

	useEffect(() => {
		fetchTasks();
	}, [fetchTasks]);

	function updateSearch(value: string) {
		setSearch(value);
		setPage(1);
	}

	function updateStatus(value: string) {
		setStatus(value);
		setPage(1);
	}

	function updatePriority(value: string) {
		setPriority(value);
		setPage(1);
	}

	function clearFilters() {
		setSearch("");
		setStatus("All Statuses");
		setPriority("All Priorities");
		setPage(1);
	}

	function refreshTasks() {
		fetchTasks();
	}

	return (
		<DashboardLayout>
			<section>
				<div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
					<div>
						<p className="text-sm font-medium text-blue-600">
							WORKSPACE
						</p>

						<h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
							All Tasks
						</h1>

						<p className="mt-2 text-sm text-slate-500">
							View, search, and manage all your tasks.
						</p>
					</div>

					<button
						type="button"
						onClick={() => setShowCreateForm(true)}
						className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
					>
						+ Create Task
					</button>
				</div>

				<div className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
					<div className="grid grid-cols-1 gap-3 md:grid-cols-3">
						<input
							type="search"
							value={search}
							onChange={(event) =>
								updateSearch(event.target.value)
							}
							placeholder="Search tasks..."
							className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
						/>

						<select
							value={status}
							onChange={(event) =>
								updateStatus(event.target.value)
							}
							className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
						>
							{statusOptions.map((option) => (
								<option key={option} value={option}>
									{option}
								</option>
							))}
						</select>

						<select
							value={priority}
							onChange={(event) =>
								updatePriority(event.target.value)
							}
							className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
						>
							{priorityOptions.map((option) => (
								<option key={option} value={option}>
									{option}
								</option>
							))}
						</select>
					</div>

					<div className="mt-5 flex items-center justify-between">
						<p className="text-sm text-slate-500">
							{loading ? "Loading..." : `${total} task(s) found`}
						</p>

						<button
							type="button"
							onClick={clearFilters}
							className="text-sm font-medium text-blue-600 hover:text-blue-800"
						>
							Clear filters
						</button>
					</div>

					<div className="mt-4 overflow-x-auto">
						<table className="w-full min-w-[850px] text-left text-sm">
							<thead>
								<tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
									<th className="pb-3 font-medium">Task</th>
									<th className="pb-3 font-medium">
										Priority
									</th>
									<th className="pb-3 font-medium">Status</th>
									<th className="pb-3 font-medium">
										Created
									</th>
									<th className="pb-3 font-medium">
										Actions
									</th>
								</tr>
							</thead>

							<tbody>
								{!loading &&
									!error &&
									tasks.map((task) => (
										<tr
											key={task.id}
											className="border-b border-slate-100 last:border-0"
										>
											<td className="py-4 pr-4">
												<Link
													href={`/tasks/${task.id}`}
													className="font-semibold text-slate-900 transition hover:text-blue-600 hover:underline"
												>
													{task.title}
												</Link>

												<p className="mt-1 max-w-xs truncate text-xs text-slate-500">
													{task.description ||
														"No description"}
												</p>
											</td>

											<td className="py-4">
												<span
													className={`rounded-full px-2.5 py-1 text-xs font-medium ${priorityStyle(task.priority)}`}
												>
													{task.priority}
												</span>
											</td>

											<td className="py-4">
												<span
													className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle(task.status)}`}
												>
													{task.status}
												</span>
											</td>

											<td className="py-4 text-slate-500">
												{new Date(
													task.createdAt,
												).toLocaleDateString()}
											</td>

											<td className="py-4">
												<div className="flex flex-col items-start gap-2">
													<Link
														href={`/tasks/${task.id}`}
														className="text-xs font-semibold text-slate-600 hover:text-blue-700"
													>
														View Details
													</Link>

													<button
														type="button"
														onClick={() =>
															setEditingTask(task)
														}
														className="text-xs font-semibold text-blue-600 hover:text-blue-800"
													>
														Edit
													</button>

													<TaskStatusAction
														task={task}
														onUpdated={refreshTasks}
													/>

													<DeleteTaskAction
														taskId={task.id}
														taskTitle={task.title}
														onDeleted={refreshTasks}
													/>
												</div>
											</td>
										</tr>
									))}
							</tbody>
						</table>
					</div>

					{loading && (
						<p className="py-12 text-center text-sm text-slate-500">
							Loading tasks...
						</p>
					)}

					{error && (
						<p className="py-12 text-center text-sm text-red-600">
							{error}
						</p>
					)}

					{!loading && !error && tasks.length === 0 && (
						<div className="py-12 text-center">
							<p className="font-medium text-slate-800">
								No tasks found
							</p>

							<p className="mt-1 text-sm text-slate-500">
								Try changing your search or filters.
							</p>
						</div>
					)}

					<div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
						<p className="text-sm text-slate-500">
							Page {page} of {totalPages}
						</p>

						<div className="flex gap-2">
							<button
								type="button"
								disabled={page <= 1 || loading}
								onClick={() =>
									setPage((current) => current - 1)
								}
								className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
							>
								Previous
							</button>

							<button
								type="button"
								disabled={page >= totalPages || loading}
								onClick={() =>
									setPage((current) => current + 1)
								}
								className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
							>
								Next
							</button>
						</div>
					</div>
				</div>
			</section>

			{showCreateForm && (
				<CreateTaskForm
					onCancel={() => setShowCreateForm(false)}
					onCreated={() => {
						setShowCreateForm(false);
						setPage(1);
						fetchTasks();
					}}
				/>
			)}

			{editingTask && (
				<EditTaskForm
					task={editingTask}
					onCancel={() => setEditingTask(null)}
					onUpdated={() => {
						setEditingTask(null);
						fetchTasks();
					}}
				/>
			)}
		</DashboardLayout>
	);
}
