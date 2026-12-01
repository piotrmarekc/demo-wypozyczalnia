const fs = require('fs');
// Wymiary PNG z nagłówka IHDR.
function imageSize(file) {
  const b = fs.readFileSync(file);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
module.exports = { imageSize };
