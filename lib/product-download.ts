type Any = any;

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function zipBlob(files: { name: string; text: string }[]) {
  const encoder = new TextEncoder();
  const chunks: BlobPart[] = [];
  const central: BlobPart[] = [];
  let offset = 0;

  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = encoder.encode(file.text);
    const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // UTF-8 filenames
    local.setUint16(8, 0, true); // stored, no compression
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true);
    chunks.push(local.buffer, name, data);

    const directory = new DataView(new ArrayBuffer(46));
    directory.setUint32(0, 0x02014b50, true);
    directory.setUint16(4, 20, true);
    directory.setUint16(6, 20, true);
    directory.setUint16(8, 0x0800, true);
    directory.setUint16(10, 0, true);
    directory.setUint32(16, crc, true);
    directory.setUint32(20, data.length, true);
    directory.setUint32(24, data.length, true);
    directory.setUint16(28, name.length, true);
    directory.setUint32(42, offset, true);
    central.push(directory.buffer, name);
    offset += 30 + name.length + data.length;
  }

  const centralSize = central.reduce(
    (total, part) => total + (part instanceof ArrayBuffer ? part.byteLength : (part as Uint8Array).byteLength),
    0,
  );
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);

  return new Blob([...chunks, ...central, end.buffer], { type: "application/zip" });
}

const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "townhall-product";

/**
 * Downloads the product package from the admin editor.
 * If the editor has a Package Download URL, that file is downloaded.
 * Otherwise a ZIP package is generated from the current editor values
 * (manifest, README, installation, documentation, FAQ and license details),
 * so the button works for the seeded demo catalog in demo and MySQL mode.
 */
export function downloadProductPackage(p: Any) {
  const slug = slugify(p.slug || p.title || "townhall-product");
  const version = String(p.version || "1.0.0").replace(/[^a-z0-9._-]+/gi, "-");
  const filename = `${slug}-${version}.zip`;

  if (p.downloadUrl) {
    const link = document.createElement("a");
    link.href = p.downloadUrl;
    link.download = filename;
    link.rel = "noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
    return filename;
  }

  const included = (p.included || []).filter(Boolean);
  const faqs = (p.faqs || []).filter((f: Any) => f.q);
  const manifest = {
    slug,
    kind: p.type === "Plugin" ? "plugin" : "template",
    name: p.title || "",
    title: p.title || "",
    apiVersion: "1.0",
    type: p.type || "Template",
    version: p.version || "1.0.0",
    upgradeVersion: p.upgradeVersion || p.version || "1.0.0",
    lastUpdated: p.lastUpdated || "",
    author: p.author || "",
    category: p.categoryName || p.category || "",
    license: p.license || "Single site",
    price: Number(p.price || 0),
    description: p.description || "",
    about: p.about || "",
    included,
    requirements: p.requirements || "",
    moneyBackGuarantee: !!p.moneyBackGuarantee,
    guaranteeDays: Number(p.guaranteeDays || 30),
  };

  const files = [
    {
      name: `${slug}/README.md`,
      text: `# ${manifest.title}\n\n${manifest.description}\n\n- Type: ${manifest.type}\n- Version: ${manifest.version}\n- Author: ${manifest.author}\n- Vertical: ${manifest.category}\n- License: ${manifest.license}\n- Last updated: ${manifest.lastUpdated}\n\n## About\n\n${manifest.about}\n\n## What's Included\n\n${included.map((item: string) => `- ${item}`).join("\n") || "- See product documentation."}\n\n## Requirements\n\n${manifest.requirements}\n`,
    },
    { name: `${slug}/product.json`, text: `${JSON.stringify(manifest, null, 2)}\n` },
    {
      name: `${slug}/INSTALLATION.md`,
      text: `# Installation Instructions\n\n${p.installation || "Install this product from your TownHall admin panel, then follow the product documentation."}\n`,
    },
    {
      name: `${slug}/DOCUMENTATION.md`,
      text: `# Documentation\n\n${p.documentation || manifest.about || manifest.description}\n`,
    },
    {
      name: `${slug}/FAQ.md`,
      text: `# Frequently Asked Questions\n\n${faqs.map((f: Any) => `## ${f.q}\n\n${f.a || ""}`).join("\n\n") || "No FAQs have been added for this product yet."}\n`,
    },
    {
      name: `${slug}/LICENSE.txt`,
      text: `${manifest.title}\nLicense: ${manifest.license}\nAuthor: ${manifest.author}\nVersion: ${manifest.version}\n\nThis package is licensed for use with the TownHall app under the license selected in the TownHall Marketplace admin panel.\n`,
    },
  ];

  const url = URL.createObjectURL(zipBlob(files));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
