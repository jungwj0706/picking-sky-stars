import { useEffect, useRef, useState } from 'react'
import { Marker } from 'maplibre-gl'
import type { Map } from 'maplibre-gl'
import { findNearestCell } from '../../forecast/findNearestCell'
import type { LngLat, NightForecast } from '../../forecast/types'

const locationMessages = {
  outside: '현재 위치 주변에는 예보가 없어요',
  denied: '위치 권한이 꺼져 있어요. 브라우저 설정에서 허용해 주세요',
  unavailable: '현재 위치를 확인할 수 없어요. 잠시 후 다시 시도해 주세요',
} as const

export function useGeolocation(map: Map | null, forecast: NightForecast | undefined, onLocated: () => void) {
  const [locating, setLocating] = useState(false)
  const [message, setMessage] = useState<string>()
  const [coordinates, setCoordinates] = useState<LngLat>()
  const request = useRef(0)
  const pending = useRef(false)

  useEffect(() => () => { request.current += 1 }, [])

  useEffect(() => {
    if (!map || !coordinates) return
    const element = document.createElement('span')
    element.className = 'my-location-marker'
    element.setAttribute('aria-hidden', 'true')
    const marker = new Marker({ element }).setLngLat(coordinates).addTo(map)
    return () => { marker.remove() }
  }, [coordinates, map])

  function locate() {
    if (!map || pending.current) return
    if (!navigator.geolocation) {
      setMessage(locationMessages.unavailable)
      return
    }

    const current = ++request.current
    pending.current = true
    setLocating(true)
    setMessage(undefined)

    function finish() {
      pending.current = false
      setLocating(false)
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request.current !== current) return
        const currentPosition: LngLat = [coords.longitude, coords.latitude]
        try {
          if (!forecast || !findNearestCell(forecast, currentPosition)) {
            setMessage(locationMessages.outside)
            return
          }

          setCoordinates(currentPosition)
          onLocated()
          map.easeTo({
            center: currentPosition,
            zoom: Math.max(map.getZoom(), 11.6),
            duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500,
          })
        } catch {
          setMessage(locationMessages.unavailable)
        } finally {
          finish()
        }
      },
      (error) => {
        if (request.current !== current) return
        setMessage(error.code === 1 ? locationMessages.denied : locationMessages.unavailable)
        finish()
      },
      { timeout: 9000, maximumAge: 60_000 },
    )
  }

  return { locate, locating, message, dismissMessage: () => setMessage(undefined) }
}
