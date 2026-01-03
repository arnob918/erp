"use client";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type InvoiceItem = {
  id: string;
  quantity: number;
  unitPrice: number;
  total: number;
  product: { name: string; unit: string | null };
};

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
  items: InvoiceItem[];
};

type CompanyInfo = {
  name: string;
  address: string;
  phone: string;
  altPhone?: string;
  bin?: string;
  email?: string;
  contactPerson?: string;
};

const DEFAULT_COMPANY: CompanyInfo = {
  name: "IT Nest Solution",
  address: "TA-40, Baishakhi Sarani, Mirpur, Dhaka",
  phone: "017361906356",
  altPhone: "01337637291",
  bin: "007269494-0101",
  email: "info@itnestsolution.net",
  contactPerson: "Md. Ohidul Islam",
};

export function generateInvoicePDF(invoice: Invoice, company: CompanyInfo = DEFAULT_COMPANY) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Colors
  const headerBlue = [79, 129, 189] as [number, number, number];
  const lightBlue = [220, 230, 241] as [number, number, number];
  
  // ========== HEADER SECTION ==========
  // Company Name (logo area)
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...headerBlue);
  doc.text(company.name.toUpperCase(), 14, 20);
  
  // Bill title
  doc.setFontSize(28);
  doc.setTextColor(...headerBlue);
  doc.text("Bill", pageWidth - 40, 25);
  
  // Company address and phone
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(0, 0, 0);
  doc.text(company.address, 14, 28);
  doc.text(`Phone :- ${company.phone}`, 14, 33);
  if (company.altPhone) doc.text(`       ${company.altPhone}`, 41, 38);
  if (company.bin) doc.text(`Bin:- ${company.bin}`, 14, 43);
  
  // Date box (right side)
  const dateBoxX = pageWidth - 70;
  const dateBoxY = 30;
  
  // Date table
  doc.setDrawColor(...headerBlue);
  doc.setLineWidth(0.5);
  
  // Date row
  doc.rect(dateBoxX, dateBoxY, 25, 8);
  doc.rect(dateBoxX + 25, dateBoxY, 35, 8);
  doc.setFontSize(9);
  doc.text("Date:-", dateBoxX + 2, dateBoxY + 5.5);
  doc.text(new Date(invoice.invoiceDate).toLocaleDateString("en-GB"), dateBoxX + 32, dateBoxY + 5.5);
  
  // Invoice No row
  doc.rect(dateBoxX, dateBoxY + 8, 25, 8);
  doc.rect(dateBoxX + 25, dateBoxY + 8, 35, 8);
  doc.text("Invoice No:-", dateBoxX + 2, dateBoxY + 13.5);
  const invoiceNum = invoice.invoiceNo.split("-")[1] || invoice.invoiceNo;
  doc.text(invoiceNum, dateBoxX + 42, dateBoxY + 13.5, { align: "center" });
  
  // Due Date row
  doc.rect(dateBoxX, dateBoxY + 16, 25, 8);
  doc.rect(dateBoxX + 25, dateBoxY + 16, 35, 8);
  doc.text("Due Date:-", dateBoxX + 2, dateBoxY + 21.5);
  const dueDate = invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString("en-GB") : "-";
  doc.text(dueDate, dateBoxX + 32, dateBoxY + 21.5);
  
  // ========== BILL TO SECTION ==========
  const billToY = 60;
  doc.setFillColor(...headerBlue);
  doc.rect(14, billToY, 40, 7, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Bill To", 16, billToY + 5);
  
  // Client details
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(invoice.client.name, 14, billToY + 14);
  if (invoice.client.address) {
    const addressLines = doc.splitTextToSize(invoice.client.address, 100);
    doc.text(addressLines, 14, billToY + 20);
  }
  doc.text(invoice.client.phone, 14, billToY + (invoice.client.address ? 32 : 20));
  
  // ========== ITEMS TABLE ==========
  const tableStartY = billToY + 40;
  
  // Prepare table data
  const tableBody: (string | number)[][] = [];
  invoice.items.forEach((item, index) => {
    tableBody.push([
      index + 1,
      item.product.name,
      item.product.unit || "Noc",
      item.quantity,
      item.unitPrice,
      item.total,
    ]);
  });
  
  // Add empty rows to fill up to 5 rows
  while (tableBody.length < 5) {
    tableBody.push([tableBody.length + 1, "", "", "", "", ""]);
  }
  
  autoTable(doc, {
    startY: tableStartY,
    head: [["SN", "Description", "Unit", "Quantity", "Unit Price", "Total Price"]],
    body: tableBody,
    theme: "grid",
    headStyles: {
      fillColor: headerBlue,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
      fontSize: 9,
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 12 },
      1: { halign: "left", cellWidth: 70 },
      2: { halign: "center", cellWidth: 20 },
      3: { halign: "center", cellWidth: 22 },
      4: { halign: "right", cellWidth: 28 },
      5: { halign: "right", cellWidth: 28 },
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 0) {
        data.cell.styles.fillColor = lightBlue;
        data.cell.styles.fontStyle = "bold";
      }
    },
  });
  
  // Get the final Y position after the table
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const finalY = (doc as any).lastAutoTable.finalY + 5;
  
  // ========== TOTALS SECTION ==========
  const totalsX = pageWidth - 80;
  const subtotal = invoice.subtotal;
  const taxAmount = invoice.tax;
  const taxRate = subtotal > 0 ? ((taxAmount / subtotal) * 100).toFixed(0) + "%" : "0%";
  const discount = invoice.discount;
  const total = invoice.total;
  
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  
  // Sub total
  doc.text("Sub total", totalsX, finalY);
  doc.text(subtotal.toLocaleString(), pageWidth - 20, finalY, { align: "right" });
  
  // Taxable
  doc.text("Taxable", totalsX, finalY + 6);
  doc.text(taxAmount.toLocaleString(), pageWidth - 20, finalY + 6, { align: "right" });
  
  // Tax rate
  doc.text("Tax rate", totalsX, finalY + 12);
  doc.text(taxRate, pageWidth - 20, finalY + 12, { align: "right" });
  
  // Discount/Other
  doc.text("Other", totalsX, finalY + 18);
  doc.text(discount > 0 ? `-${discount.toLocaleString()}` : "0", pageWidth - 20, finalY + 18, { align: "right" });
  
  // Divider line
  doc.setDrawColor(0);
  doc.line(totalsX, finalY + 21, pageWidth - 14, finalY + 21);
  
  // Total
  doc.setFont("helvetica", "bold");
  doc.text("Total", totalsX, finalY + 27);
  doc.text(total.toLocaleString(), pageWidth - 20, finalY + 27, { align: "right" });
  
  // ========== OTHER COMMENTS ==========
  const commentsY = finalY;
  doc.setFont("helvetica", "bold");
  doc.setFillColor(...headerBlue);
  doc.rect(14, commentsY - 5, 55, 6, "F");
  doc.setTextColor(255, 255, 255);
  doc.text("OTHER COMMENTS", 16, commentsY - 1);
  
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  
  // Draw comments box
  doc.setDrawColor(...headerBlue);
  doc.rect(14, commentsY + 1, 90, 25);
  
  // Comments text
  const comments = [
    "1. Total payment due in 30 days.",
    "2. Please include the invoice number of your check",
  ];
  comments.forEach((comment, i) => {
    doc.text(comment, 16, commentsY + 7 + (i * 5));
  });
  
  // ========== MAKE CHECKS PAYABLE TO ==========
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("Make all checks payable to", pageWidth / 2 + 30, finalY + 36, { align: "center" });
  doc.text(company.name, pageWidth / 2 + 30, finalY + 42, { align: "center" });
  
  // ========== FOOTER ==========
  const footerY = finalY + 55;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("If you have any question about this invoice please contact", pageWidth / 2, footerY, { align: "center" });
  doc.text(`${company.contactPerson}, ${company.phone}, Email :- ${company.email}`, pageWidth / 2, footerY + 5, { align: "center" });
  
  doc.setFont("helvetica", "bold");
  doc.text("Thank you for your Business!", pageWidth / 2, footerY + 12, { align: "center" });
  
  // Save the PDF
  doc.save(`Invoice-${invoice.invoiceNo}.pdf`);
}
