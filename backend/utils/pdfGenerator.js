const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

function generateAttendancePdf({ title, rows, fileName }) {
  return new Promise((resolve, reject) => {
    const uploadsDir = path.join(__dirname, '..', 'uploads');

    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filePath = path.join(uploadsDir, fileName);

    const doc = new PDFDocument({ margin: 40 });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    doc.fontSize(18).text(title, { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated on: ${new Date().toLocaleString()}`);
    doc.moveDown();

    rows.forEach((r, index) => {
      doc.fontSize(11).text(
        `${index + 1}. ${r.name} | ${r.roll_no} | ${r.department_name || ''} | Present: ${r.present_days || 0} | Total: ${r.total_days || 0} | Percentage: ${r.percentage || 0}%`
      );
    });

    doc.end();

    stream.on('finish', () => resolve(filePath));
    stream.on('error', reject);
  });
}

module.exports = { generateAttendancePdf };