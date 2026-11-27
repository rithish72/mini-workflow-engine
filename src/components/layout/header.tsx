export default function Header() {
	return (
		<header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
			<div>
				<p className="text-sm text-slate-500">Workspace / Overview</p>
				<h2 className="mt-1 text-xl font-semibold text-slate-900">
					Dashboard
				</h2>
			</div>

			<div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
				U
			</div>
		</header>
	);
}
