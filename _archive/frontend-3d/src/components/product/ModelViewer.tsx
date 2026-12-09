import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ProductHotspot } from '@/config/products';
import { tr } from '@/config/products';

/**
 * Google's <model-viewer>, wrapped.
 *
 * Used here rather than react-three-fiber because it brings orbit controls,
 * auto-rotate, a loading poster and - the reason it is in the brief - AR on
 * both iOS and Android, from one element. Rebuilding that on top of R3F would
 * be a project in itself.
 *
 * It is a custom element, so it is imported for its side effect and loaded
 * lazily: the ~300 kB it weighs has no business on the homepage.
 */

// The custom element's props, declared for TSX. model-viewer ships types for
// the element class but not for the JSX intrinsic.
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          src?: string;
          poster?: string;
          alt?: string;
          ar?: boolean;
          'ar-modes'?: string;
          'camera-controls'?: boolean;
          'auto-rotate'?: boolean;
          'rotation-per-second'?: string;
          'shadow-intensity'?: string;
          'environment-image'?: string;
          exposure?: string;
          'touch-action'?: string;
          'interaction-prompt'?: string;
          'camera-orbit'?: string;
          'field-of-view'?: string;
          loading?: string;
          reveal?: string;
        },
        HTMLElement
      >;
    }
  }
}

export function ModelViewer({
  src,
  alt,
  hotspots = [],
  accent,
}: {
  src: string;
  alt: string;
  hotspots?: ProductHotspot[];
  accent: string;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [openHotspot, setOpenHotspot] = useState<string | null>(null);
  const hostRef = useRef<HTMLDivElement>(null);

  // Side-effect import: defines the custom element. Done in an effect so the
  // module is fetched when a product page mounts, not when the app boots.
  useEffect(() => {
    let cancelled = false;
    import('@google/model-viewer')
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-panel border border-edge bg-base-800 p-8 text-center text-sm text-ink-muted">
        {t('product.viewerFailed')}
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className="relative aspect-square overflow-hidden rounded-panel border border-edge bg-base-800"
    >
      {!ready && (
        <div className="absolute inset-0 grid place-items-center" aria-busy="true">
          <p className="kawn-label">{t('product.viewerLoading')}</p>
        </div>
      )}

      {ready && (
        <model-viewer
          src={src}
          alt={alt}
          ar
          ar-modes="webxr scene-viewer quick-look"
          camera-controls
          auto-rotate
          rotation-per-second="18deg"
          shadow-intensity="1"
          exposure="1.1"
          // Without this a drag on mobile fights the page scroll.
          touch-action="pan-y"
          loading="lazy"
          reveal="auto"
          style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
        >
          {hotspots.map((hotspot) => (
            <button
              key={hotspot.id}
              // model-viewer anchors any child with a slot of this shape to the
              // given point on the model's surface.
              slot={`hotspot-${hotspot.id}`}
              data-position={hotspot.position}
              data-normal={hotspot.normal}
              data-visibility-attribute="visible"
              type="button"
              onClick={() =>
                setOpenHotspot((current) => (current === hotspot.id ? null : hotspot.id))
              }
              aria-expanded={openHotspot === hotspot.id}
              className="group relative grid size-6 place-items-center rounded-full border-2 bg-base/80 backdrop-blur-sm"
              style={{ borderColor: accent }}
            >
              <span className="size-1.5 rounded-full" style={{ background: accent }} />
              <span className="sr-only">{tr(hotspot.title, lang)}</span>

              {openHotspot === hotspot.id && (
                <span className="kawn-glass absolute start-8 top-0 z-10 block w-56 rounded-panel p-3 text-start">
                  <span className="block text-[0.7rem] font-semibold tracking-[0.1em] text-ink">
                    {tr(hotspot.title, lang)}
                  </span>
                  <span className="mt-1.5 block text-xs leading-relaxed text-ink-muted">
                    {tr(hotspot.body, lang)}
                  </span>
                </span>
              )}
            </button>
          ))}

          {/* Replaces model-viewer's own AR button with one in the design system. */}
          <button
            slot="ar-button"
            type="button"
            className="absolute bottom-4 end-4 rounded-pill px-5 py-2.5 text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-base-900"
            style={{ background: accent }}
          >
            {t('product.viewInAr')}
          </button>
        </model-viewer>
      )}

      {hotspots.length > 0 && ready && (
        <p className="pointer-events-none absolute bottom-4 start-4 text-[0.625rem] uppercase tracking-[0.18em] text-ink-faint">
          {t('product.hotspotHint')}
        </p>
      )}
    </div>
  );
}
