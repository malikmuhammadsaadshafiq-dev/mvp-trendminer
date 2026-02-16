'use client'

import { cn } from '@/lib/utils'
import { Trend } from '@/app/page'
import { X, MessageSquare, Trash2, Brain, Loader2 } from 'lucide-react'
import { useState } from 'react'

interface TrendCardProps {
  trend: Trend
  onDelete: (id: string) => void
  onAnalyze: (id: string) => void
  isDeleting: boolean
}

const sentimentColors = {
  negative: 'text-error bg-error/10',
  neutral: 'text-warning bg-warning/10',
  positive: 'text-success bg-success/10',
}

export function TrendCard({ trend, onDelete, onAnalyze, isDeleting }: TrendCardProps) {
  const [showActions, setShowActions] = useState(false)
  
  return (
    <div
      className={cn(
        'group bg-bg-raised border border-border-default rounded-lg p-4 interactive',
        isDeleting && 'fade-out'
      )}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {trend.source === 'X' ? (
            <X className="w-4 h-4 text-text-secondary" />
          ) : (
            <MessageSquare className="w-4 h-4 text-text-secondary" />
          )}
          <span className="text-2xs text-text-tertiary uppercase tracking-wider font-medium">
            {trend.source}
          </span>
          <span className="text-2xs text-text-tertiary">•</span>
          <span className="text-2xs text-text-tertiary font-tabular">{trend.date}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn('px-2 py-0.5 rounded text-2xs font-medium', sentimentColors[trend.sentiment])}>
            {trend.sentiment}
          </span>
          {showActions && (
            <>
              <button
                onClick={() => onAnalyze(trend.id)}
                disabled={trend.isAnalyzing}
                className="p-1 text-text-tertiary hover:text-accent interactive"
                title="AI Analysis"
              >
                {trend.isAnalyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Brain className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => onDelete(trend.id)}
                className="p-1 text-text-tertiary hover:text-error interactive"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
      
      <h3 className="text-sm font-medium text-text-primary mb-2 leading-tight tracking-tight">
        {trend.title}
      </h3>
      
      <p className="text-xs text-text-secondary mb-3 line-clamp-2 leading-relaxed">
        {trend.description}
      </p>
      
      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {trend.keywords.slice(0, 3).map((kw) => (
            <span key={kw} className="px-1.5 py-0.5 bg-bg-base rounded text-2xs text-text-secondary">
              #{kw}
            </span>
          ))}
        </div>
        <span className="text-2xs text-text-tertiary font-tabular">
          {trend.volume.toLocaleString()} mentions
        </span>
      </div>
      
      {trend.aiInsight && (
        <div className="mt-3 pt-3 border-t border-border-default">
          <p className="text-xs text-accent italic">{trend.aiInsight}</p>
        </div>
      )}
    </div>
  )
}