const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const { parseHeuristically } = require('./parser');

const pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 300 >>
stream
BT
/F1 12 Tf
72 712 Td (John Doe) Tj
0 -18 Td (john.doe@example.com | +1 555 123 4567 | linkedin.com/in/johndoe) Tj
0 -36 Td (Summary) Tj
0 -18 Td (Experienced Software Engineer specializing in React and Node.js.) Tj
0 -36 Td (Skills) Tj
0 -18 Td (JavaScript, React, Node.js, Express, SQL, Docker, AWS) Tj
0 -36 Td (Experience) Tj
0 -18 Td (Senior Developer at Tech Solutions Inc. - 2022 - Present) Tj
0 -18 Td (Built a resume parser application in under 2 hours.) Tj
0 -36 Td (Education) Tj
0 -18 Td (B.S. in Computer Science - University of Technology - 2018 - 2022) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000242 00000 n 
0000000632 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
705
%%EOF`;

const pdfPath = path.join(__dirname, 'sample.pdf');
fs.writeFileSync(pdfPath, pdfContent, 'binary');
console.log('PDF written to', pdfPath);

pdfParse(fs.readFileSync(pdfPath)).then(data => {
  console.log('Extracted raw text:', JSON.stringify(data.text));
  const parsed = parseHeuristically(data.text);
  console.log('Parsed Heuristically:', JSON.stringify(parsed, null, 2));
}).catch(err => {
  console.error('Error parsing PDF:', err);
});
