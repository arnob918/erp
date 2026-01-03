"use client";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { FileDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { getInvoiceById } from "@/actions/invoices";
import { generateInvoicePDF } from "@/lib/pdf/invoice-pdf";
import { toast } from "sonner";

export function DownloadInvoiceButton({ invoiceId }: { invoiceId: string }) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleDownload() {
    setIsLoading(true);
    try {
      const invoice = await getInvoiceById(invoiceId);
      if (!invoice) {
        toast.error("Invoice not found");
        return;
      }

      // Serialize Decimal fields
      const serializedInvoice = {
        ...invoice,
        subtotal: invoice.subtotal.toNumber(),
        tax: invoice.tax.toNumber(),
        discount: invoice.discount.toNumber(),
        total: invoice.total.toNumber(),
        paidAmount: invoice.paidAmount.toNumber(),
        dueAmount: invoice.dueAmount.toNumber(),
        items: invoice.items.map(item => ({
          ...item,
          unitPrice: item.unitPrice.toNumber(),
          discount: item.discount.toNumber(),
          total: item.total.toNumber(),
        })),
      };

      generateInvoicePDF(serializedInvoice);
      toast.success("Invoice PDF downloaded");
    } catch {
      toast.error("Failed to download invoice");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <DropdownMenuItem onClick={handleDownload} disabled={isLoading} className="cursor-pointer">
      {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileDown className="mr-2 h-4 w-4" />}
      Download PDF
    </DropdownMenuItem>
  );
}
