"use client"

import { Calendar, UserPlus, CheckCircle, Clock } from "lucide-react"

const activities = [
  {
    id: 1,
    type: "appointment",
    text: "New appointment scheduled for Sarah Johnson",
    time: "5 minutes ago",
    icon: Calendar,
    color: "text-blue-500 bg-blue-50 dark:bg-blue-500/10"
  },
  {
    id: 2,
    type: "registration",
    text: "New patient registration: Michael Chen",
    time: "25 minutes ago",
    icon: UserPlus,
    color: "text-teal-500 bg-teal-50 dark:bg-teal-500/10"
  },
  {
    id: 3,
    type: "status",
    text: "Dr. House completed consultation for Patient #442",
    time: "1 hour ago",
    icon: CheckCircle,
    color: "text-green-500 bg-green-50 dark:bg-green-500/10"
  },
  {
    id: 4,
    type: "queue",
    text: "Patient #445 added to Emergency Queue",
    time: "2 hours ago",
    icon: Clock,
    color: "text-amber-500 bg-amber-50 dark:bg-amber-500/10"
  }
]

export default function RecentActivity() {
  return (
    <div className="space-y-6 mt-4">
      {activities.map((activity) => (
        <div key={activity.id} className="flex gap-4">
          <div className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center ${activity.color}`}>
            <activity.icon className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {activity.text}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              {activity.time}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
