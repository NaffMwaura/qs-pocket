export {
  createVariation,
  softDeleteVariation,
  updateVariationStatus,
} from './data/variationRepo';
export {
  calculateVariationAmountCents,
  normalizeVariationInput,
  sumVariationsByStatus,
  type CreateVariationInput,
  type NormalizedVariationInput,
  type VariationRecord,
  type VariationStatus,
  type VariationType,
} from './domain/variationRules';
export { useVariations } from './hooks/useVariations';
export { VariationsPage } from './ui/VariationsPage';