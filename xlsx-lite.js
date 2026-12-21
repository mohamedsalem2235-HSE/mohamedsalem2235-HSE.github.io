/* كاتب XLSX صغير من غير أي مكتبات خارجية — بيبني ملف .xlsx حقيقي (ZIP + XML) بالعربي وبيحط صور جوه الملف.
   الاستخدام:
     var bytes = XLSXLITE.build([{ name: 'الحادثة', cols: [26, 60], rows: [['العنوان', '...'], ...] }]);
     download(new Blob([bytes], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), 'incident.xlsx');
   ورقة فيها صورة: { name: 'الرسمة', image: { data: Uint8Array(png), w: 900, h: 600 } }
   الخلية ممكن تكون نص، أو {t:'نص', b:true} للعريض. */
(function (g) {
  'use strict';

  var CRC = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(u8) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function utf8(s) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s);
    var out = [], i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xC0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0xD800 || c >= 0xE000) out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else { i++; c = 0x10000 + (((c & 0x3FF) << 10) | (s.charCodeAt(i) & 0x3FF)); out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
    }
    return new Uint8Array(out);
  }
  function zip(files) {
    var parts = [], central = [], offset = 0, i;
    function u16(n) { return [n & 255, (n >> 8) & 255]; }
    function u32(n) { return [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255]; }
    for (i = 0; i < files.length; i++) {
      var name = utf8(files[i].name), data = files[i].data, crc = crc32(data);
      var local = [].concat([0x50, 0x4B, 3, 4], u16(20), u16(0), u16(0), u16(0), u16(0), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
      parts.push(new Uint8Array(local), name, data);
      central.push({ name: name, crc: crc, size: data.length, off: offset });
      offset += local.length + name.length + data.length;
    }
    var cd = [], cdStart = offset, cdSize = 0;
    for (i = 0; i < central.length; i++) {
      var e = central[i];
      var h = [].concat([0x50, 0x4B, 1, 2], u16(20), u16(20), u16(0), u16(0), u16(0), u16(0), u32(e.crc), u32(e.size), u32(e.size), u16(e.name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(e.off));
      cd.push(new Uint8Array(h), e.name);
      cdSize += h.length + e.name.length;
    }
    var end = new Uint8Array([].concat([0x50, 0x4B, 5, 6], u16(0), u16(0), u16(central.length), u16(central.length), u32(cdSize), u32(cdStart), u16(0)));
    var all = parts.concat(cd, [end]), total = 0;
    for (i = 0; i < all.length; i++) total += all[i].length;
    var out = new Uint8Array(total), p = 0;
    for (i = 0; i < all.length; i++) { out.set(all[i], p); p += all[i].length; }
    return out;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
  }
  function colName(n) {
    var s = '';
    n = n + 1;
    while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }
  function sheetXml(sh) {
    var cols = '';
    if (sh.cols && sh.cols.length) {
      cols = '<cols>' + sh.cols.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>';
    }
    var rows = '';
    (sh.rows || []).forEach(function (row, ri) {
      var cells = '';
      (row || []).forEach(function (cell, ci) {
        var txt, bold = false;
        if (cell instanceof Date) { txt = cell; } else if (cell && typeof cell === 'object') { txt = cell.t; bold = !!cell.b; } else txt = cell;
        if (txt == null || txt === '') return;
        var ref = colName(ci) + (ri + 1);
        if (txt instanceof Date) {
          var serial = (txt.getTime() - txt.getTimezoneOffset() * 60000) / 86400000 + 25569;
          cells += '<c r="' + ref + '" s="2"><v>' + serial.toFixed(6) + '</v></c>';
          return;
        }
        cells += '<c r="' + ref + '" t="inlineStr"' + (bold ? ' s="1"' : '') + '><is><t xml:space="preserve">' + esc(txt) + '</t></is></c>';
      });
      rows += '<row r="' + (ri + 1) + '">' + cells + '</row>';
    });
    var drawing = sh.image ? '<drawing r:id="rId1"/>' : '';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      cols + '<sheetData>' + rows + '</sheetData>' + drawing + '</worksheet>';
  }
  function drawingXml(id, w, h) {
    var cx = Math.round(w * 9525), cy = Math.round(h * 9525);
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">' +
      '<xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from>' +
      '<xdr:ext cx="' + cx + '" cy="' + cy + '"/>' +
      '<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="' + (id + 1) + '" name="صورة ' + (id + 1) + '"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>' +
      '<xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>' +
      '<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic>' +
      '<xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>';
  }

  function build(sheets) {
    var files = [], imgCount = 0, sheetRels = [], drawRels = [], media = [];
    var contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="png" ContentType="image/png"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>';

    var wbSheets = '', wbRels = '';
    sheets.forEach(function (sh, i) {
      var n = i + 1;
      contentTypes += '<Override PartName="/xl/worksheets/sheet' + n + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
      wbSheets += '<sheet name="' + esc(String(sh.name || ('ورقة ' + n)).slice(0, 31)) + '" sheetId="' + n + '" r:id="rId' + n + '"/>';
      wbRels += '<Relationship Id="rId' + n + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + n + '.xml"/>';
      files.push({ name: 'xl/worksheets/sheet' + n + '.xml', data: utf8(sheetXml(sh)) });
      if (sh.image && sh.image.data && sh.image.data.length) {
        imgCount++;
        contentTypes += '<Override PartName="/xl/drawings/drawing' + imgCount + '.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>';
        sheetRels.push({ n: n, id: imgCount });
        drawRels.push(imgCount);
        media.push({ id: imgCount, data: sh.image.data });
        files.push({ name: 'xl/drawings/drawing' + imgCount + '.xml', data: utf8(drawingXml(imgCount, sh.image.w || 900, sh.image.h || 600)) });
      }
    });
    contentTypes += '</Types>';

    files.push({ name: '[Content_Types].xml', data: utf8(contentTypes) });
    files.push({ name: '_rels/.rels', data: utf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>') });
    files.push({ name: 'xl/workbook.xml', data: utf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + wbSheets + '</sheets></workbook>') });
    wbRels += '<Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>';
    files.push({ name: 'xl/_rels/workbook.xml.rels', data: utf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + wbRels + '</Relationships>') });
    files.push({
      name: 'xl/styles.xml', data: utf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        '<numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd"/></numFmts>' +
        '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
        '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
        '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
        '<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>' +
        '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
        '</styleSheet>')
    });
    sheetRels.forEach(function (sr) {
      files.push({
        name: 'xl/worksheets/_rels/sheet' + sr.n + '.xml.rels',
        data: utf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing' + sr.id + '.xml"/></Relationships>')
      });
    });
    drawRels.forEach(function (id) {
      files.push({
        name: 'xl/drawings/_rels/drawing' + id + '.xml.rels',
        data: utf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image' + id + '.png"/></Relationships>')
      });
    });
    media.forEach(function (m) { files.push({ name: 'xl/media/image' + m.id + '.png', data: m.data }); });

    return zip(files);
  }

  g.XLSXLITE = { build: build, zip: zip, utf8: utf8, crc32: crc32 };
})(typeof window !== 'undefined' ? window : globalThis);
