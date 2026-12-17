import { useImperativeHandle, useRef, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, BookOpen, ChevronDown, FlaskConical, ListOrdered,
  Maximize2, MessageCircleMore, Package, Search, SlidersHorizontal, Tag, Thermometer, X,
} from 'lucide-react'
import { ContactButton } from './ContactOptions.jsx'

// Uncomment a line to bring that part of the catalog back.
export const catalogFeatures = {
  // availabilityFilter: true,
  // stockBadges: true,
  // stepByStep: true,
  // samplePrices: true,
}

const previewCount = 6
const filters = ['All', 'Available', 'Out of stock', 'Coming soon']
const allProducts = 'All Products'
const topics = {
  weight: 'Weight Management',
  skin: 'Beauty & Skin Care',
  composition: 'Body Composition',
  recovery: 'Recovery & Research',
}
const categories = [allProducts, ...Object.values(topics)]
export const categoryLinks = Object.values(topics).map(name => ({
  name,
  href: '#collection/' + name.toLowerCase().replace(/[^a-z]+/g, '-'),
}))
const pesos = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 0,
})

const products = [
  {
    name: 'KPV',
    code: 'CLS-003',
    categories: [topics.recovery],
    image: 'kpv.webp',
    variants: [{ size: '10 mg', samplePrice: 1250, sampleStock: 3 }],
    description: 'KPV is a tripeptide made up of three amino acids: lysine, proline, and valine.',
    guide: { packaging: '3 mL multi-use vial', storage: '2–8 °C' },
  },
  {
    name: 'Tirzepatide',
    code: 'CLS-004',
    categories: [topics.weight, topics.composition],
    image: 'tirzepatide.webp',
    variants: [
      { size: '15 mg', samplePrice: 2950, sampleStock: 12 },
      { size: '30 mg', samplePrice: 4950, sampleStock: 2 },
    ],
    description: 'Tirzepatide is a peptide that acts on both GIP and GLP-1 receptors.',
    guide: { packaging: 'Multi-use vial', storage: '2–8 °C' },
  },
  {
    name: 'GHK-Cu',
    code: 'CLS-002',
    categories: [topics.skin, topics.recovery],
    image: 'ghk-cu.webp',
    variants: [{ size: '100 mg', samplePrice: 1850, sampleStock: 0 }],
    description: 'GHK-Cu combines copper with GHK, a tripeptide made up of glycine, histidine, and lysine.',
    guide: {
      packaging: '3 mL multi-use vial',
      storage: '2–8 °C',
      inspection: 'Check for powder, an intact seal and a valid expiration date.',
    },
  },
  { name: 'CG Booster', code: 'CLS-001', image: 'cls-001.webp', variants: [{ samplePrice: 2250, sampleStock: 1 }] },
  { name: 'Selank * Semax', code: 'XS20', variants: [{ size: '10 mg' }] },
  {
    name: 'Retatrutide',
    variants: [
      { code: 'RT15', size: '15 mg' },
      { code: 'RT30', size: '30 mg' },
    ],
  },
  { name: 'Ipamorelin', code: 'IP10', variants: [{ size: '10 mg' }] },
  {
    name: 'Tesamorelin',
    variants: [
      { code: 'TESA10', size: '10 mg' },
      { code: 'TESA5', size: '5 mg' },
    ],
  },
  { name: 'AHK-Cu', code: 'AU100', variants: [{ size: '100 mg' }] },
  { name: 'MOTS-C', code: 'MS10', variants: [{ size: '10 mg' }] },
  { name: 'Epithalon', code: 'EP10', variants: [{ size: '10 mg' }] },
  { name: 'NAD+', code: 'NAD500', variants: [{ size: '500 mg' }] },
  { name: 'Kisspeptin', code: 'KS10', variants: [{ size: '10 mg' }] },
  { name: 'Matrixyl 3000', code: 'CLS-005', variants: [{ samplePrice: 1450, upcoming: true }] },
  { name: 'Argireline', code: 'CLS-006', variants: [{ samplePrice: 1350, upcoming: true }] },
  { name: 'SNAP-8', code: 'CLS-007', variants: [{ samplePrice: 1650, upcoming: true }] },
  { name: 'Rice Peptides', code: 'CLS-008', variants: [{ samplePrice: 950, upcoming: true }] },
  { name: 'Oat Peptides', code: 'CLS-009', variants: [{ samplePrice: 850, upcoming: true }] },
]

