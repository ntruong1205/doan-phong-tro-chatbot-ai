import { useState } from 'react'
import { TileLayer } from 'react-leaflet'

import { cartoKey } from './mapConfig'

const attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

export function RoomieTiles({ onError }: { onError: (failed: boolean) => void }) {
  const [backup, setBackup] = useState(false)
  return (
    <TileLayer
      key={backup ? 'carto' : 'osm'}
      url={backup
        ? 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=' + encodeURIComponent(cartoKey)
        : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'}
      attribution={backup
        ? attribution + ' &copy; <a href="https://carto.com/attributions">CARTO</a>'
        : attribution}
      maxZoom={19}
      eventHandlers={{
        tileerror: () => {
          if (backup || !cartoKey) onError(true)
          else setBackup(true)
        },
        tileload: () => onError(false),
      }}
    />
  )
}
