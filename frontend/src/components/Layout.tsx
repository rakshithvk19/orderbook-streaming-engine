import { Link, useLocation } from "wouter";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export const Layout = ({ children }: Props) => {
  const [location] = useLocation();
  const isActive = (path: string) => location === path;

  return (
    <div className="min-h-screen bg-slate-950">
      <nav className="bg-slate-900 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <h1 className="text-white font-bold text-xl">Orderbook Engine</h1>
              <div className="flex gap-4">
                <Link href="/">
                  <span
                    className={`px-4 py-2 rounded-lg transition cursor-pointer ${
                      isActive("/")
                        ? "bg-blue-600 text-white"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    Order Book
                  </span>
                </Link>
                <Link href="/architecture">
                  <span
                    className={`px-4 py-2 rounded-lg transition cursor-pointer ${
                      isActive("/architecture")
                        ? "bg-blue-600 text-white"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    Architecture
                  </span>
                </Link>
                <Link href="/config">
                  <span
                    className={`px-4 py-2 rounded-lg transition cursor-pointer ${
                      isActive("/config")
                        ? "bg-blue-600 text-white"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    Configuration
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
};
