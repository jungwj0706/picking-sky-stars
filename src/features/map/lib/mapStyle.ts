import type { StyleSpecification } from 'maplibre-gl'

export const mapAssetBase = import.meta.env.BASE_URL
const neighborhoodLabelZoom = 12
const qualifiedLabelZoom = 13.5
const labelFont = ['Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans CJK KR', 'sans-serif']
const labelHalo = { 'text-halo-color': '#0d101b', 'text-halo-width': 1.5 }

export const mapStyle: StyleSpecification = {
  version: 8,
  sources: {
    districts: { type: 'geojson', data: mapAssetBase + 'geo/seoul-gu.geojson' },
    neighborhoods: { type: 'geojson', data: mapAssetBase + 'geo/seoul-dong.geojson' },
    river: { type: 'geojson', data: mapAssetBase + 'geo/han-river.geojson' },
    'region-labels': { type: 'geojson', data: mapAssetBase + 'geo/seoul-labels.geojson' },
    'overview-labels': {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: [
          { type: 'Feature', properties: { name: '서울' }, geometry: { type: 'Point', coordinates: [126.977, 37.558] } },
          { type: 'Feature', properties: { name: '한강' }, geometry: { type: 'Point', coordinates: [126.95, 37.527] } },
        ],
      },
    },
  },
  layers: [
    { id: 'background', type: 'background', paint: { 'background-color': '#0d101b' } },
    {
      id: 'city-fill',
      type: 'fill',
      source: 'districts',
      paint: { 'fill-color': '#101524' },
    },
    {
      id: 'city-line',
      type: 'line',
      source: 'districts',
      paint: { 'line-color': '#20283e', 'line-opacity': 0.72, 'line-width': 0.85 },
    },
    {
      id: 'river',
      type: 'line',
      source: 'river',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#2d374d',
        'line-width': ['interpolate', ['linear'], ['zoom'], 8, 2, 10, 9, 13, 22],
        'line-opacity': 0.92,
      },
    },
    {
      id: 'neighborhood-hit',
      type: 'fill',
      source: 'neighborhoods',
      paint: { 'fill-opacity': 0 },
    },
    {
      id: 'neighborhood-active-fill',
      type: 'fill',
      source: 'neighborhoods',
      filter: ['==', ['get', 'id'], ''],
      paint: { 'fill-color': '#efc153', 'fill-opacity': 0.16 },
    },
    {
      id: 'neighborhood-active-line',
      type: 'line',
      source: 'neighborhoods',
      filter: ['==', ['get', 'id'], ''],
      paint: { 'line-color': '#efc153', 'line-opacity': 0.78, 'line-width': 1.6 },
    },
    {
      id: 'overview-labels',
      type: 'symbol',
      source: 'overview-labels',
      maxzoom: 10.75,
      layout: {
        'text-field': ['get', 'name'],
        'text-font': labelFont,
        'text-size': ['case', ['==', ['get', 'name'], '서울'], 15, 11],
        'text-padding': 5,
      },
      paint: { ...labelHalo, 'text-color': '#d9e0f0' },
    },
    {
      id: 'district-labels',
      type: 'symbol',
      source: 'region-labels',
      maxzoom: neighborhoodLabelZoom,
      filter: ['!', ['has', 'district']],
      layout: {
        'text-field': ['get', 'name'],
        'text-font': labelFont,
        'text-size': ['interpolate', ['linear'], ['zoom'], 9, 11, 12, 15],
        'text-padding': 4,
      },
      paint: { ...labelHalo, 'text-color': '#c4cde0' },
    },
    {
      id: 'neighborhood-labels',
      type: 'symbol',
      source: 'region-labels',
      minzoom: neighborhoodLabelZoom,
      filter: ['has', 'district'],
      layout: {
        'text-field': ['step', ['zoom'], ['get', 'name'], qualifiedLabelZoom,
          ['concat', ['get', 'district'], ' ', ['get', 'name']]],
        'text-font': labelFont,
        'text-size': ['interpolate', ['linear'], ['zoom'], 12, 11, 14, 14],
        'text-padding': 3,
        'text-max-width': 16,
      },
      paint: { ...labelHalo, 'text-color': '#d5dcee' },
    },
  ],
}
