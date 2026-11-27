import Link from "next/link";

const navigation = [
	{ label: "Overview", href: "/", icon: "◫" },
	{ label: "All Tasks", href: "/tasks", icon: "☷" },
];

export default function Sidebar() {
	return (
		<aside className="flex w-full flex-col border-b border-slate-200 bg-white px-5 py-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
			<Link href="/" className="mb-8 flex items-center gap-3">
				<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
					F
				</div>
				<div>
					<h1 className="text-lg font-bold tracking-tight text-slate-900">
						FlowBoard
					</h1>
					<p className="text-xs text-slate-500">Workflow Manager</p>
				</div>
			</Link>

			<p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
				Workspace
			</p>

			<nav className="flex gap-2 md:flex-col">
				{navigation.map((item) => (
					<Link
						key={item.href}
						href={item.href}
						className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
							item.href === "/"
								? "bg-blue-50 text-blue-700"
								: "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
						}`}
					>
						<span className="text-lg">{item.icon}</span>
						{item.label}
					</Link>
				))}
			</nav>

			<div className="mt-auto hidden rounded-xl bg-slate-50 p-4 md:block">
				<p className="text-sm font-semibold text-slate-800">
					Stay organized
				</p>
				<p className="mt-1 text-xs leading-5 text-slate-500">
					Manage your tasks and track your workflow in one place.
				</p>
			</div>
		</aside>
	);
}
