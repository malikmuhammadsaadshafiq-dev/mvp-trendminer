'use client'

import { cn } from '@/lib/utils'
import { LayoutDashboard, Home, Settings, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'

interface SidebarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  collapsed: boolean
  setCollapsed: (v: boolean) => void
}

const navItems = [
  { id: 'home', label: 'Feed', icon: Home },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function Sidebar({ activeTab, setActiveTab, collapsed, setCollapsed }: SidebarProps) {
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen bg-bg-raised border-r border-border-default flex flex-col transition-all duration-150 z-50',
        collapsed ? 'w-12' : 'w-56'
      )}
    >
      <div className="h-12 flex items-center px-3 border-b border-border-default">
        <Sparkles className="w-5 h-5 text-accent flex-shrink-0" />
        {!collapsed && (
          <span className="ml-2 font-semibold text-base tracking-tight">TrendMiner</span>
        )}
      </div>
      
      <nav className="flex-1 py-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                'w-full flex items-center px-3 py-2 text-sm interactive',
                isActive 
                  ? 'text-accent bg-accent/10' 
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span className="ml-3">{item.label}</span>}
            </button>
          )
        })}
      </nav>
      
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="h-12 flex items-center justify-center border-t border-border-default text-text-secondary hover:text-text-primary interactive"
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </aside>
  )
}