function availability({ sampleStock, upcoming }) {
  if (sampleStock == null) return upcoming ? 'Coming soon' : null
  return sampleStock > 0 ? 'Available' : 'Out of stock'
}

function StockBadge({ variant }) {
  const count = variant.sampleStock
  const low = count > 0 && count <= 3
  let label = availability(variant)
  if (!label) return null
  if (low) label = count === 1 ? '1 item left' : count + ' items left'
  else if (count > 0) label = count + ' in stock'

  return (
    <span className={low ? 'stock stock-low' : 'stock'} role="status" aria-atomic="true">
      {label}
    </span>
  )
}

function searchable(value) {
  return value.toLowerCase().replace(/\band\b|[\s&*+×-]+/g, '')
}

function matchProducts(term, category, filter) {
  return products.flatMap(product => {
    const tags = product.categories ?? []
    if (category !== allProducts && !tags.includes(category)) return []

    const variants = filter === 'All'
      ? product.variants
      : product.variants.filter(variant => availability(variant) === filter)
    const matchesCategory = tags.some(tag => searchable(tag).includes(term))
    const initialVariant = variants.find(({ size, code = product.code }) =>
      matchesCategory || searchable(code).includes(term) ||
      searchable(product.name + (size ?? '')).includes(term)
    )
    return initialVariant ? [{ product: { ...product, variants }, initialVariant }] : []
  })
}

function InquiryButton({ product, variant }) {
  const { name, code } = product
  const { size } = variant
  const status = availability(variant)
  const item = size ? name + ' (' + size + ' per vial)' : name
  const upcoming = status === 'Coming soon'
  let question = 'Could you share the product specifications and confirm availability?'
  if (upcoming) question = 'Could you let me know when it will be available?'
  else if (catalogFeatures.stockBadges && status === 'Out of stock') {
    question = 'Could you let me know when it will be back in stock?'
  }
  const message = 'Hello Cellaris! I have a question about ' + item + ' [' + code + ']. ' + question

  return (
    <ContactButton
      className={upcoming ? 'inquiry-link' : 'inquiry-link inquiry-cta'}
      message={message}
      aria-label={(upcoming ? 'Ask for updates about ' : 'Inquire about ') + item}
    >
      <MessageCircleMore className="inquiry-icon" size={19} strokeWidth={1.8} aria-hidden="true" />
      {upcoming ? <span>Ask for updates</span> : (
        <span className="inquiry-label">
          Inquire<span className="inquiry-channel"> about this product</span>
          <ArrowUpRight className="inquiry-arrow" size={16} aria-hidden="true" />
        </span>
      )}
    </ContactButton>
  )
}

function SamplePrice({ amount, inDialog = false }) {
  if (amount == null) return null
  return (
    <p className="sample-price" aria-live="polite" aria-atomic="true">
      {inDialog && <Tag size={17} strokeWidth={1.6} aria-hidden="true" />}
      <span>Sample price</span>
      <strong>{pesos.format(amount)}</strong>
    </p>
  )
}

function VialOptions({ product, size, onSelect, inDialog = false }) {
  if (!size) {
    return <p className="product-size">{product.image ? 'Packaging preview' : 'Details to follow'}</p>
  }
  return (
    <div className="vial-options" role="group" aria-label={product.name + ' amount per vial'}>
      <svg className="vial-icon" viewBox="0 0 20 24" width="17" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="4.5" y="2" width="11" height="3.5" rx="1" />
        <path d="M6.5 5.5V8L4 10.5v9A2.5 2.5 0 0 0 6.5 22h7a2.5 2.5 0 0 0 2.5-2.5v-9L13.5 8V5.5M4 12h12M4 18h12" />
      </svg>
      {inDialog && <span className="amount-label">Amount per vial</span>}
      {product.variants.length === 1 ? <strong>{size}</strong> : (
        <div className="size-switch">
          {product.variants.map(option => (
            <button
              key={option.size}
              type="button"
              aria-pressed={size === option.size}
              onClick={() => onSelect(option)}
            >
              {option.size}
            </button>
          ))}
        </div>
      )}
      {!inDialog && <span className="per-vial">per vial</span>}
    </div>
  )
}

