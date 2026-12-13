import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { ExploreAreasSection } from '../features/home/ExploreAreasSection'
import { FeaturedRoomsSection } from '../features/home/FeaturedRoomsSection'
import { HeroSection } from '../features/home/HeroSection'
import { HowItWorksSection } from '../features/home/HowItWorksSection'
import { LandlordCtaSection } from '../features/home/LandlordCtaSection'
import { RoomCategoriesSection } from '../features/home/RoomCategoriesSection'
import { RoomieAISection } from '../features/home/RoomieAISection'
import { SearchBarSection } from '../features/home/SearchBarSection'
import { usePublicListings } from '../hooks/usePublicListings'
import type { PublicLayoutOutletContext } from '../layouts/PublicLayout'
import type { AmenitySummary, AreaSummary, ListingSearchParams } from '../types/api'

export function HomePage() {
  const { openChatbot } = useOutletContext<PublicLayoutOutletContext>()
  const [filters, setFilters] = useState<ListingSearchParams>({})
  const { items, state, reload } = usePublicListings(filters)

  const availableAreas = useMemo<AreaSummary[]>(() => {
    const map = new Map<string, AreaSummary>()
    for (const item of items) {
      if (item.area && !map.has(item.area.id)) {
        map.set(item.area.id, item.area)
      }
    }
    return Array.from(map.values())
  }, [items])

  const availableAmenities = useMemo<AmenitySummary[]>(() => {
    const map = new Map<string, AmenitySummary>()
    for (const item of items) {
      for (const amenity of item.amenities ?? []) {
        if (!map.has(amenity.id)) {
          map.set(amenity.id, amenity)
        }
      }
    }
    return Array.from(map.values())
  }, [items])

  const hasActiveFilter = Boolean(
    filters.areaId || filters.minRent || filters.maxRent || filters.amenityIds,
  )

  const handleResetFilters = () => setFilters({})

  return (
    <>
      <HeroSection onOpenChatbot={openChatbot} />
      <SearchBarSection
        availableAreas={availableAreas}
        availableAmenities={availableAmenities}
        activeParams={filters}
        onApply={setFilters}
        onReset={handleResetFilters}
      />
      <RoomCategoriesSection />
      <FeaturedRoomsSection
        items={items}
        state={state}
        hasActiveFilter={hasActiveFilter}
        onReload={reload}
        onResetFilters={handleResetFilters}
      />
      <RoomieAISection onOpenChatbot={openChatbot} />
      <ExploreAreasSection
        areas={availableAreas}
        selectedAreaId={filters.areaId}
        onSelectArea={(areaId) =>
          setFilters((prev) => ({
            ...prev,
            areaId: areaId || undefined,
          }))
        }
      />
      <HowItWorksSection />
      <LandlordCtaSection />
    </>
  )
}
