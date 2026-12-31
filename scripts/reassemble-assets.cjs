const fs = require('fs');
const path = require('path');

function reassemble(prefix, outPath) {
  const partsDir = path.join(__dirname, 'asset-parts');
  if (!fs.existsSync(partsDir)) return;

  const parts = fs
    .readdirSync(partsDir)
    .filter((f) => f.startsWith(prefix + '.part'))
    .sort((a, b) => {
      const na = parseInt(a.split('.part')[1], 10);
      const nb = parseInt(b.split('.part')[1], 10);
      return na - nb;
    });

  if (parts.length === 0) return;

  const fullOut = path.join(__dirname, '..', outPath);
  if (fs.existsSync(fullOut) && fs.statSync(fullOut).size > 100000) {
    return;
  }

  fs.mkdirSync(path.dirname(fullOut), { recursive: true });
  const buffers = parts.map((p) => fs.readFileSync(path.join(partsDir, p)));
  fs.writeFileSync(fullOut, Buffer.concat(buffers));
  console.log(`Reassembled ${outPath} from ${parts.length} parts.`);
}

reassemble('sunset_1k.hdr', 'public/assets/textures/sunset_1k.hdr');
reassemble('our-song.mp3', 'public/assets/audio/our-song.mp3');
