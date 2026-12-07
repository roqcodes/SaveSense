import { useMemo, useState } from 'react';
import { ArrowLeft, Bell, Check, SlidersHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SaveItem } from '../types';
import { EASE_SETTLE, SPRING_FLUID, SPRING_SNAPPY } from '../utils/motion';
import { SaveMediaThumb } from './SaveMediaThumb';

interface ProductsViewProps {
  items: SaveItem[];
  onBack: () => void;
  onOpenDetail: (id: string) => void;
  onTogglePriceAlert: (id: string) => void;
}

type SortMode = 'default' | 'price-desc' | 'price-asc';

function formatCurrency(amount?: number): string {
  if (amount === undefined) return '—';
  return `$${amount.toLocaleString('en-US')}`;
}

export function ProductsView({
  items,
  onBack,
  onOpenDetail,
  onTogglePriceAlert,
}: ProductsViewProps) {
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('default');

  const productItems = useMemo(
    () => items.filter((item) => item.category === 'Products'),
    [items]
  );

  const totalTracked = useMemo(
    () => productItems.reduce((sum, item) => sum + (item.price || 0), 0),
    [productItems]
  );

  const visibleProducts = useMemo(() => {
    const base = wishlistOnly
      ? productItems.filter((item) => item.priceAlert)
      : [...productItems];

    if (sortMode === 'price-desc') {
      base.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (sortMode === 'price-asc') {
      base.sort((a, b) => (a.price || 0) - (b.price || 0));
    }
    return base;
  }, [productItems, wishlistOnly, sortMode]);

  const featuredProduct =
    visibleProducts.find((item) => Boolean(item.imageUrl)) || visibleProducts[0];
  const ledgerProducts = visibleProducts.filter((item) => item.id !== featuredProduct?.id);

  const cycleSort = () => {
    setSortMode((prev) =>
      prev === 'default' ? 'price-desc' : prev === 'price-desc' ? 'price-asc' : 'default'
    );
  };

  return (
    <div className="min-h-screen bg-charcoal text-stone flex flex-col">
      {/* Charcoal Header Stage */}
      <header className="w-full max-w-[430px] md:max-w-5xl mx-auto px-5 md:px-8 pt-4 pb-6 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={onBack}
            aria-label="Back to Stack"
            className="w-11 h-11 rounded-full bg-charcoal-soft border border-charcoal-border text-stone flex items-center justify-center hover:bg-charcoal-border transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </motion.button>

          <span className="font-mono text-xs uppercase tracking-widest text-ink-muted tabular-nums">
            PRODUCTS · {String(productItems.length).padStart(2, '0')}
          </span>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={cycleSort}
            aria-label="Sort products by price"
            className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
              sortMode !== 'default'
                ? 'bg-stone text-ink border-stone'
                : 'bg-charcoal-soft border-charcoal-border text-stone hover:bg-charcoal-border'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </motion.button>
        </div>

        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl md:text-3xl font-semibold text-stone leading-tight">
              Objects &amp; Gear
            </h1>
            <p className="text-xs text-ink-muted mt-1 tabular-nums">
              {productItems.length} saved {productItems.length === 1 ? 'item' : 'items'} ·{' '}
              {formatCurrency(totalTracked)} tracked
              {sortMode !== 'default'
                ? ` · ${sortMode === 'price-desc' ? 'High to low' : 'Low to high'}`
                : ''}
            </p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={SPRING_SNAPPY}
            onClick={() => setWishlistOnly((prev) => !prev)}
            aria-pressed={wishlistOnly}
            className={`rounded-full px-3.5 min-h-[34px] text-xs font-mono transition-colors whitespace-nowrap shrink-0 border ${
              wishlistOnly
                ? 'bg-stone text-ink border-stone font-semibold'
                : 'bg-charcoal-soft border-charcoal-border text-stone hover:bg-charcoal-border'
            }`}
          >
            Wishlist
          </motion.button>
        </div>
      </header>

      {/* Lower Warm Stone Catalog Sheet */}
      <motion.main
        initial={{ y: 20, opacity: 0.94 }}
        animate={{ y: 0, opacity: 1 }}
        transition={SPRING_FLUID}
        className="flex-1 bg-stone text-ink rounded-t-[28px] w-full pb-28"
      >
        <div className="max-w-[430px] md:max-w-5xl mx-auto px-5 md:px-8 pt-5 flex flex-col gap-4">
          {visibleProducts.length === 0 ? (
            <div className="rounded-[20px] bg-stone-card border border-stone-tint p-8 text-center">
              <p className="text-sm font-semibold text-ink">No wishlist alerts enabled yet</p>
              <p className="text-xs text-ink-secondary mt-1">
                Tap &ldquo;Wishlist&rdquo; above to view all tracked objects or enable a price alert.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* Featured Hero Product Card */}
              {featuredProduct && (
                <motion.article
                  layout="position"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={SPRING_FLUID}
                  className="lg:col-span-7 rounded-[20px] bg-stone-card border border-stone-tint overflow-hidden shadow-xs"
                >
                  <div
                    onClick={() => onOpenDetail(featuredProduct.id)}
                    className="h-52 md:h-72 overflow-hidden cursor-pointer"
                  >
                    <SaveMediaThumb
                      imageUrl={featuredProduct.imageUrl}
                      alt={featuredProduct.imageAlt || featuredProduct.title}
                      title={featuredProduct.title}
                      category="Products"
                      sourceDomain={featuredProduct.sourceDomain}
                      className="w-full h-full hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>

                  <div className="p-4 md:p-5 flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(featuredProduct.id)}
                      className="text-left flex flex-col gap-1.5"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <h2 className="text-lg font-semibold text-ink leading-snug">
                          {featuredProduct.title}
                        </h2>
                        <span className="font-mono text-base font-semibold text-ink tabular-nums shrink-0">
                          {formatCurrency(featuredProduct.price)}
                        </span>
                      </div>
                      <p className="text-xs md:text-sm text-ink-secondary leading-relaxed">
                        {featuredProduct.summary}
                      </p>
                    </button>

                    <div className="pt-3 border-t border-stone-tint flex items-center justify-between gap-3">
                      <span className="font-mono text-xs text-ink-secondary truncate">
                        {featuredProduct.sourceDomain}
                      </span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => onTogglePriceAlert(featuredProduct.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-4 min-h-[38px] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          featuredProduct.priceAlert
                            ? 'bg-terracotta text-stone'
                            : 'bg-charcoal text-stone hover:bg-charcoal-soft'
                        }`}
                      >
                        {featuredProduct.priceAlert ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Alert active</span>
                          </>
                        ) : (
                          <span>Price alert</span>
                        )}
                      </motion.button>
                    </div>
                  </div>
                </motion.article>
              )}

              {/* Compact Product Ledger Rows */}
              <div className="lg:col-span-5 flex flex-col gap-3.5">
                <AnimatePresence mode="popLayout" initial={false}>
                  {ledgerProducts.map((prod) => (
                    <motion.article
                      layout="position"
                      key={prod.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      whileHover={{ y: -2 }}
                      transition={{ duration: 0.22, ease: EASE_SETTLE }}
                      className="rounded-[20px] bg-stone-card border border-stone-tint p-4 flex items-center justify-between gap-4 hover:border-ink/25 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenDetail(prod.id)}
                        className="text-left flex-1 min-w-0 flex flex-col gap-1.5"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-stone text-ink-secondary shrink-0">
                            {prod.productSubcategory || 'Gear'}
                          </span>
                          <span className="font-mono text-xs text-ink-secondary truncate">
                            {prod.sourceDomain}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-ink truncate">{prod.title}</h3>
                        <p className="text-xs text-ink-secondary truncate">{prod.summary}</p>
                      </button>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                          {formatCurrency(prod.price)}
                        </span>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.9 }}
                          onClick={() => onTogglePriceAlert(prod.id)}
                          aria-label={
                            prod.priceAlert
                              ? `Disable price alert for ${prod.title}`
                              : `Enable price alert for ${prod.title}`
                          }
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                            prod.priceAlert
                              ? 'bg-terracotta-soft text-terracotta'
                              : 'bg-stone text-ink-secondary hover:text-ink'
                          }`}
                        >
                          <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                        </motion.button>
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </motion.main>
    </div>
  );
}
