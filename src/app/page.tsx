'use client'

import { useState, useEffect, useMemo } from 'react'
import { Sidebar } from '@/components/Sidebar'
import { TrendCard } from '@/components/TrendCard'
import { Toast } from '@/components/Toast'
import { askAI } from '@/lib/ai'
import { 
  Search, Plus, Download, Moon, Sun, User, 
  TrendingUp, MessageSquare, Hash, Activity,
  Filter, ChevronDown, Sparkles
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface Trend {
  id: string
  title: string
  description: string
  source: 'X' | 'Reddit'
  sentiment: 'negative' | 'neutral' | 'positive'
  date: string
  keywords: string[]
  volume: number
  isAnalyzing?: boolean
  aiInsight?: string
}

const initialTrends: Trend[] = [
  {
    id: '1',
    title: 'Cannot export Notion databases to Excel without formatting issues',
    description: 'Users report that exporting tables from Notion to Excel results in broken formatting, merged cells not transferring properly, and date formats getting corrupted. This is blocking enterprise workflows.',
    source: 'X',
    sentiment: 'negative',
    date: '2024-03-15',
    keywords: ['notion', 'export', 'excel', 'enterprise'],
    volume: 234
  },
  {
    id: '2',
    title: 'Reddit API pricing killed my third-party app',
    description: 'Developer explains how the new Reddit API pricing structure made it impossible to maintain their popular mobile client. Looking for alternative platforms to build on.',
    source: 'Reddit',
    sentiment: 'negative',
    date: '2024-03-14',
    keywords: ['reddit', 'api', 'pricing', 'developer'],
    volume: 892
  },
  {
    id: '3',
    title: 'Need GDPR-compliant analytics without the complexity of Google Analytics 4',
    description: 'Small SaaS founders looking for simple privacy-focused analytics that do not require a privacy policy rewrite every month. Current solutions are either too complex or too expensive.',
    source: 'X',
    sentiment: 'neutral',
    date: '2024-03-13',
    keywords: ['gdpr', 'analytics', 'privacy', 'saas'],
    volume: 156
  },
  {
    id: '4',
    title: 'Stripe invoices confuse B2B customers who need PO numbers',
    description: 'SaaS founders report that enterprise customers struggle with Stripe invoices because they lack purchase order number fields and custom billing terms. Causing payment delays.',
    source: 'Reddit',
    sentiment: 'negative',
    date: '2024-03-12',
    keywords: ['stripe', 'invoices', 'b2b', 'enterprise'],
    volume: 445
  },
  {
    id: '5',
    title: 'Looking for automated competitor price tracking tool',
    description: 'E-commerce operators need a simple way to track competitor pricing changes without building custom scrapers. Existing solutions are enterprise-focused and cost thousands.',
    source: 'X',
    sentiment: 'neutral',
    date: '2024-03-11',
    keywords: ['competitors', 'pricing', 'automation', 'ecommerce'],
    volume: 123
  },
  {
    id: '6',
    title: 'Zapier pricing is prohibitive for simple two-step automations',
    description: 'Indie hackers frustrated that Zapier charges premium prices for basic webhooks and simple data transfers. Looking for open source alternatives with fair pricing.',
    source: 'Reddit',
    sentiment: 'negative',
    date: '2024-03-10',
    keywords: ['zapier', 'pricing', 'automation', 'indie'],
    volume: 678
  },
  {
    id: '7',
    title: 'Cannot find a good open-source alternative to Intercom',
    description: 'Developers need self-hosted customer support chat solutions. Current open source options lack modern UI or require complex infrastructure setup.',
    source: 'X',
    sentiment: 'negative',
    date: '2024-03-09',
    keywords: ['intercom', 'opensource', 'support', 'chat'],
    volume: 334
  },
  {
    id: '8',
    title: 'Google Analytics 4 is a nightmare for small website owners',
    description: 'Users report that GA4 is overly complex for simple traffic monitoring. The interface is confusing and basic reports require complicated configuration.',
    source: 'Reddit',
    sentiment: 'negative',
    date: '2024-03-08',
    keywords: ['ga4', 'analytics', 'complexity', 'small-business'],
    volume: 1023
  },
  {
    id: '9',
    title: 'Authentication implementation should not require a PhD in cryptography',
    description: 'Solo developers express frustration with modern auth requirements. OAuth2 flows are complex, and passwordless options have poor documentation.',
    source: 'X',
    sentiment: 'negative',
    date: '2024-03-07',
    keywords: ['auth', 'developer', 'complexity', 'oauth'],
    volume: 567
  },
  {
    id: '10',
    title: 'AWS billing is impossible to predict for startups',
    description: 'Founders share stories of surprise AWS bills. The pricing calculator is inaccurate and cost alerts come too late. Need better budgeting tools.',
    source: 'Reddit',
    sentiment: 'negative',
    date: '2024-03-06',
    keywords: ['aws', 'billing', 'costs', 'startups'],
    volume: 789
  },
  {
    id: '11',
    title: 'Linear is great but the mobile app lacks offline support',
    description: 'Product teams need project management that works on mobile devices without internet. Linear mobile requires constant connectivity.',
    source: 'X',
    sentiment: 'neutral',
    date: '2024-03-05',
    keywords: ['linear', 'mobile', 'project-management', 'offline'],
    volume: 234
  },
  {
    id: '12',
    title: 'Slack threads are where important information goes to die',
    description: 'Teams struggling with knowledge management in Slack. Decisions made in threads get lost, and search does not surface them effectively.',
    source: 'Reddit',
    sentiment: 'negative',
    date: '2024-03-04',
    keywords: ['slack', 'threads', 'knowledge', 'search'],
    volume: 445
  },
  {
    id: '13',
    title: 'Integrating Stripe webhooks is unnecessarily complex',
    description: 'Developers report spending days debugging webhook signature verification. The documentation is scattered and examples are outdated.',
    source: 'X',
    sentiment: 'negative',
    date: '2024-03-03',
    keywords: ['stripe', 'webhooks', 'integration', 'developer'],
    volume: 556
  },
  {
    id: '14',
    title: 'Looking for a simple database GUI that is not phpMyAdmin',
    description: 'Developers want modern database management tools with clean UI. Current options are either too enterprise-heavy or look dated.',
    source: 'Reddit',
    sentiment: 'neutral',
    date: '2024-03-02',
    keywords: ['database', 'gui', 'developer', 'tools'],
    volume: 334
  },
  {
    id: '15',
    title: 'Email verification services are too expensive for small apps',
    description: 'Indie developers need affordable email validation APIs. Current providers charge per verification which adds up quickly for growing user bases.',
    source: 'X',
    sentiment: 'negative',
    date: '2024-03-01',
    keywords: ['email', 'verification', 'pricing', 'indie'],
    volume: 223
  }
]

export default function Home() {
  const [activeTab, setActiveTab] = useState('home')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [trends, setTrends] = useState<Trend[]>(initialTrends)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'date' | 'volume' | 'sentiment'>('date')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null)
  const [darkMode, setDarkMode] = useState(true)
  const [userName, setUserName] = useState('Alex Chen')
  const [showAddModal, setShowAddModal] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  
  const [newTrend, setNewTrend] = useState({
    title: '',
    description: '',
    source: 'X' as 'X' | 'Reddit',
    sentiment: 'negative' as 'negative' | 'neutral' | 'positive',
    keywords: ''
  })

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const saved = localStorage.getItem('trendminer-trends')
    if (saved) {
      try {
        setTrends(JSON.parse(saved))
      } catch {}
    }
    const savedDark = localStorage.getItem('trendminer-darkmode')
    if (savedDark !== null) setDarkMode(savedDark === 'true')
    const savedName = localStorage.getItem('trendminer-username')
    if (savedName) setUserName(savedName)
  }, [])

  useEffect(() => {
    localStorage.setItem('trendminer-trends', JSON.stringify(trends))
  }, [trends])

  useEffect(() => {
    localStorage.setItem('trendminer-darkmode', String(darkMode))
    document.documentElement.classList.toggle('dark', darkMode)
    document.documentElement.classList.toggle('light', !darkMode)
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('trendminer-username', userName)
  }, [userName])

  const filteredTrends = useMemo(() => {
    let filtered = trends.filter(t => 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    
    filtered.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.date).getTime() - new Date(a.date).getTime()
      if (sortBy === 'volume') return b.volume - a.volume
      if (sortBy === 'sentiment') {
        const order = { negative: 0, neutral: 1, positive: 2 }
        return order[a.sentiment] - order[b.sentiment]
      }
      return 0
    })
    
    return filtered
  }, [trends, searchQuery, sortBy])

  const stats = useMemo(() => {
    const total = trends.length
    const negative = trends.filter(t => t.sentiment === 'negative').length
    const xCount = trends.filter(t => t.source === 'X').length
    const redditCount = trends.filter(t => t.source === 'Reddit').length
    const avgVolume = Math.round(trends.reduce((acc, t) => acc + t.volume, 0) / total)
    return { total, negative, xCount, redditCount, avgVolume }
  }, [trends])

  const handleDelete = (id: string) => {
    setDeletingId(id)
    setTimeout(() => {
      setTrends(prev => prev.filter(t => t.id !== id))
      setDeletingId(null)
      setToast({ message: 'Trend removed from monitoring', type: 'success' })
    }, 150)
  }

  const handleAnalyze = async (id: string) => {
    setTrends(prev => prev.map(t => t.id === id ? { ...t, isAnalyzing: true } : t))
    try {
      const trend = trends.find(t => t.id === id)
      if (!trend) return
      const insight = await askAI(
        `Analyze this startup pain point and suggest a potential solution: "${trend.title}". Description: ${trend.description}`,
        'You are a startup advisor. Provide a brief 1-sentence insight about the business opportunity here.'
      )
      setTrends(prev => prev.map(t => t.id === id ? { ...t, isAnalyzing: false, aiInsight: insight } : t))
    } catch {
      setTrends(prev => prev.map(t => t.id === id ? { ...t, isAnalyzing: false } : t))
      setToast({ message: 'AI analysis failed', type: 'error' })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const errors: Record<string, string> = {}
    if (!newTrend.title.trim()) errors.title = 'Title is required'
    if (!newTrend.description.trim()) errors.description = 'Description is required'
    if (!newTrend.keywords.trim()) errors.keywords = 'At least one keyword is required'
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    const trend: Trend = {
      id: Date.now().toString(),
      title: newTrend.title,
      description: newTrend.description,
      source: newTrend.source,
      sentiment: newTrend.sentiment,
      date: new Date().toISOString().split('T')[0],
      keywords: newTrend.keywords.split(',').map(k => k.trim()),
      volume: Math.floor(Math.random() * 500) + 50
    }
    
    setTrends(prev => [trend, ...prev])
    setShowAddModal(false)
    setNewTrend({ title: '', description: '', source: 'X', sentiment: 'negative', keywords: '' })
    setFormErrors({})
    setToast({ message: 'New trend added to dashboard', type: 'success' })
  }

  const exportData = () => {
    const data = JSON.stringify(trends, null, 2)
    navigator.clipboard.writeText(data)
    setToast({ message: 'Data copied to clipboard', type: 'success' })
  }

  const topKeywords = useMemo(() => {
    const counts: Record<string, number> = {}
    trends.forEach(t => {
      t.keywords.forEach(k => {
        counts[k] = (counts[k] || 0) + t.volume
      })
    })
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
  }, [trends])

  return (
    <div className="min-h-screen bg-bg-base">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />
      
      <div className={cn('transition-all duration-150', sidebarCollapsed ? 'ml-12' : 'ml-56')}>
        <header className="sticky top-0 z-40 h-12 bg-bg-raised/80 backdrop-blur border-b border-border-default flex items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <h1 className="text-sm font-semibold tracking-tight">
              {activeTab === 'home' && 'Trend Feed'}
              {activeTab === 'dashboard' && 'Analytics Dashboard'}
              {activeTab === 'settings' && 'Settings'}
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            {activeTab === 'home' && (
              <>
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-tertiary" />
                  <input
                    type="text"
                    placeholder="Search trends..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-8 w-64 pl-8 pr-3 text-xs bg-bg-base border border-border-default rounded-md focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                  />
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="h-8 px-3 bg-accent text-white text-xs font-medium rounded-md hover:bg-accent-hover interactive flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Trend
                </button>
              </>
            )}
            <div className="w-px h-4 bg-border-default" />
            <span className="text-xs text-text-secondary">{userName}</span>
          </div>
        </header>

        <main className="max-w-content mx-auto p-6">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-40 bg-bg-raised rounded-lg skeleton" />
              ))}
            </div>
          ) : activeTab === 'home' ? (
            <>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2 text-xs text-text-secondary">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-transparent border-none text-text-primary font-medium focus:outline-none cursor-pointer"
                  >
                    <option value="date">Date</option>
                    <option value="volume">Volume</option>
                    <option value="sentiment">Sentiment</option>
                  </select>
                  <ChevronDown className="w-3 h-3" />
                </div>
                <span className="text-xs text-text-tertiary">
                  {filteredTrends.length} trends found
                </span>
              </div>

              {filteredTrends.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="w-12 h-12 rounded-full bg-bg-raised flex items-center justify-center mb-4">
                    <Search className="w-5 h-5 text-text-tertiary" />
                  </div>
                  <h3 className="text-sm font-medium text-text-primary mb-1">No trends found</h3>
                  <p className="text-xs text-text-secondary mb-4">Try adjusting your search or add a new trend</p>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="h-8 px-4 bg-accent text-white text-xs font-medium rounded-md hover:bg-accent-hover interactive"
                  >
                    Add your first trend
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTrends.map((trend) => (
                    <TrendCard
                      key={trend.id}
                      trend={trend}
                      onDelete={handleDelete}
                      onAnalyze={handleAnalyze}
                      isDeleting={deletingId === trend.id}
                    />
                  ))}
                </div>
              )}
            </>
          ) : activeTab === 'dashboard' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                  <div className="flex items-center gap-2 text-text-secondary mb-2">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-xs">Total Trends</span>
                  </div>
                  <div className="text-2xl font-semibold text-text-primary font-tabular">{stats.total}</div>
                </div>
                <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                  <div className="flex items-center gap-2 text-text-secondary mb-2">
                    <MessageSquare className="w-4 h-4" />
                    <span className="text-xs">Pain Points</span>
                  </div>
                  <div className="text-2xl font-semibold text-error font-tabular">{stats.negative}</div>
                </div>
                <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                  <div className="flex items-center gap-2 text-text-secondary mb-2">
                    <Activity className="w-4 h-4" />
                    <span className="text-xs">Avg Volume</span>
                  </div>
                  <div className="text-2xl font-semibold text-text-primary font-tabular">{stats.avgVolume.toLocaleString()}</div>
                </div>
                <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                  <div className="flex items-center gap-2 text-text-secondary mb-2">
                    <Hash className="w-4 h-4" />
                    <span className="text-xs">Sources</span>
                  </div>
                  <div className="text-2xl font-semibold text-text-primary font-tabular">
                    {stats.xCount}/{stats.redditCount}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                  <h3 className="text-sm font-medium text-text-primary mb-4">Top Keywords by Volume</h3>
                  <div className="space-y-3">
                    {topKeywords.map(([kw, count]) => (
                      <div key={kw} className="flex items-center justify-between">
                        <span className="text-xs text-text-secondary">#{kw}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 h-1.5 bg-bg-base rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-accent rounded-full"
                              style={{ width: `${(count / topKeywords[0][1]) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs text-text-tertiary font-tabular w-12 text-right">{count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                  <h3 className="text-sm font-medium text-text-primary mb-4">Sentiment Distribution</h3>
                  <div className="space-y-3">
                    {['negative', 'neutral', 'positive'].map((sent) => {
                      const count = trends.filter(t => t.sentiment === sent).length
                      const pct = stats.total > 0 ? (count / stats.total) * 100 : 0
                      return (
                        <div key={sent} className="flex items-center justify-between">
                          <span className={cn(
                            'text-xs capitalize',
                            sent === 'negative' ? 'text-error' : sent === 'positive' ? 'text-success' : 'text-warning'
                          )}>{sent}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-32 h-1.5 bg-bg-base rounded-full overflow-hidden">
                              <div 
                                className={cn(
                                  'h-full rounded-full',
                                  sent === 'negative' ? 'bg-error' : sent === 'positive' ? 'bg-success' : 'bg-warning'
                                )}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-xs text-text-tertiary font-tabular w-8 text-right">{Math.round(pct)}%</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <h3 className="text-sm font-medium text-text-primary mb-4">Recent Activity</h3>
                <div className="space-y-2">
                  {trends.slice(0, 5).map((t) => (
                    <div key={t.id} className="flex items-center justify-between py-2 border-b border-border-default last:border-0">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'w-2 h-2 rounded-full',
                          t.sentiment === 'negative' ? 'bg-error' : t.sentiment === 'positive' ? 'bg-success' : 'bg-warning'
                        )} />
                        <span className="text-xs text-text-secondary truncate max-w-md">{t.title}</span>
                      </div>
                      <span className="text-xs text-text-tertiary font-tabular">{t.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl space-y-6">
              <div className="bg-bg-raised border border-border-default rounded-lg p-6">
                <h3 className="text-sm font-medium text-text-primary mb-6 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Profile Settings
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">Display Name</label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full h-8 px-3 text-xs bg-bg-base border border-border-default rounded-md focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between py-3 border-t border-border-default">
                    <div className="flex items-center gap-3">
                      {darkMode ? <Moon className="w-4 h-4 text-text-secondary" /> : <Sun className="w-4 h-4 text-text-secondary" />}
                      <div>
                        <div className="text-sm text-text-primary">Dark Mode</div>
                        <div className="text-xs text-text-tertiary">Toggle between light and dark themes</div>
                      </div>
                    </div>
                    <button
                      onClick={() => setDarkMode(!darkMode)}
                      className={cn(
                        'w-11 h-6 rounded-full transition-colors relative',
                        darkMode ? 'bg-accent' : 'bg-bg-overlay'
                      )}
                    >
                      <div className={cn(
                        'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                        darkMode ? 'left-6' : 'left-1'
                      )} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-bg-raised border border-border-default rounded-lg p-6">
                <h3 className="text-sm font-medium text-text-primary mb-4 flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Data Export
                </h3>
                <p className="text-xs text-text-secondary mb-4">Export all your trend data as JSON for backup or integration with other tools.</p>
                <button
                  onClick={exportData}
                  className="h-8 px-4 bg-bg-base border border-border-default text-text-primary text-xs font-medium rounded-md hover:bg-bg-hover hover:border-border-strong interactive flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  Copy to Clipboard
                </button>
              </div>

              <div className="bg-bg-raised border border-border-default rounded-lg p-6">
                <h3 className="text-sm font-medium text-text-primary mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  AI Integration
                </h3>
                <p className="text-xs text-text-secondary">Powered by Kimi K2.5 via NVIDIA API. Configure your API key in environment variables.</p>
              </div>
            </div>
          )}
        </main>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-bg-raised border border-border-default rounded-lg w-full max-w-lg mx-4 shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-border-default">
              <h3 className="text-sm font-semibold text-text-primary">Add New Trend</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-text-tertiary hover:text-text-primary"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Title</label>
                <input
                  type="text"
                  value={newTrend.title}
                  onChange={(e) => setNewTrend({...newTrend, title: e.target.value})}
                  placeholder="e.g., Users frustrated with complex onboarding"
                  className={cn(
                    'w-full h-8 px-3 text-xs bg-bg-base border rounded-md focus:outline-none',
                    formErrors.title ? 'border-error focus:ring-1 focus:ring-error/15' : 'border-border-default focus:border-accent focus:ring-1 focus:ring-accent/15'
                  )}
                />
                {formErrors.title && <span className="text-xs text-error mt-1">{formErrors.title}</span>}
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Description</label>
                <textarea
                  value={newTrend.description}
                  onChange={(e) => setNewTrend({...newTrend, description: e.target.value})}
                  placeholder="Describe the pain point in detail..."
                  rows={3}
                  className={cn(
                    'w-full px-3 py-2 text-xs bg-bg-base border rounded-md focus:outline-none resize-none',
                    formErrors.description ? 'border-error focus:ring-1 focus:ring-error/15' : 'border-border-default focus:border-accent focus:ring-1 focus:ring-accent/15'
                  )}
                />
                {formErrors.description && <span className="text-xs text-error mt-1">{formErrors.description}</span>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Source</label>
                  <select
                    value={newTrend.source}
                    onChange={(e) => setNewTrend({...newTrend, source: e.target.value as 'X' | 'Reddit'})}
                    className="w-full h-8 px-2 text-xs bg-bg-base border border-border-default rounded-md focus:border-accent outline-none"
                  >
                    <option value="X">X (Twitter)</option>
                    <option value="Reddit">Reddit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Sentiment</label>
                  <select
                    value={newTrend.sentiment}
                    onChange={(e) => setNewTrend({...newTrend, sentiment: e.target.value as any})}
                    className="w-full h-8 px-2 text-xs bg-bg-base border border-border-default rounded-md focus:border-accent outline-none"
                  >
                    <option value="negative">Negative</option>
                    <option value="neutral">Neutral</option>
                    <option value="positive">Positive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Keywords (comma separated)</label>
                <input
                  type="text"
                  value={newTrend.keywords}
                  onChange={(e) => setNewTrend({...newTrend, keywords: e.target.value})}
                  placeholder="e.g., onboarding, ux, frustration"
                  className={cn(
                    'w-full h-8 px-3 text-xs bg-bg-base border rounded-md focus:outline-none',
                    formErrors.keywords ? 'border-error focus:ring-1 focus:ring-error/15' : 'border-border-default focus:border-accent focus:ring-1 focus:ring-accent/15'
                  )}
                />
                {formErrors.keywords && <span className="text-xs text-error mt-1">{formErrors.keywords}</span>}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="h-8 px-4 text-xs font-medium text-text-secondary hover:text-text-primary interactive"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 bg-accent text-white text-xs font-medium rounded-md hover:bg-accent-hover interactive"
                >
                  Add Trend
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  )
}