const guideTabs = [
  { id: 'overview', title: 'Overview', icon: BookOpen },
  { id: 'steps', title: 'Step-by-step', icon: ListOrdered },
]

function ProductGuide({ product, size, selected, onSelect, children }) {
  const tabs = useRef([])
  const { code, name, guide } = product
  const steps = [
    ['Check the label', `Match ${name} and ${size} per vial to your lab records.`],
    ['Inspect the vial', guide.inspection ?? 'Check the seal and expiration date. Set aside damaged or expired vials.'],
    ['Verify storage', `Check that the refrigerator stays within the labeled range of ${guide.storage}.`],
    ['Dispose of sharps', 'Use a puncture-resistant sharps container with a secure lid.'],
  ]

  function navigate(event, index) {
    let next
    switch (event.key) {
      case 'ArrowLeft': next = (index + guideTabs.length - 1) % guideTabs.length; break
      case 'ArrowRight': next = (index + 1) % guideTabs.length; break
      case 'Home': next = 0; break
      case 'End': next = guideTabs.length - 1; break
      default: return
    }
    event.preventDefault()
    onSelect(next)
    tabs.current[next].focus()
  }

  return (
    <>
      <div className="label-tabs" role="tablist" aria-label={name + ' information'}>
        {guideTabs.map(({ id, title, icon: Icon }, index) => (
          <button key={id} type="button" role="tab" id={code + '-tab-' + id}
            aria-controls={code + '-panel-' + id} aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1}
            ref={element => { tabs.current[index] = element }}
            onKeyDown={event => navigate(event, index)} onClick={() => onSelect(index)}>
            <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
            {title}
          </button>
        ))}
      </div>
      <div className="label-panels">
        <div role="tabpanel" className="label-overview" id={code + '-panel-overview'} aria-labelledby={code + '-tab-overview'}
          aria-hidden={selected !== 0} tabIndex={selected === 0 ? 0 : -1}>
          {children}
        </div>
        <div role="tabpanel" id={code + '-panel-steps'} aria-labelledby={code + '-tab-steps'}
          aria-hidden={selected !== 1} tabIndex={selected === 1 ? 0 : -1}>
          <ol className="label-steps" aria-label="Laboratory handling">
            {steps.map(([title, text], index) => (
              <li key={title}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div><h4>{title}</h4><p>{text}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  )
}

function openPreview(dialog) {
  dialog.showModal()
  dialog.querySelector('.label-layout').scrollTop = 0
}

function ProductPreview({ product, variant, onSelect, dialog }) {
  const { name, image, code, description, guide } = product
  const { size, samplePrice } = variant
  const titleId = 'label-' + code
  const [selected, setSelected] = useState(0)
  const overview = (
    <>
      {description && <p id={titleId + '-description'} className="label-description">{description}</p>}
      <VialOptions product={product} size={size} onSelect={onSelect} inDialog />
      {guide && (
        <dl className="label-specs">
          <div>
            <dt><Package size={17} aria-hidden="true" /> Packaging</dt>
            <dd>{guide.packaging}</dd>
          </div>
          <div>
            <dt><Thermometer size={17} aria-hidden="true" /> Storage</dt>
            <dd>{guide.storage}</dd>
          </div>
        </dl>
      )}
      {catalogFeatures.samplePrices && <SamplePrice amount={samplePrice} inDialog />}
    </>
  )

  return (
    <>
      <button
        className={size ? 'product-photo vial-preview' : 'product-photo packaging-preview'}
        type="button"
        aria-label={'View ' + name + (size ? ' label and details' : ' packaging')}
        aria-haspopup="dialog"
        onClick={() => openPreview(dialog.current)}
      >
        <img src={'/media/' + image} alt="" loading="lazy" />
        <span className="vial-zoom"><Maximize2 size={16} strokeWidth={1.7} aria-hidden="true" /></span>
      </button>
      <dialog
        className={guide ? 'label-dialog has-guide' : 'label-dialog'}
        ref={dialog}
        aria-labelledby={titleId}
        aria-describedby={description && selected === 0 ? titleId + '-description' : undefined}
        onClose={() => setSelected(0)}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current.close()
        }}
      >
        <button className="label-close" type="button" aria-label="Close product details" onClick={() => dialog.current.close()}>
          <X size={19} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <div className="label-layout">
          <div className={size ? 'label-art vial-preview' : 'label-art packaging-preview'}>
            <img src={'/media/' + image} alt={name + (size ? ' vial label' : ' packaging preview')} loading="lazy" />
          </div>
          <div className="label-copy">
            <p className="label-brand">
              <img src="/cellaris-light.svg" width="16" height="30" alt="" />
              Cellaris <span>{code}</span>
            </p>
            <h3 id={titleId}>{name}</h3>
            {guide && catalogFeatures.stepByStep ? (
              <ProductGuide product={product} size={size} selected={selected} onSelect={setSelected}>
                {overview}
              </ProductGuide>
            ) : (
              <div className="label-overview">{overview}</div>
            )}
            <InquiryButton product={product} variant={variant} />
            <p className="label-research">
              <FlaskConical size={15} strokeWidth={1.6} aria-hidden="true" />
              {guide ? 'For research use only. Do not inject.' : 'For research use only'}
            </p>
          </div>
        </div>
      </dialog>
    </>
  )
}

