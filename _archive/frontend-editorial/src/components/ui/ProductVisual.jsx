import { getVisual } from '@/visuals/index.js';

/**
 * Renders a product's artwork.
 *
 * This is the one seam between "what a product looks like" and every component
 * that shows a product. It resolves in this order:
 *
 *   1. `item.image`  - a real render or photograph. Lazy loaded.
 *   2. `item.visual` - the drawn vector artwork from src/visuals.
 *   3. nothing       - renders null rather than a broken-image icon.
 *
 * That ordering is the whole replacement story: when real product renders
 * arrive, set `image` in products.js and every card, hero object and showcase
 * picks them up with no component edits.
 */
export function ProductVisual({
  item,
  onDark = false,
  className = '',
  priority = false,
  alt,
}) {
  if (!item) return null;

  if (item.image) {
    return (
      <img
        src={item.image}
        alt={alt ?? `${item.name ?? item.title ?? 'Product'}${item.type ? ` - ${item.type}` : ''}`}
        className={className}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        // Hero artwork is above the fold and should not wait its turn.
        fetchPriority={priority ? 'high' : 'auto'}
        draggable="false"
      />
    );
  }

  const Visual = getVisual(item.visual);
  if (!Visual) return null;

  return <Visual onDark={onDark} className={className} />;
}
