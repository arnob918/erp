"use client";

import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { generateInvoicePDF } from "@/lib/pdf/invoice-pdf";

type Invoice = {
  id: string;
  invoiceNo: string;
  invoiceDate: Date;
  dueDate: Date | null;
  saleType: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paidAmount: number;
  dueAmount: number;
  notes: string | null;
  client: {
    name: string;
    phone: string;
    address: string | null;
    code: string;
  };
  items: {
    id: string;
    quantity: number;
    unitPrice: number;
    total: number;
    product: { name: string; unit: string | null };
  }[];
};

export function InvoicePDFDownload({ invoice }: { invoice: Invoice }) {
  function handleDownload() {
    generateInvoicePDF(invoice);
  }

  return (
    <Button 
      onClick={handleDownload}
      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25"
    >
      <FileDown className="mr-2 h-4 w-4" />Download PDF
    </Button>
  );
}
