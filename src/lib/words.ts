const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
]
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

function under100(n: number): string {
  if (n < 20) return ONES[n]
  const t = Math.floor(n / 10)
  const o = n % 10
  return TENS[t] + (o ? ' ' + ONES[o] : '')
}

function under1000(n: number): string {
  const h = Math.floor(n / 100)
  const r = n % 100
  return [h ? ONES[h] + ' Hundred' : '', r ? under100(r) : ''].filter(Boolean).join(' ')
}

/** Indian numbering for the "Amount in words" line on invoices. */
export function amountInWords(amount: number): string {
  const n = Math.floor(Math.abs(amount))
  if (n === 0) return 'Zero Rupees Only'

  const crore = Math.floor(n / 1e7)
  const lakh = Math.floor((n % 1e7) / 1e5)
  const thousand = Math.floor((n % 1e5) / 1000)
  const rest = n % 1000

  const parts = [
    crore ? `${under1000(crore)} Crore` : '',
    lakh ? `${under1000(lakh)} Lakh` : '',
    thousand ? `${under1000(thousand)} Thousand` : '',
    rest ? under1000(rest) : '',
  ].filter(Boolean)

  return `${parts.join(' ')} Rupees Only`
}