function ProductCard({ product: listing, initialVariant, cardRef }) {
  const [variant, setVariant] = useState(initialVariant)
  const product = variant.code ? { ...listing, code: variant.code } : listing
  const { code, image, name } = product
  const { size, samplePrice } = variant
  const dialog = useRef(null)
  const action = size ? 'View details' : 'View packaging'
  return (
    <article className="product" data-product={code} data-status={availability(variant)} ref={cardRef} tabIndex={cardRef ? -1 : undefined}>
      {image ? (
        <ProductPreview product={product} variant={variant} onSelect={setVariant} dialog={dialog} />
      ) : (
        <div className="product-placeholder" aria-hidden="true">
          <img src="/cellaris-mark.svg" width="40" height="74" alt="" />
        </div>
      )}
      {catalogFeatures.stockBadges && <StockBadge variant={variant} />}
      <div className="product-copy">
        <div className="product-meta">
          <h3>{name}</h3>
          <span className="product-code">{code}</span>
        </div>
        <div className="product-offer">
          <VialOptions product={product} size={size} onSelect={setVariant} />
          {catalogFeatures.samplePrices && <SamplePrice amount={samplePrice} />}
        </div>
        <div className="product-actions">
          {image && (
            <button className="product-details" type="button" aria-haspopup="dialog"
              aria-label={action + ' for ' + name} onClick={() => openPreview(dialog.current)}>
              <span>{action}</span>
              <ArrowRight size={17} strokeWidth={1.7} aria-hidden="true" />
            </button>
          )}
          <InquiryButton product={product} variant={variant} />
        </div>
      </div>
    </article>
  )
}

