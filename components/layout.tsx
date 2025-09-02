"use client"

import { Outlet } from "react-router-dom"
import { Header } from "./header"
import { BalanceDisplay } from "./balance-display"

export function Layout() {
  return (
    <div className="min-h-screen gradient-bg">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <BalanceDisplay />
          <div className="card-gradient rounded-xl p-8 border border-border">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  )
}
