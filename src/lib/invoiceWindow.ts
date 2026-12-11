/**
 * Opens an invoice as its own page in a new browser tab.
 * Same origin, so the new tab reads the very same localStorage data.
 * `print: true` pops the browser's Print / Save-as-PDF dialog once it renders.
 */
export function openInvoiceTab(invoiceId: string, print = false) {
  const base = `${window.location.origin}${window.location.pathname}`
  const url = `${base}#/invoice/${invoiceId}${print ? '?print=1' : ''}`
  const win = window.open(url, '_blank', 'noopener')
  if (!win) {
    // Pop-up blocked — fall back to this tab so the bill is never lost.
    window.location.hash = `#/invoice/${invoiceId}`
  }
}
