# Redefine Uniforms & Fabrics — Inventory & Billing Software

Working prototype of the inventory, production and multi-channel billing system for
**Redefine Uniforms and Fabrics** (school uniform manufacturing and distribution, Surat).

Built with **React + Vite + TypeScript + Tailwind CSS v4**.
**All data is stored in the browser's `localStorage`** — no database, no server, no internet needed.
That is deliberate: it is also what makes camp billing work with zero connectivity.

---

## 1. Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run typecheck  # types only
```

---

## 2. What the client actually asked for

From the written brief and the recorded conversation:

| Need | How it is handled |
| --- | --- |
| Fabric purchase into godown | **Fabric Purchase** — purchase entry raises godown fabric stock |
| Fabric out for dyeing **or** direct stitching | **Dyeing & Job Work** — dispatch reduces fabric, receipt adds finished pieces |
| Finished uniforms logged into the godown | Job work receipt adds pieces to `Main Godown` |
| School-wise stock distribution | **Schools & Allocation** + stock transfer between locations |
| B2B: one bulk bill for 1,000 students | Billing → *B2B — school bulk*, editable rates per line |
| B2C: parents buy at the showroom | Billing → *Showroom retail* |
| B2C: 2-day camp inside the school | Billing → *School camp*, billed from that camp's own stock |
| Zero internet in the school room | Nothing ever calls a server. Bills save instantly on the device |
| 150–200 parents in a queue | Tap-to-add tiles, type-and-Enter, `F2` new bill, `F9` save, no network wait |
| 3–5 locations during Jun–Sep peak | Per-location stock columns + file-based sync packets |

### Commercials mentioned in the call (for your reference, not in the software)

Base price **₹2,00,000**, customisation charged on top; client's current vendor is shutting down;
they asked for a demo (Monday was offered). Nothing about pricing is coded into the app.

---

## 3. Modules

1. **Dashboard** — stock value, today's billing, re-order alerts, pending sync, and the
   five-stage production pipeline with live counts.
2. **Fabric Purchase** — supplier, fabric, qty, rate, bill no.; fabric master with re-order levels.
3. **Dyeing & Job Work** — dispatch to vendor (Dyeing / Stitching), expected return, partial or
   full receipt of finished pieces, fabric consumption for wastage tracking.
4. **Godown Stock** — finished uniforms size-wise per location, fabric stock, transfers between
   locations, manual adjustments (damage, physical count, opening stock), new item master.
5. **Schools & Allocation** — school tie-up with its distribution model (B2B / Showroom / Camp),
   student count, camp dates, and pieces allocated per counter.
6. **New Bill** — the three billing models in one fast counter screen.
7. **All Invoices** — searchable register with channel, counter and sync status filters; print.
8. **Offline Sync** — export/import sync packets, mark-as-synced, pending queue.
9. **Reports** — billing by channel, by counter, school-wise summary, fastest-moving sizes,
   stock valuation.
10. **Settings** — company details for the invoice header, GST rate, device name, locations,
    backup/restore, clear bills, reset sample data.

---

## 4. Data model & flow

Single typed object (`src/types/index.ts`) persisted under the key `ruf_data_v1`:

```
meta         company, GST rate, device name, active location, invoice sequences, last sync
locations[]  godown | showroom | camp   (each holds its own stock)
schools[]    tie-up + distribution model + camp dates
fabrics[]    raw fabric, unit (mtr/kg), rate, stock, re-order level
items[]      one finished SKU = garment × size × school, with stock PER LOCATION
purchases[]  fabric received into the godown
jobwork[]    fabric out to vendor + returns[] of finished pieces
allocations[] what is set aside for which school, sold from which counter
invoices[]   every bill, with synced: true|false
ledger[]     append-only movement log (last 500 entries)
```

Flow through the system:

```
Purchase ──▶ fabric.stock +            (Fabric Purchase)
fabric.stock − ──▶ Job Work out        (Dyeing / Stitching)
Job Work in ──▶ item.stock[godown] +   (finished uniforms logged)
Transfer ──▶ item.stock[camp/showroom] (school-wise allocation)
Bill ──▶ item.stock[that counter] −  +  invoice (synced:false)
Sync ──▶ invoice.synced = true  /  imported bills deduct that counter's stock
```

Stock is **per location**, so a showroom bill can never consume camp stock, and every movement
also writes a ledger row — which is what makes multi-location reconciliation possible.

---

## 5. Offline-sync architecture

The prototype is **offline-first by construction**: the UI reads and writes only `localStorage`,
so a camp device behaves identically with or without internet.

Sync is **file-based**, which works even where there is no network at all:

1. **Bill offline at the camp.** Each bill is written to the device and marked `synced: false`.
2. **Export a sync packet.** `Offline Sync → Export` produces
   `ruf-sync-<device>-<date>.json` (`format: "RUF-SYNC-PACKET"`) containing the pending invoices.
3. **Import at the main office.** The office machine imports the file; bills are matched by
   invoice number, so **re-importing the same packet is safe** — duplicates are skipped and stock
   is never deducted twice.
4. **Stock and reports line up**, as if the bills had been raised online.

Invoice numbers never collide because each channel has its own series and each device is named:
`RUF/B2B/26/0001`, `RUF/RTL/26/0001`, `RUF/CMP/26/0001`.

### When this moves to a real backend

Only two files change: `src/store/storage.ts` (persistence) and `src/store/StoreContext.tsx`
(actions). Recommended production shape:

- Local SQLite/IndexedDB per device + an outbox queue (what `synced: false` already models).
- Server assigns nothing; devices keep their own number series (prefix per device/channel).
- Stock as an **append-only movement ledger**, never a mutable quantity — concurrent counters
  then reconcile by replaying movements instead of overwriting each other.
- Sync = push outbox, pull master data (items, schools, rates), last-write-wins on masters only.

---

## 6. Edge cases & clarifications needed before full coding

### Billing & tax
1. Are the uniform prices **inclusive or exclusive of GST**? (Prototype adds GST on top at 5%.)
2. GST rate per item — garments above ₹1,000 attract a different slab. Needed per SKU?
3. B2B bills: credit terms, part payments, and a receipt/ledger module — in scope?
4. Do parents at camps need **GST-compliant retail invoices**, or will a simple bill do?
5. Invoice format: pre-printed stationery, thermal 3-inch printer, or A4? (Prototype prints A4.)

### Stock & production
6. Are uniform sets ("1 set = shirt + pant") sold as a single item or separate lines?
7. Fabric → garment **consumption norms** per size (for automatic fabric costing)?
8. Job work **rate per piece** per vendor, and vendor payment tracking — in scope?
9. How should **size exchanges and returns** at a camp be billed? (Very common; not yet built.)
10. Who can adjust stock, and should adjustments need approval?

### Camps & multi-location
11. At a camp, do **two or more billing devices** run at the same counter? If yes, they must get
    different device names, else numbering clashes.
12. Will a camp device ever bill a school it was not stocked for?
13. Should a camp device carry the **whole catalogue** or only that school's items?
14. Does the client want **student-wise verification** at camps (roll number / class list import)
    so one parent cannot collect twice?
15. Internet at the showroom — is it reliable enough for the showroom to be the "master"?

### Operations
16. How many users, and what roles (owner / counter staff / godown keeper)?
17. Is **Tally or any accounting export** required?
18. Do they need **SMS/WhatsApp bill sharing** to parents (needs internet; queue when offline)?
19. Barcode or QR on uniform tags for faster camp billing?
20. Data backup policy — the client's previous vendor is shutting down, so an **export they own**
    (already built: Settings → Download backup) should be contractual.

---

## 7. Project structure

```
src/
  app/nav.ts                  navigation + page titles in one place
  components/
    layout/                   AppShell, Sidebar, Topbar
    ui/                       Button, Card, Badge, Field, Modal, Table, Toast, Bits (Stat/Meter/…)
    InvoiceSheet.tsx          the printable invoice
    PrintPortal.tsx           prints only the invoice, never the app
  lib/                        format (₹ / dates), words (amount in words), utils, useOnline, seed
  pages/                      one file per module
  store/
    storage.ts                the ONLY localStorage code
    StoreContext.tsx          all write actions (stock, job work, invoices, sync)
    selectors.ts              all derived figures (stats, reports)
  types/index.ts              the whole domain model
```

### Design system

Navy `ink-*` (trust) + gold `gold-*` (action) + maroon `maroon-*` (school accent), Inter for text
and Sora for headings — tokens live in `src/index.css` under `@theme`, so the palette can be
re-skinned in one file. Touch targets are ≥ 40 px for tablet use at camps, every control is a real
`button`/`input` with a label, and money is always tabular-figure aligned.

### Keyboard shortcuts (for queue speed)

| Key | Action |
| --- | --- |
| `F2` | Jump to a new bill from anywhere |
| `Enter` in item search | Add the first matching item |
| `F9` | Save the bill and open the print preview |
| `Esc` | Close any dialog |
