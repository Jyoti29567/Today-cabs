export function normalizePackage(pkg) {
  const durationDays = Number(pkg.duration_days || pkg.duration || 5)
  const price = Number(pkg.price || 0)
  const oldPrice = Number(pkg.old_price || pkg.oldPrice || price)
  const richItinerary = Array.isArray(pkg.itineraries)
    ? pkg.itineraries.map(row => ({
        dayNumber: Number(row.day_number || 1),
        dayLabel: `Day ${row.day_number}`,
        title: row.title,
        description: row.description,
        transferSummary: row.transfer_summary || '',
        stayName: row.stay_name || '',
        stayRating: row.stay_rating || '4.5/5',
        stayCheckin: row.stay_checkin || '1:00 PM',
        stayCheckout: row.stay_checkout || '11:00 AM',
        meals: row.meals || { breakfast: true, lunch: false, dinner: false },
        activities: Array.isArray(row.activities) ? row.activities : [],
        isLeisure: Boolean(row.is_leisure),
      }))
    : (Array.isArray(pkg.itinerary)
        ? pkg.itinerary.map((row, idx) =>
            Array.isArray(row)
              ? {
                  dayNumber: idx + 1,
                  dayLabel: row[0] || `Day ${idx + 1}`,
                  title: row[1] || `Day ${idx + 1}`,
                  description: row[2] || '',
                  transferSummary: '',
                  stayName: '',
                  stayRating: '4.5/5',
                  stayCheckin: '1:00 PM',
                  stayCheckout: '11:00 AM',
                  meals: { breakfast: idx > 0, lunch: false, dinner: true },
                  activities: [],
                  isLeisure: idx === 0,
                }
              : row
          )
        : [])

  return {
    ...pkg,
    id: pkg.id,
    slug: pkg.slug,
    title: pkg.title,
    location: pkg.location || pkg.destination?.name || 'India',
    destinationName: pkg.destination?.name || pkg.destination || 'India',
    destinationSlug: pkg.destination?.slug || '',
    categoryName: pkg.category?.name || pkg.category || 'Holiday',
    categorySlug: pkg.category?.slug || '',
    duration: durationDays,
    durationLabel: `${durationDays}D / ${Math.max(1, durationDays - 1)}N`,
    price,
    oldPrice,
    rating: Number(pkg.rating || 4.8),
    reviews: Number(pkg.review_count ?? pkg.reviews ?? 0),
    image: pkg.cover_image || pkg.image,
    highlights: Array.isArray(pkg.highlights) ? pkg.highlights : [],
    inclusions: Array.isArray(pkg.inclusions) ? pkg.inclusions : [],
    exclusions: Array.isArray(pkg.exclusions) ? pkg.exclusions : [],
    durationOptions: Array.isArray(pkg.duration_options) ? pkg.duration_options : [],
    stayOptions: Array.isArray(pkg.stay_options) ? pkg.stay_options : [],
    transfersInfo: pkg.transfers_info || null,
    knowBeforeYouGo: Array.isArray(pkg.know_before_you_go) ? pkg.know_before_you_go : [],
    policies: pkg.policies || null,
    tourismInfo: pkg.tourism_info || '',
    itinerary: richItinerary.map(d => [d.dayLabel, d.title, d.description]),
    richItinerary,
  }
}

export function normalizeDestination(item) {
  const pkgCount = item.packages_count ?? 0
  const actCount = item.activities_count ?? 0
  const totalExp = pkgCount + actCount
  return {
    ...item,
    image: item.hero_image || item.image,
    trips: item.trips || (totalExp > 0 ? `${totalExp} Packages & Activities` : 'Curated India Trips'),
  }
}

export function normalizeActivity(item) {
  return {
    ...item,
    price: Number(item.price || 0),
    destinationName: item.destination?.name || item.destinationName || 'India',
    destinationSlug: item.destination?.slug || item.destinationSlug || '',
  }
}
