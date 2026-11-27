"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Task, TaskListResponse } from "@/types/task";

export default function TaskOverview() {
	const [tasks, setTasks] = useState<Task[]>([]);
	const [total, setTotal] = useState(0);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		async function fetchOverview() {
			try {
				setLoading(true);
				setError("");

				const response = await fetch("/api/tasks?limit=100");

				if (!response.ok) {
					throw new Error("Unable to load dashboard statistics.");
				}

				const data: TaskListResponse = await response.json();

				setTasks(data.tasks);
				setTotal(data.pagination.total);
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

		fetchOverview();
	}, []);

	const todoCount = tasks.filter((task) => task.status === "Todo").length;
	const inProgressCount = tasks.filter(
		(task) => task.status === "In Progress",
	).length;
	const doneCount = tasks.filter((task) => task.status === "Done").length;

	const highCount = tasks.filter((task) => task.priority === "High").length;
	const mediumCount = tasks.filter(
		(task) => task.priority === "Medium",
	).length;
	const lowCount = tasks.filter((task) => task.priority === "Low").length;

	const completionPercentage =
		total > 0 ? Math.round((doneCount / total) * 100) : 0;

	const recentTasks = [...tasks]
		.sort(
			(a, b) =>
				new Date(b.createdAt).getTime() -
				new Date(a.createdAt).getTime(),
		)
		.slice(0, 5);

	const stats = [
		{
			label: "Total Tasks",
			value: total,
			color: "text-slate-900",
			background: "bg-slate-100",
			symbol: "▤",
		},
		{
			label: "To Do",
			value: todoCount,
			color: "text-slate-700",
			background: "bg-slate-100",
			symbol: "○",
		},
		{
			label: "In Progress",
			value: inProgressCount,
			color: "text-blue-700",
			background: "bg-blue-50",
			symbol: "◷",
		},
		{
			label: "Completed",
			value: doneCount,
			color: "text-emerald-700",
			background: "bg-emerald-50",
			symbol: "✓",
		},
	];

	if (loading) {
		return (
			<div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
				Loading dashboard...
			</div>
		);
	}

	if (error) {
		return (
			<div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-600">
				{error}
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Statistics */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
				{stats.map((stat) => (
					<div
						key={stat.label}
						className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
					>
						<div className="flex items-center justify-between">
							<p className="text-sm font-medium text-slate-500">
								{stat.label}
							</p>

							<span
								className={`flex h-10 w-10 items-center justify-center rounded-lg text-lg ${stat.background} ${stat.color}`}
							>
								{stat.symbol}
							</span>
						</div>

						<p className={`mt-4 text-3xl font-bold ${stat.color}`}>
							{stat.value}
						</p>
					</div>
				))}
			</div>

			{/* Completion and Priority */}
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				<div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
					<h2 className="text-lg font-semibold text-slate-900">
						Overall Progress
					</h2>

					<div className="mt-5 flex items-end justify-between">
						<p className="text-3xl font-bold text-slate-900">
							{completionPercentage}%
						</p>

						<p className="text-sm text-slate-500">
							{doneCount} of {total} tasks completed
						</p>
					</div>

					<div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
						<div
							className="h-full rounded-full bg-emerald-500 transition-all"
							style={{ width: `${completionPercentage}%` }}
						/>
					</div>

					<p className="mt-3 text-xs text-slate-500">
						Completion progress based on available task records.
					</p>
				</div>

				<div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
					<h2 className="text-lg font-semibold text-slate-900">
						Priority Distribution
					</h2>

					<div className="mt-5 space-y-4">
						{[
							{
								label: "High",
								count: highCount,
								color: "bg-red-500",
							},
							{
								label: "Medium",
								count: mediumCount,
								color: "bg-blue-500",
							},
							{
								label: "Low",
								count: lowCount,
								color: "bg-slate-400",
							},
						].map((item) => (
							<div key={item.label}>
								<div className="mb-2 flex justify-between text-sm">
									<span className="font-medium text-slate-700">
										{item.label}
									</span>
									<span className="text-slate-500">
										{item.count}
									</span>
								</div>

								<div className="h-2 overflow-hidden rounded-full bg-slate-100">
									<div
										className={`h-full rounded-full ${item.color}`}
										style={{
											width: `${
												tasks.length > 0
													? (item.count /
															tasks.length) *
														100
													: 0
											}%`,
										}}
									/>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>

			{/* Recent Tasks */}
			<div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
				<div className="flex items-center justify-between">
					<div>
						<h2 className="text-lg font-semibold text-slate-900">
							Recent Tasks
						</h2>
						<p className="mt-1 text-sm text-slate-500">
							Your latest task activity.
						</p>
					</div>

					<Link
						href="/tasks"
						className="text-sm font-semibold text-blue-600 hover:text-blue-800"
					>
						View All →
					</Link>
				</div>

				{recentTasks.length === 0 ? (
					<div className="py-10 text-center">
						<p className="font-medium text-slate-800">
							No tasks yet
						</p>
						<p className="mt-1 text-sm text-slate-500">
							Create your first task to get started.
						</p>
					</div>
				) : (
					<div className="mt-5 overflow-x-auto">
						<table className="w-full min-w-[550px] text-left text-sm">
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
								</tr>
							</thead>

							<tbody>
								{recentTasks.map((task) => (
									<tr
										key={task.id}
										className="border-b border-slate-100 last:border-0"
									>
										<td className="py-4 pr-4">
											<Link
												href={`/tasks/${task.id}`}
												className="font-semibold text-slate-800 hover:text-blue-600 hover:underline"
											>
												{task.title}
											</Link>
										</td>

										<td className="py-4 text-slate-600">
											{task.priority}
										</td>

										<td className="py-4 text-slate-600">
											{task.status}
										</td>

										<td className="py-4 text-slate-500">
											{new Date(
												task.createdAt,
											).toLocaleDateString()}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</div>
		</div>
	);
}
