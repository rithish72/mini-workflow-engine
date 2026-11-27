import DashboardLayout from "@/components/layout/dashboard-layout";
import TaskOverview from "@/components/tasks/task-overview";

export default function Home() {
	return (
		<DashboardLayout>
			<section>
				<div>
					<p className="text-sm font-medium text-blue-600">
						WORKSPACE OVERVIEW
					</p>

					<h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
						Welcome to FlowBoard
					</h1>

					<p className="mt-2 text-sm text-slate-500">
						Track your tasks, manage priorities, and keep your work
						moving.
					</p>
				</div>

				<TaskOverview />
			</section>
		</DashboardLayout>
	);
}
