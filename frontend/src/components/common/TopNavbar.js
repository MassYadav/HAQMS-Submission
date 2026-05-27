"use client"

import { Menu, Search, Bell, User } from "lucide-react"
import ThemeToggle from "./ThemeToggle"
import { useAuth } from "@/context/AuthContext"

export default function TopNavbar() {
  const { user } = useAuth()

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left side */}
          <div className="flex items-center gap-4">
            <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400">
              <Search className="h-5 w-5" />
            </button>
            
            <ThemeToggle />

            <div className="relative">
              <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400">
                <Bell className="h-5 w-5" />
              </button>
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-teal-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-950">
                3
              </span>
            </div>

            <div className="ml-2 flex items-center gap-2">
              <div className="h-9 w-9 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center border border-teal-200 dark:border-teal-800 overflow-hidden">
                <span className="text-sm font-bold text-teal-700 dark:text-teal-400 uppercase">
                  {user?.name?.substring(0, 2) || "DR"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
