import { useState } from 'react'
import { Header } from '../components/layout/Header'
import { useForecast, useSeoulDate } from '../features/forecast/hooks'
import type { NightForecast } from '../features/forecast/types'
import { InfoModal } from '../features/info/InfoModal'
import { StarMap } from '../features/map/components/StarMap'

export default function App() {
  const [showInfo, setShowInfo] = useState(false)
  const [visibleForecast, setVisibleForecast] = useState<NightForecast>()
  const forecast = useForecast()
  const today = useSeoulDate()
  const nightDate = visibleForecast?.nightDate ?? undefined

  function refreshForecast() {
    void forecast.refetch({ cancelRefetch: false })
  }

  return (
    <div className="app">
      <Header nightDate={nightDate} pastForecast={Boolean(nightDate && nightDate < today)} onShowInfo={() => setShowInfo(true)} />
      <StarMap
        forecast={forecast.data ?? undefined}
        today={today}
        onVisibleForecastChange={setVisibleForecast}
        fetching={forecast.isFetching}
        failed={forecast.isError}
        empty={forecast.data === null}
        onRetry={refreshForecast}
      />
      {showInfo && (
        <InfoModal
          onClose={() => setShowInfo(false)}
          onRefresh={() => {
            setShowInfo(false)
            refreshForecast()
          }}
        />
      )}
    </div>
  )
}
