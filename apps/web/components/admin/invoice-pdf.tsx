'use client';

import { Document, Page, Text, View, StyleSheet, PDFViewer } from '@react-pdf/renderer';
import type { AdminInvoice } from './invoices-manager';

const styles = StyleSheet.create({
  page: { padding: 48, fontSize: 10, fontFamily: 'Helvetica', color: '#111827' },
  brand: { fontSize: 20, fontWeight: 700, marginBottom: 2 },
  brandSub: { fontSize: 9, color: '#6b7280', marginBottom: 24 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  meta: { alignItems: 'flex-end' },
  number: { fontSize: 12, fontWeight: 700 },
  metaLine: { fontSize: 9, color: '#6b7280', marginTop: 2 },
  blockTitle: { fontSize: 8, fontWeight: 700, color: '#6b7280', marginBottom: 4 },
  table: { marginTop: 8, borderTop: 2, borderTopColor: '#111827' },
  tableHead: { flexDirection: 'row', borderBottom: 1, borderBottomColor: '#e5e7eb', paddingVertical: 6 },
  tableRow: { flexDirection: 'row', borderBottom: 1, borderBottomColor: '#f3f4f6', paddingVertical: 6 },
  colDesc: { width: '56%' },
  colQty: { width: '12%', textAlign: 'right' },
  colPrice: { width: '16%', textAlign: 'right' },
  colAmount: { width: '16%', textAlign: 'right' },
  totalsBlock: { marginTop: 16, alignSelf: 'flex-end', width: 220 },
  totalsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  totalsGrand: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, paddingTop: 6, borderTop: 2, borderTopColor: '#111827', fontWeight: 700 },
  notes: { marginTop: 32, fontSize: 9, color: '#6b7280', maxWidth: 360 },
  footer: { position: 'absolute', bottom: 36, left: 48, right: 48, fontSize: 8, color: '#9ca3af', textAlign: 'center' },
  overdue: { color: '#b91c1c', fontWeight: 700 },
});

function taka(minor: number): string {
  return `৳ ${(minor / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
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
  const isOverdue = invoice.overdue;
  const statusText =
    invoice.status === 'PAID' ? 'PAID' : isOverdue ? 'OVERDUE' : invoice.status.replaceAll('_', ' ');

  return (
    <Document title={invoice.number}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.brand}>{siteName}</Text>
        <Text style={styles.brandSub}>{siteAddress}</Text>

        <View style={styles.row}>
          <View>
            <Text style={styles.blockTitle}>BILL TO</Text>
            <Text style={{ fontWeight: 700 }}>{invoice.clientName}</Text>
            {invoice.clientAddress ? <Text style={styles.metaLine}>{invoice.clientAddress}</Text> : null}
            {invoice.clientEmail ? <Text style={styles.metaLine}>{invoice.clientEmail}</Text> : null}
            {invoice.clientPhone ? <Text style={styles.metaLine}>{invoice.clientPhone}</Text> : null}
          </View>
          <View style={styles.meta}>
            <Text style={styles.number}>{invoice.number}</Text>
            <Text style={styles.metaLine}>Issued {dateOf(invoice.issueDate)}</Text>
            <Text style={styles.metaLine}>Due {dateOf(invoice.dueDate)}</Text>
            <Text style={isOverdue ? [styles.metaLine, styles.overdue] : styles.metaLine}>{statusText}</Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHead}>
            <Text style={styles.colDesc}>DESCRIPTION</Text>
            <Text style={styles.colQty}>QTY</Text>
            <Text style={styles.colPrice}>UNIT</Text>
            <Text style={styles.colAmount}>AMOUNT</Text>
          </View>
          {invoice.items.map((item) => (
            <View key={item.id ?? item.description} style={styles.tableRow}>
              <Text style={styles.colDesc}>{item.description}</Text>
              <Text style={styles.colQty}>{item.quantity}</Text>
              <Text style={styles.colPrice}>{taka(item.unitPriceMinor)}</Text>
              <Text style={styles.colAmount}>{taka(item.quantity * item.unitPriceMinor)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.totalsBlock}>
          <View style={styles.totalsRow}>
            <Text>Subtotal</Text>
            <Text>{taka(invoice.subtotalMinor)}</Text>
          </View>
          {invoice.discountMinor > 0 ? (
            <View style={styles.totalsRow}>
              <Text>Discount</Text>
              <Text>− {taka(invoice.discountMinor)}</Text>
            </View>
          ) : null}
          <View style={styles.totalsRow}>
            <Text>VAT ({invoice.taxRate}%)</Text>
            <Text>{taka(invoice.totalMinor - invoice.subtotalMinor + invoice.discountMinor)}</Text>
          </View>
          <View style={styles.totalsGrand}>
            <Text>Total</Text>
            <Text>{taka(invoice.totalMinor)}</Text>
          </View>
          <View style={styles.totalsRow}>
            <Text>Paid</Text>
            <Text>{taka(invoice.paidMinor)}</Text>
          </View>
          <View style={styles.totalsGrand}>
            <Text>Due</Text>
            <Text>{taka(invoice.dueMinor)}</Text>
          </View>
        </View>

        {invoice.notes ? <Text style={styles.notes}>{invoice.notes}</Text> : null}
        <Text style={styles.footer}>
          {siteName} · {siteEmail} · {sitePhone}
        </Text>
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
