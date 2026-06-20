import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export interface ReportData {
  complaintId: string;
  victim: string;
  category: string;
  confidence: number;
  riskScore: number;
  district?: string | null;
  createdAt: string;
  text: string;
  entities: { type: string; value: string }[];
  related: { id: string; victim_name: string | null; fraud_category: string | null; risk_score: number | null; created_at: string }[];
  recommendations: string[];
  officer?: string;
}

export function generateReportPdf(d: ReportData) {
  const doc = new jsPDF();
  const w = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(10, 30, 20);
  doc.rect(0, 0, w, 28, "F");
  doc.setTextColor(0, 230, 118);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("CFICP — Investigation Report", 12, 12);
  doc.setFontSize(9);
  doc.setTextColor(200, 220, 210);
  doc.text("Cyber Fraud Reporting & Correlation Platform", 12, 18);
  doc.text(`Case: ${d.complaintId}`, 12, 24);

  doc.setTextColor(20, 20, 20);

  let y = 38;
  doc.setFont("helvetica", "bold"); doc.setFontSize(11);
  doc.text("Summary", 12, y); y += 6;
  doc.setFont("helvetica", "normal"); doc.setFontSize(10);
  doc.text(`Victim: ${d.victim}`, 12, y); y += 5;
  doc.text(`District: ${d.district || "—"}`, 12, y); y += 5;
  doc.text(`Filed: ${new Date(d.createdAt).toLocaleString()}`, 12, y); y += 5;
  doc.text(`Fraud Category: ${d.category}  (confidence ${d.confidence}%)`, 12, y); y += 5;
  doc.text(`Risk Score: ${d.riskScore}/100`, 12, y); y += 5;
  doc.text(`Officer: ${d.officer || "—"}`, 12, y); y += 8;

  doc.setFont("helvetica", "bold"); doc.text("Complaint Narrative", 12, y); y += 5;
  doc.setFont("helvetica", "normal");
  const lines = doc.splitTextToSize(d.text, w - 24);
  doc.text(lines, 12, y);
  y += lines.length * 5 + 4;

  // Entities
  autoTable(doc, {
    startY: y,
    head: [["Type", "Indicator"]],
    body: d.entities.map((e) => [e.type, e.value]),
    headStyles: { fillColor: [0, 80, 50] },
    styles: { fontSize: 9 },
    margin: { left: 12, right: 12 },
  });
  // @ts-expect-error lastAutoTable injected by plugin
  y = (doc.lastAutoTable?.finalY ?? y) + 8;

  // Related cases
  doc.setFont("helvetica", "bold"); doc.text("Related Cases", 12, y); y += 4;
  autoTable(doc, {
    startY: y,
    head: [["Case ID", "Victim", "Category", "Risk", "Filed"]],
    body: d.related.map((r) => [r.id.slice(0, 8), r.victim_name || "—", r.fraud_category || "—", String(r.risk_score ?? "—"), new Date(r.created_at).toLocaleDateString()]),
    headStyles: { fillColor: [0, 80, 50] },
    styles: { fontSize: 9 },
    margin: { left: 12, right: 12 },
  });
  // @ts-expect-error see above
  y = (doc.lastAutoTable?.finalY ?? y) + 8;

  doc.setFont("helvetica", "bold"); doc.text("Recommended Actions", 12, y); y += 5;
  doc.setFont("helvetica", "normal");
  d.recommendations.forEach((r) => { doc.text(`• ${r}`, 14, y); y += 5; });

  doc.setFontSize(8);
  doc.setTextColor(120);
  doc.text(`Generated ${new Date().toLocaleString()} · CFICP confidential — for authorised investigators only`, 12, doc.internal.pageSize.getHeight() - 8);

  doc.save(`CFICP-Report-${d.complaintId.slice(0, 8)}.pdf`);
}
