import { useEffect, useState } from "react";
import { matches } from "../../lib/search";
import { useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { api, errMsg } from "../../lib/api";
import { fmtDateTime, money } from "../../lib/format";
import { InvoiceModal, ReceiptModal } from "../../components/InvoiceModals";
import { FillPage, Badge, Button, DataTable, ErrorNote, Input, PageTitle, Panel, Spinner } from "../../components/ui";

export default function Billing() {
  const [params, setParams] = useSearchParams();
  const [invoices, setInvoices] = useState(null);
  const [creating, setCreating] = useState(!!params.get("booking"));
  const [viewing, setViewing] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const load = () => api.get("/invoices").then((r) => setInvoices(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);

  const closeCreate = () => { setCreating(false); if (params.get("booking")) setParams({}); };

  if (!invoices) return <Spinner />;
  const q = search.trim().toLowerCase();
  const shown = q ? invoices.filter((i) => matches(`${i.invoice_no} ${i.customer?.name || ""} ${i.customer?.phone || ""} ${i.customer?.email || ""} ${i.payment_method} ${i.staff?.name || ""} ${(i.items || []).map((x) => x.name).join(" ")}`, q)) : invoices;
  return (
    <FillPage>
      <PageTitle title="Billing" subtitle="Invoices, e-bills and receipts" actions={<Button onClick={() => setCreating(true)}><Plus size={14} /> New invoice</Button>} />
      <ErrorNote>{error}</ErrorNote>
      <Panel fill>
        <div className="shrink-0 border-b border-border p-3"><Input placeholder="Search invoice no., customer, phone, service or payment…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search invoices" /></div>
        <DataTable rows={shown} onRowClick={setViewing} empty={q ? "No invoices match your search." : "No invoices yet."} columns={[
          { key: "invoice_no", header: "Invoice", render: (i) => <span className="font-medium">{i.invoice_no}</span> },
          { key: "customer", header: "Customer", render: (i) => i.customer?.name },
          { key: "date", header: "Date", render: (i) => fmtDateTime(i.created_at) },
          { key: "pay", header: "Paid via", render: (i) => <Badge>{i.payment_method}</Badge> },
          { key: "total", header: "Total", className: "text-right", render: (i) => <span className="font-semibold">{money(i.total)}</span> },
        ]} />
      </Panel>
      {creating && <InvoiceModal bookingId={params.get("booking")} onClose={closeCreate} onCreated={(inv) => { closeCreate(); load(); setViewing(inv); }} />}
      {viewing && <ReceiptModal invoice={viewing} onClose={() => setViewing(null)} />}
    </FillPage>
  );
}
