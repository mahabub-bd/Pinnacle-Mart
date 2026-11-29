'use client';

import { Document, Image, Page, PDFDownloadLink, PDFViewer, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { AdminInvoice } from './invoices-manager';

const green = '#20c878';
const styles = StyleSheet.create({
  page: { paddingTop: 54, paddingHorizontal: 42, paddingBottom: 52, fontSize: 9, fontFamily: 'Helvetica', color: '#111827', backgroundColor: '#ffffff' },
  ribbon: { position: 'absolute', top: 20, left: -35, width: 126, height: 28, backgroundColor: green, transform: 'rotate(-45deg)', alignItems: 'center', justifyContent: 'center' },
  ribbonText: { color: '#ffffff', fontSize: 10, fontWeight: 700, textTransform: 'uppercase' },
  header: { flexDirection: 'row', justifyContent: 'space-between', minHeight: 142 },
  seller: { width: '49%', paddingTop: 2 },
  logo: { width: 180, height: 46, objectFit: 'contain', objectPosition: 'left center', marginBottom: 7 },
  sellerName: { fontSize: 10, fontWeight: 700, marginBottom: 4 },
  sellerLine: { fontSize: 9, color: '#17304b', lineHeight: 1.45 },
  invoiceHead: { width: '48%', alignItems: 'flex-end' },
  title: { fontSize: 28, fontWeight: 400, letterSpacing: 1.1, marginTop: 6, marginBottom: 8 },
  number: { fontSize: 10, fontWeight: 700 },
  balanceLabel: { fontSize: 8, fontWeight: 700, marginTop: 24, marginBottom: 4 },
  balance: { fontSize: 12, fontWeight: 700 },
  infoRow: { flexDirection: 'row', marginTop: 5, width: '100%', justifyContent: 'flex-end' },
  infoLabel: { width: 92, textAlign: 'right', color: '#26384b', marginRight: 48 },
  infoValue: { width: 94, textAlign: 'right' },
  body: { flexGrow: 1 },
  clientBlock: { minHeight: 77, width: '50%' },
  clientName: { color: '#3478f6', fontSize: 10, fontWeight: 700, marginBottom: 4 },
  clientLine: { fontSize: 9, color: '#17304b', lineHeight: 1.45 },
  table: { marginTop: 1 },
  tableHead: { flexDirection: 'row', backgroundColor: '#3d3d3b', color: '#ffffff', paddingVertical: 9, paddingHorizontal: 12 },
  tableHeadText: { color: '#ffffff', fontSize: 8, fontWeight: 700 },
  tableRow: { flexDirection: 'row', paddingTop: 11, paddingBottom: 7, paddingHorizontal: 12 },
  colIndex: { width: '6%' },
  colDesc: { width: '54%' },
  colQty: { width: '10%', textAlign: 'right' },
  colRate: { width: '14%', textAlign: 'right' },
  colAmount: { width: '16%', textAlign: 'right' },
  itemDescription: { color: '#18314d', lineHeight: 1.5 },
  itemSub: { color: '#657080', marginTop: 3 },
  divider: { height: 1, backgroundColor: '#b6b6b6', marginTop: 4 },
  totals: { width: 264, alignSelf: 'flex-end', marginTop: 2 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, paddingHorizontal: 7 },
  totalLabel: { fontSize: 9 },
  totalValue: { width: 100, textAlign: 'right', fontSize: 9 },
  discountValue: { color: '#111827' },
  paidValue: { color: '#ef4444' },
  finalRow: { backgroundColor: '#f3f3f3', paddingVertical: 13, paddingHorizontal: 12, marginTop: 1 },
  finalText: { fontWeight: 700 },
  footer: { position: 'absolute', bottom: 24, left: 42, right: 42, borderTopWidth: 1, borderTopColor: '#e5e7eb', paddingTop: 8, flexDirection: 'row', justifyContent: 'space-between' },
  footerThanks: { fontSize: 8, color: '#17304b' },
  footerContact: { fontSize: 8, color: '#657080', textAlign: 'right' },
});

function money(minor: number): string {
  return (minor / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function dateOf(value: string): string {
  return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function InvoicePdf({ invoice, siteName, siteEmail, sitePhone, siteAddress }: {
  invoice: AdminInvoice;
  siteName: string;
  siteEmail: string;
  sitePhone: string;
  siteAddress: string;
}) {
  const isPaid = invoice.status === 'PAID' || invoice.dueMinor <= 0;
  const discountApplied = invoice.discountMinorApplied ?? Math.min(invoice.discountMinor, invoice.subtotalMinor);

  return (
    <Document title={invoice.number}>
      <Page size="A4" style={styles.page}>
        {isPaid ? <View style={styles.ribbon}><Text style={styles.ribbonText}>Paid</Text></View> : null}
        <View style={styles.header}>
          <View style={styles.seller}>
            <Image src="/brand/pinnacle-mart-on-light.png" style={styles.logo} />
            <Text style={styles.sellerName}>{siteName}</Text>
            <Text style={styles.sellerLine}>{siteAddress}</Text>
            <Text style={styles.sellerLine}>{sitePhone}</Text>
            <Text style={styles.sellerLine}>{siteEmail}</Text>
            <Text style={styles.sellerLine}>https://pinnaclemart.app</Text>
          </View>
          <View style={styles.invoiceHead}>
            <Text style={styles.title}>INVOICE</Text>
            <Text style={styles.number}># {invoice.number}</Text>
            <Text style={styles.balanceLabel}>Balance Due</Text>
            <Text style={styles.balance}>BDT{money(invoice.dueMinor)}</Text>
          </View>
        </View>

        <View style={styles.body}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <View style={styles.clientBlock}>
              <Text style={styles.clientName}>{invoice.clientName}</Text>
              {invoice.clientAddress ? <Text style={styles.clientLine}>{invoice.clientAddress}</Text> : null}
              {invoice.clientEmail ? <Text style={styles.clientLine}>{invoice.clientEmail}</Text> : null}
              {invoice.clientPhone ? <Text style={styles.clientLine}>{invoice.clientPhone}</Text> : null}
            </View>
            <View style={{ paddingBottom: 7 }}>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>Invoice Date :</Text><Text style={styles.infoValue}>{dateOf(invoice.issueDate)}</Text></View>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>Terms :</Text><Text style={styles.infoValue}>Due on Receipt</Text></View>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>Due Date :</Text><Text style={styles.infoValue}>{dateOf(invoice.dueDate)}</Text></View>
              {invoice.usdToBdtRate && invoice.usdToBdtRate > 0 ? (
                <View style={styles.infoRow}><Text style={styles.infoLabel}>USD Rate :</Text><Text style={styles.infoValue}>BDT {invoice.usdToBdtRate.toLocaleString('en-US')}</Text></View>
              ) : null}
            </View>
          </View>

          <View style={styles.table}>
            <View style={styles.tableHead}>
              <Text style={[styles.tableHeadText, styles.colIndex]}>#</Text>
              <Text style={[styles.tableHeadText, styles.colDesc]}>Description</Text>
              <Text style={[styles.tableHeadText, styles.colQty]}>Qty</Text>
              <Text style={[styles.tableHeadText, styles.colRate]}>Rate</Text>
              <Text style={[styles.tableHeadText, styles.colAmount]}>Amount</Text>
            </View>
            {invoice.items.map((item, index) => (
              <View key={item.id ?? `${item.description}-${index}`} style={styles.tableRow} wrap={false}>
                <Text style={styles.colIndex}>{index + 1}</Text>
                <View style={styles.colDesc}>
                  <Text style={styles.itemDescription}>{item.description}</Text>
                  {index === 0 && invoice.notes ? <Text style={styles.itemSub}>{invoice.notes}</Text> : null}
                </View>
                <Text style={styles.colQty}>{item.quantity.toFixed(2)}</Text>
                <Text style={styles.colRate}>{money(item.unitPriceMinor)}</Text>
                <Text style={styles.colAmount}>{money(item.quantity * item.unitPriceMinor)}</Text>
              </View>
            ))}
          </View>
          <View style={styles.divider} />

          <View style={styles.totals}>
            <View style={styles.totalRow}><Text style={styles.totalLabel}>Sub Total</Text><Text style={styles.totalValue}>{money(invoice.subtotalMinor)}</Text></View>
            {discountApplied > 0 ? <View style={styles.totalRow}><Text style={styles.totalLabel}>Discount</Text><Text style={[styles.totalValue, styles.discountValue]}>(-) {money(discountApplied)}</Text></View> : null}
            {invoice.taxRate > 0 ? <View style={styles.totalRow}><Text style={styles.totalLabel}>VAT ({invoice.taxRate}%)</Text><Text style={styles.totalValue}>{money(invoice.totalMinor - invoice.subtotalMinor + discountApplied)}</Text></View> : null}
            <View style={styles.totalRow}><Text style={[styles.totalLabel, styles.finalText]}>Total</Text><Text style={[styles.totalValue, styles.finalText]}>BDT{money(invoice.totalMinor)}</Text></View>
            {invoice.paidMinor > 0 ? <View style={styles.totalRow}><Text style={styles.totalLabel}>Payment Made</Text><Text style={[styles.totalValue, styles.paidValue]}>(-) {money(invoice.paidMinor)}</Text></View> : null}
            <View style={[styles.totalRow, styles.finalRow]}><Text style={[styles.totalLabel, styles.finalText]}>Balance Due</Text><Text style={[styles.totalValue, styles.finalText]}>BDT{money(invoice.dueMinor)}</Text></View>
          </View>
        </View>
        <View style={styles.footer} fixed>
          <Text style={styles.footerThanks}>Thank you for choosing {siteName}.</Text>
          <Text style={styles.footerContact}>{siteEmail}  ·  {sitePhone}</Text>
        </View>
      </Page>
    </Document>
  );
}

/** Rendered via next/dynamic with ssr:false — @react-pdf/renderer is client-only. */
export function PdfFrame(props: Parameters<typeof InvoicePdf>[0]) {
  return (
    <PDFViewer style={{ flex: 1, border: 'none' }}>
      <InvoicePdf {...props} />
    </PDFViewer>
  );
}

export function PdfDownloadButton(props: Parameters<typeof InvoicePdf>[0]) {
  return (
    <PDFDownloadLink
      className="icon-action"
      document={<InvoicePdf {...props} />}
      fileName={`${props.invoice.number}.pdf`}
      aria-label={`Download PDF for invoice ${props.invoice.number}`}
      title="Download PDF"
    >
      {({ loading }) => <span className="text-[10px] font-semibold">{loading ? '…' : 'PDF'}</span>}
    </PDFDownloadLink>
  );
}
