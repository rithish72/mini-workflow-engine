import type { ReactNode } from "react";
import Sidebar from "./sidebar";
import Header from "./header";

export default function DashboardLayout({ children }: { children: ReactNode }) {
	return (
		<div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
			<Sidebar />

			<div className="flex min-w-0 flex-1 flex-col">
				<Header />

				<main className="flex-1 px-5 py-6 sm:px-8 sm:py-8">
					{children}
				</main>
			</div>
		</div>
	);
}
