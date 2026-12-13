import { useCatalogs } from '../hooks/useCatalogs'
import { useState } from 'react'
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
import type { ListingSearchParams } from '../types/api'

export function HomePage() {
  const { openChatbot } = useOutletContext<PublicLayoutOutletContext>()
  const [filters, setFilters] = useState<ListingSearchParams>({})
  const { items, state, reload } = usePublicListings(filters)

  const { availableAreas, availableAmenities } = useCatalogs()
  const hasActiveFilter = Boolean(
    filters.roomType || filters.areaId || filters.minRent || filters.maxRent || filters.amenityIds,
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
