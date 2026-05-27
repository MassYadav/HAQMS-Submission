"use client"

import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer 
} from 'recharts'

const data = [
  { name: 'Mon', visits: 40 },
  { name: 'Tue', visits: 30 },
  { name: 'Wed', visits: 65 },
  { name: 'Thu', visits: 45 },
  { name: 'Fri', visits: 90 },
  { name: 'Sat', visits: 25 },
  { name: 'Sun', visits: 15 },
]

export default function VisitTrendChart() {
  return (
    <div className="h-[300px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: '#64748b' }} 
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: '#64748b' }} 
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#fff', 
              borderRadius: '12px', 
              border: 'none', 
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
            }} 
          />
          <Area 
            type="monotone" 
            dataKey="visits" 
            stroke="#14b8a6" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorVisits)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
