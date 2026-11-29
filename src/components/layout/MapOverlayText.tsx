export function MapOverlayText({ pastForecast }: { pastForecast: boolean }) {
  return (
    <div className="map-intro">
      <h1>{pastForecast ? '최근 서울 밤하늘 예보' : '오늘 밤, 서울의 별을 찾아요'}</h1>
      <p>{pastForecast ? '오늘 밤 예보가 아직 없어요. 지도를 눌러 최근 예보를 확인하세요' : '관측하고 싶은 지역을 눌러보세요'}</p>
    </div>
  )
}
