import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { getSeoulDate } from '../datetime/lib/formatDateTime'
import { fetchForecast } from './api'

export function useForecast() {
  return useQuery({
    queryKey: ['night-forecast'],
    queryFn: ({ signal }) => fetchForecast(signal),
    networkMode: 'always',
    retry: false,
  })
}

export function useSeoulDate() {
  const [date, setDate] = useState(getSeoulDate)

  useEffect(() => {
    const syncDate = () => setDate(getSeoulDate())
    const interval = window.setInterval(syncDate, 30_000)
    window.addEventListener('focus', syncDate)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', syncDate)
    }
  }, [])

  return date
}
