import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getProject, listFindings } from "@/lib/mock-store";

export async function GET(
  request: Request,
  { params }: { params: { projectId: string } },
) {
  const project = getProject(params.projectId);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const format = new URL(request.url).searchParams.get("format") ?? "xlsx";
  const findings = listFindings(params.projectId);

  if (format === "xlsx") {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Findings");
    sheet.columns = [
      { header: "Title", key: "title", width: 40 },
      { header: "Category", key: "category", width: 20 },
      { header: "Severity", key: "severity", width: 12 },
      { header: "Status", key: "status", width: 12 },
      { header: "Description", key: "description", width: 60 },
    ];
    findings.forEach((f) => sheet.addRow(f));
    sheet.getRow(1).font = { bold: true };

    const buffer = await workbook.xlsx.writeBuffer();
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${project.name}-findings.xlsx"`,
      },
    });
  }

  if (format === "pdf") {
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    let page = pdfDoc.addPage([612, 792]);
    let cursorY = 740;

    page.drawText(`${project.name} — Findings Report`, {
      x: 50,
      y: cursorY,
      size: 16,
      font: boldFont,
    });
    cursorY -= 30;

    findings.forEach((finding) => {
      if (cursorY < 100) {
        page = pdfDoc.addPage([612, 792]);
        cursorY = 740;
      }
      page.drawText(`${finding.severity.toUpperCase()} — ${finding.title}`, {
        x: 50,
        y: cursorY,
        size: 12,
        font: boldFont,
        color: rgb(0.1, 0.1, 0.1),
      });
      cursorY -= 16;
      page.drawText(finding.description, {
        x: 50,
        y: cursorY,
        size: 10,
        font,
        maxWidth: 500,
        color: rgb(0.3, 0.3, 0.3),
      });
      cursorY -= 40;
    });

    const bytes = await pdfDoc.save();
    return new NextResponse(Buffer.from(bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${project.name}-findings.pdf"`,
      },
    });
  }

  return NextResponse.json({ error: "Unsupported format" }, { status: 400 });
}