export default function Collection({ ref }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [category, setCategory] = useState(allProducts)
  const [expanded, setExpanded] = useState(false)
  const searchInput = useRef(null)
  const firstExtra = useRef(null)
  const section = useRef(null)

  function selectCategory(name) {
    setQuery('')
    setFilter('All')
    setCategory(name)
    setExpanded(false)
  }

  useImperativeHandle(ref, () => ({
    browseCategory(name = allProducts, initial = false) {
      selectCategory(name)
      if (!initial) section.current.focus({ preventScroll: true })
      section.current.scrollIntoView({ behavior: initial ? 'instant' : 'auto' })
    },
  }), [])

  const term = searchable(query)
  const matches = catalogFeatures.availabilityFilter &&
    Object.fromEntries(filters.map(label => [label, matchProducts(term, category, label)]))
  const results = matches ? matches[filter] : matchProducts(term, category, 'All')
  const visible = expanded ? results : results.slice(0, previewCount)

  function toggleProducts(event) {
    const button = event.currentTarget
    setExpanded(!expanded)
    // Keep the next keyboard stop and the viewport close to the changed row.
    requestAnimationFrame(() => {
      if (expanded) {
        button.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      } else {
        firstExtra.current?.focus({ preventScroll: true })
        firstExtra.current?.scrollIntoView({ block: 'nearest' })
      }
    })
  }

  function changeSearch(value) {
    setQuery(value)
    setExpanded(false)
  }

  function chooseCategory(label) {
    // Keep a shareable category URL without scrolling away from the pills.
    const href = categoryLinks.find(link => link.name === label)?.href ?? '#collection'
    window.history.replaceState(window.history.state, '', href)
    selectCategory(label)
  }

  function resetSearch() {
    chooseCategory(allProducts)
    searchInput.current.focus()
  }

  return (
    <section ref={section} id="collection" className="collection wrap section-space" aria-labelledby="collection-title" tabIndex={-1}>
      <div className="collection-heading">
        <div>
          <h2 id="collection-title">The peptide <em>collection</em></h2>
          {(catalogFeatures.samplePrices || catalogFeatures.stockBadges || catalogFeatures.availabilityFilter) && (
            <p className="catalog-note">Prices and stock levels are for preview only.</p>
          )}
        </div>
        <div className="product-search" role="search" aria-label="Peptide collection">
          <Search size={18} aria-hidden="true" />
          <input
            id="product-search"
            type="search"
            ref={searchInput}
            aria-label="Search by product name, category, code, or vial size"
            placeholder="Search products by name or category..."
            value={query}
            onChange={event => changeSearch(event.target.value)}
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => {
              changeSearch('')
              searchInput.current.focus()
            }}>
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="collection-tools">
        <div className="product-pills" role="group" aria-label="Browse by category">
          {categories.map(name => (
            <button key={name} type="button" aria-pressed={category === name}
              onClick={() => chooseCategory(name)}>
              {name}
            </button>
          ))}
        </div>

        <div className="collection-summary">
          <p className="product-count" role="status" aria-atomic="true">
            {results.length > previewCount
              ? <>Showing {visible.length} of {results.length} products</>
              : <>{results.length} {results.length === 1 ? 'product' : 'products'}</>}
          </p>
          {catalogFeatures.availabilityFilter && (
            <label className="stock-filter" data-active={filter !== 'All'}>
              <SlidersHorizontal size={16} strokeWidth={1.7} aria-hidden="true" />
              <span aria-hidden="true">{filter === 'All' ? 'Availability' : filter}</span>
              <ChevronDown size={15} aria-hidden="true" />
              <select aria-label="Filter by availability" value={filter} onChange={event => {
                setFilter(event.target.value)
                setExpanded(false)
              }}>
                {filters.map(label => (
                  <option key={label} value={label}>
                    {label === 'All' ? 'All statuses' : label} ({matches[label].length})
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>

      {visible.length ? (
        <div className="products" id="collection-products">
          {visible.map(({ product, initialVariant }, index) => (
            <ProductCard
              key={initialVariant.code ? initialVariant.code + ':' + term : product.code + (initialVariant.size ?? '')}
              product={product}
              initialVariant={initialVariant}
              cardRef={index === previewCount ? firstExtra : undefined}
            />
          ))}
        </div>
      ) : (
        <div className="collection-empty">
          <p>No products match your selection.</p>
          <button type="button" onClick={resetSearch}>Show all products</button>
        </div>
      )}
      {results.length > previewCount && (
        <button
          className="collection-toggle"
          type="button"
          aria-controls="collection-products"
          aria-expanded={expanded}
          onClick={toggleProducts}
        >
          {expanded ? 'See less' : 'See more'}
          <ChevronDown size={18} aria-hidden="true" />
        </button>
      )}
    </section>
  )
}
