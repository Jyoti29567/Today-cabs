const DEFAULT_PRICING = {
  taxPercent: 5,
  childMultiplier: 0.75,
  stayMultipliers: {
    premium: 1.18,
    deluxe: 1.18,
    luxury: 1.32,
  },
}

function settingNumber(settings, key, fallback, min, max) {
  const value = Number(settings?.[key])
  if (!Number.isFinite(value) || value < min || value > max) return fallback
  return value
}

export function getPricingRules(settings = {}) {
  return {
    taxPercent: settingNumber(settings, 'pricing_tax_percent', DEFAULT_PRICING.taxPercent, 0, 100),
    childMultiplier: settingNumber(settings, 'pricing_child_multiplier', DEFAULT_PRICING.childMultiplier, 0, 10),
    stayMultipliers: {
      premium: settingNumber(settings, 'pricing_premium_multiplier', DEFAULT_PRICING.stayMultipliers.premium, 0.01, 10),
      deluxe: settingNumber(settings, 'pricing_deluxe_multiplier', DEFAULT_PRICING.stayMultipliers.deluxe, 0.01, 10),
      luxury: settingNumber(settings, 'pricing_luxury_multiplier', DEFAULT_PRICING.stayMultipliers.luxury, 0.01, 10),
    },
  }
}

export function getStayMultiplier(name, pricingRules) {
  const normalizedName = String(name || '').trim().toLowerCase()
  return pricingRules.stayMultipliers[normalizedName] || 1
}

export function resolveStayMultiplier(option, pricingRules) {
  const multiplier = Number(option?.multiplier)
  return Number.isFinite(multiplier) && multiplier > 0
    ? multiplier
    : getStayMultiplier(option?.name, pricingRules)
}

export function calculateTax(amount, pricingRules) {
  return Math.round(Math.max(0, Number(amount) || 0) * pricingRules.taxPercent / 100)
}
