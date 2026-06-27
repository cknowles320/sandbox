import { writeFileSync } from "fs";
import { join } from "path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

async function main() {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  for (let i = 1; i <= 2; i++) {
    const page = pdfDoc.addPage([612, 792]);
    page.drawText(`Sample Document — Page ${i}`, {
      x: 50,
      y: 740,
      size: 18,
      font: boldFont,
      color: rgb(0.1, 0.1, 0.1),
    });
    page.drawText(
      "This is placeholder content used to demonstrate rendering a\nsource PDF region in the findings detail drawer.",
      { x: 50, y: 700, size: 12, font, color: rgb(0.3, 0.3, 0.3) },
    );
    page.drawRectangle({
      x: 50,
      y: 500,
      width: 400,
      height: 120,
      borderColor: rgb(0.6, 0.6, 0.6),
      borderWidth: 1,
    });
    page.drawText("Example clause / line item region", {
      x: 60,
      y: 600,
      size: 11,
      font,
      color: rgb(0.4, 0.4, 0.4),
    });
  }

  const bytes = await pdfDoc.save();
  const outPath = join(process.cwd(), "public", "sample-documents", "sample.pdf");
  writeFileSync(outPath, bytes);
  console.log(`Wrote ${outPath}`);
}

main();
