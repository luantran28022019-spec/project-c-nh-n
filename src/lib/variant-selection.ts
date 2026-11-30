import type { ProductVariant } from './types';

export function formatVariantConfig(
  variant: Pick<ProductVariant, 'ram' | 'storage'>,
): string {
  return `${variant.ram} / ${variant.storage}`;
}

function pickBestVariant(
  variants: ProductVariant[],
  matchesPrimary: (variant: ProductVariant) => boolean,
  matchesPreferred?: (variant: ProductVariant) => boolean,
): ProductVariant | undefined {
  const candidates = variants.filter(matchesPrimary);
  if (candidates.length === 0) return undefined;

  if (matchesPreferred) {
    const exactInStock = candidates.find(
      (v) => matchesPreferred(v) && v.stock > 0,
    );
    if (exactInStock) return exactInStock;

    const exact = candidates.find(matchesPreferred);
    if (exact) return exact;
  }

  return candidates.find((v) => v.stock > 0) ?? candidates[0];
}

export function findVariantByConfig(
  variants: ProductVariant[],
  config: string,
  preferredColor?: string,
): ProductVariant | undefined {
  return pickBestVariant(
    variants,
    (v) => formatVariantConfig(v) === config,
    preferredColor ? (v) => v.color === preferredColor : undefined,
  );
}

export function findVariantByColor(
  variants: ProductVariant[],
  color: string,
  preferredConfig?: string,
): ProductVariant | undefined {
  return pickBestVariant(
    variants,
    (v) => v.color === color,
    preferredConfig
      ? (v) => formatVariantConfig(v) === preferredConfig
      : undefined,
  );
}

export function hasVariantCombination(
  variants: ProductVariant[],
  config: string,
  color: string,
): boolean {
  return variants.some(
    (v) => formatVariantConfig(v) === config && v.color === color,
  );
}
