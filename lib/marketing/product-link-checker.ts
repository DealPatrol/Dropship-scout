export const PRODUCT_LINK_CHECKER_PATH = '/tools/product-link-checker'
export const PRODUCT_LINK_CHECKER_TITLE = 'Product link checker: price and margin from any product page'
export const PRODUCT_LINK_CHECKER_DESCRIPTION =
  'Paste a competitor or supplier product link. See the title, price, image, brand and stock it publishes, then the margin at that price. Free, no signup.'

export const PRODUCT_LINK_CHECKER_FAQS = [
  {
    question: 'Which stores does it read?',
    answer: 'Any public product page that publishes its details the standard way: schema.org Product data, Open Graph product tags, or microdata. Most Shopify, WooCommerce, BigCommerce and Wix stores do. Shopify stores without that markup are read from their public product file. Some marketplaces block automated readers; for those, type the price into the profit calculator.',
  },
  {
    question: 'Is the price live?',
    answer: 'It is the price the page published when you clicked Check. Sale prices, variants, coupons, shipping and tax at checkout can differ. Nothing is saved and the page is not watched afterwards.',
  },
  {
    question: 'How is the margin worked out?',
    answer: 'The page price is treated as your selling price. Your supplier cost and an estimated card fee of 2.9% plus $0.30 come off it. Shipping, ads, refunds and platform fees are not included here; the full profit calculator adds them.',
  },
  {
    question: 'Is it OK to check a competitor’s page?',
    answer: 'It reads one public page once, the same way a shopper’s browser does, and only the product details the store chose to publish. It does not log in, crawl the store, or copy images to your listing.',
  },
] as const

export function profitCalculatorLink(price: number | null, cost: string) {
  const query = new URLSearchParams()
  if (price != null) query.set('price', price.toFixed(2))
  const c = cost.trim()
  if (c && Number.isFinite(Number(c))) query.set('cost', c)
  const text = query.toString()
  return `/tools/dropshipping-profit-calculator${text ? `?${text}` : ''}`
}
