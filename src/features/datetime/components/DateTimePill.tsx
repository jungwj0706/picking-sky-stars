import { CalendarDays, Clock3 } from 'lucide-react'

interface DateTimePillProps {
  nightDate?: string
  pastForecast: boolean
}

export function DateTimePill({ nightDate, pastForecast }: DateTimePillProps) {
  return (
    <div className="forecast-time">
      <CalendarDays aria-hidden="true" className="forecast-time__calendar" size={15} />
      <span>
        {pastForecast ? '최근 예보' : '오늘 밤'}
        {nightDate && <time dateTime={nightDate} title={nightDate}> {nightDate.slice(5).replace('-', '/')}</time>}
      </span>
      <Clock3 aria-hidden="true" size={15} />
      <span>22:00~다음 날 02:00</span>
    </div>
  )
}
