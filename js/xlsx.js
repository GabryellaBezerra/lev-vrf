(function (root, factory) {
  var mod = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
  root.VRFApp = root.VRFApp || {};
  root.VRFApp.Xlsx = mod;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  // Precompute CRC-32 table
  var CRC_TABLE = (function () {
    var table = new Uint32Array(256);
    for (var i = 0; i < 256; i++) {
      var c = i;
      for (var k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    var crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function encodeUtf8(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    // Fallback for older environments
    var utf8 = unescape(encodeURIComponent(str));
    var arr = new Uint8Array(utf8.length);
    for (var i = 0; i < utf8.length; i++) {
      arr[i] = utf8.charCodeAt(i);
    }
    return arr;
  }

  function escapeXml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function colLetters(idx0) {
    var n = idx0 + 1;
    var s = '';
    while (n > 0) {
      var rem = (n - 1) % 26;
      s = String.fromCharCode(65 + rem) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function sanitizeSheetName(name, existing) {
    var cleaned = String(name || 'Planilha')
      .replace(/[:\\/?*\[\]]/g, '_')
      .trim()
      .slice(0, 31);
    if (!cleaned) cleaned = 'Planilha';
    var base = cleaned;
    var counter = 2;
    while (existing[cleaned]) {
      var suffix = '_' + counter;
      cleaned = base.slice(0, 31 - suffix.length) + suffix;
      counter++;
    }
    existing[cleaned] = true;
    return cleaned;
  }

  function createZipStore(entries) {
    // entries: [{ name: string, data: Uint8Array }]
    var now = new Date();
    var dosTime =
      ((now.getHours() & 0x1f) << 11) |
      ((now.getMinutes() & 0x3f) << 5) |
      ((now.getSeconds() >> 1) & 0x1f);
    var dosDate =
      (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
      (((now.getMonth() + 1) & 0x0f) << 5) |
      (now.getDate() & 0x1f);

    var localChunks = [];
    var centralChunks = [];
    var offset = 0;

    for (var i = 0; i < entries.length; i++) {
      var entry = entries[i];
      var nameBytes = encodeUtf8(entry.name);
      var dataBytes = entry.data;
      var crc = crc32(dataBytes);
      var size = dataBytes.length;

      // Local File Header (30 bytes + name)
      var lfh = new Uint8Array(30 + nameBytes.length);
      var ldv = new DataView(lfh.buffer);
      ldv.setUint32(0, 0x04034b50, true); // signature
      ldv.setUint16(4, 20, true); // version needed
      ldv.setUint16(6, 0x0800, true); // UTF-8 flag
      ldv.setUint16(8, 0, true); // STORE
      ldv.setUint16(10, dosTime, true);
      ldv.setUint16(12, dosDate, true);
      ldv.setUint32(14, crc, true);
      ldv.setUint32(18, size, true);
      ldv.setUint32(22, size, true);
      ldv.setUint16(26, nameBytes.length, true);
      ldv.setUint16(28, 0, true); // extra len
      lfh.set(nameBytes, 30);

      localChunks.push(lfh, dataBytes);

      // Central Directory File Header (46 bytes + name)
      var cdfh = new Uint8Array(46 + nameBytes.length);
      var cdv = new DataView(cdfh.buffer);
      cdv.setUint32(0, 0x02014b50, true);
      cdv.setUint16(4, 20, true); // version made by
      cdv.setUint16(6, 20, true); // version needed
      cdv.setUint16(8, 0x0800, true); // UTF-8 flag
      cdv.setUint16(10, 0, true); // STORE
      cdv.setUint16(12, dosTime, true);
      cdv.setUint16(14, dosDate, true);
      cdv.setUint32(16, crc, true);
      cdv.setUint32(20, size, true);
      cdv.setUint32(24, size, true);
      cdv.setUint16(28, nameBytes.length, true);
      cdv.setUint16(30, 0, true); // extra len
      cdv.setUint16(32, 0, true); // comment len
      cdv.setUint16(34, 0, true); // disk start
      cdv.setUint16(36, 0, true); // internal attrs
      cdv.setUint32(38, 0, true); // external attrs
      cdv.setUint32(42, offset, true); // local header offset
      cdfh.set(nameBytes, 46);

      centralChunks.push(cdfh);
      offset += lfh.length + dataBytes.length;
    }

    var centralSize = 0;
    for (var c = 0; c < centralChunks.length; c++) {
      centralSize += centralChunks[c].length;
    }

    // End of Central Directory (22 bytes)
    var eocd = new Uint8Array(22);
    var edv = new DataView(eocd.buffer);
    edv.setUint32(0, 0x06054b50, true);
    edv.setUint16(4, 0, true);
    edv.setUint16(6, 0, true);
    edv.setUint16(8, entries.length, true);
    edv.setUint16(10, entries.length, true);
    edv.setUint32(12, centralSize, true);
    edv.setUint32(16, offset, true);
    edv.setUint16(20, 0, true);

    var totalLen = offset + centralSize + 22;
    var result = new Uint8Array(totalLen);
    var pos = 0;

    for (var l = 0; l < localChunks.length; l++) {
      result.set(localChunks[l], pos);
      pos += localChunks[l].length;
    }
    for (var cc = 0; cc < centralChunks.length; cc++) {
      result.set(centralChunks[cc], pos);
      pos += centralChunks[cc].length;
    }
    result.set(eocd, pos);

    return result;
  }

  function buildStylesXml() {
    // Style indices (cellXfs):
    // 0: default text
    // 1: header (bold white on #16325C)
    // 2: section title (bold #16325C on #EAF0F8)
    // 3: decimal number (#,##0.00)
    // 4: integer number (#,##0)
    // 5: total row bold text on #F1F5F9
    // 6: total row decimal bold on #F1F5F9
    // 7: total row int bold on #F1F5F9
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<numFmts count="2">' +
      '<numFmt numFmtId="164" formatCode="#,##0.00"/>' +
      '<numFmt numFmtId="165" formatCode="#,##0"/>' +
      '</numFmts>' +
      '<fonts count="4">' +
      '<font><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>' +
      '<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' +
      '<font><b/><sz val="10"/><color rgb="FF16325C"/><name val="Calibri"/></font>' +
      '<font><b/><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>' +
      '</fonts>' +
      '<fills count="5">' +
      '<fill><patternFill patternType="none"/></fill>' +
      '<fill><patternFill patternType="gray125"/></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FF16325C"/></patternFill></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFEAF0F8"/></patternFill></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/></patternFill></fill>' +
      '</fills>' +
      '<borders count="2">' +
      '<border><left/><right/><top/><bottom/><diagonal/></border>' +
      '<border>' +
      '<left style="thin"><color rgb="FFDDE3EC"/></left>' +
      '<right style="thin"><color rgb="FFDDE3EC"/></right>' +
      '<top style="thin"><color rgb="FFDDE3EC"/></top>' +
      '<bottom style="thin"><color rgb="FFDDE3EC"/></bottom>' +
      '<diagonal/>' +
      '</border>' +
      '</borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="8">' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>' +
      '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
      '<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
      '<xf numFmtId="0" fontId="3" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>' +
      '<xf numFmtId="164" fontId="3" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
      '<xf numFmtId="165" fontId="3" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
      '</cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
      '</styleSheet>'
    );
  }

  function buildWorksheetXml(sheet) {
    var columns = sheet.columns || [];
    var rows = sheet.rows || [];
    var colWidths = columns.map(function (col) {
      return col.width || Math.max(12, String(col.header || '').length + 4);
    });

    // Compute dynamic widths capped nicely
    rows.forEach(function (r) {
      var cells = Array.isArray(r) ? r : r.cells || [];
      for (var c = 0; c < columns.length; c++) {
        var val = cells[c];
        if (val !== null && val !== undefined) {
          var len = String(val).length + 3;
          if (len > colWidths[c]) colWidths[c] = Math.min(54, len);
        }
      }
    });

    var colsXml = '<cols>';
    for (var c = 0; c < columns.length; c++) {
      colsXml += '<col min="' + (c + 1) + '" max="' + (c + 1) + '" width="' + colWidths[c] + '" customWidth="1"/>';
    }
    colsXml += '</cols>';

    var rowsXml = [];
    var rowNum = 1;

    // Header row
    if (columns.length > 0) {
      var hCells = [];
      for (var h = 0; h < columns.length; h++) {
        var ref = colLetters(h) + rowNum;
        hCells.push(
          '<c r="' + ref + '" t="inlineStr" s="1"><is><t xml:space="preserve">' + escapeXml(columns[h].header || '') + '</t></is></c>'
        );
      }
      rowsXml.push('<row r="' + rowNum + '" ht="24" customHeight="1">' + hCells.join('') + '</row>');
      rowNum++;
    }

    // Data rows
    for (var rIdx = 0; rIdx < rows.length; rIdx++) {
      var rowSpec = rows[rIdx];
      var isSection = !Array.isArray(rowSpec) && rowSpec.kind === 'section';
      var isTotal = !Array.isArray(rowSpec) && rowSpec.kind === 'total';
      var values = Array.isArray(rowSpec) ? rowSpec : rowSpec.cells || [];

      var rCells = [];
      for (var colIdx = 0; colIdx < columns.length; colIdx++) {
        var cellRef = colLetters(colIdx) + rowNum;
        var val = values[colIdx];
        var colDef = columns[colIdx] || {};

        if (val === null || val === undefined || val === '') {
          var emptyStyle = isSection ? 2 : isTotal ? 5 : 0;
          rCells.push('<c r="' + cellRef + '" t="inlineStr" s="' + emptyStyle + '"><is><t></t></is></c>');
          continue;
        }

        if (typeof val === 'number' && isFinite(val)) {
          var numStyle = 3;
          if (colDef.type === 'int') {
            numStyle = isTotal ? 7 : 4;
          } else {
            numStyle = isTotal ? 6 : 3;
          }
          rCells.push('<c r="' + cellRef + '" s="' + numStyle + '"><v>' + val + '</v></c>');
        } else {
          var strStyle = isSection ? 2 : isTotal ? 5 : 0;
          rCells.push(
            '<c r="' + cellRef + '" t="inlineStr" s="' + strStyle + '"><is><t xml:space="preserve">' + escapeXml(val) + '</t></is></c>'
          );
        }
      }
      rowsXml.push('<row r="' + rowNum + '">' + rCells.join('') + '</row>');
      rowNum++;
    }

    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<sheetViews><sheetView workbookViewId="0">' +
      (columns.length > 0 ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : '') +
      '</sheetView></sheetViews>' +
      '<sheetFormatPr defaultRowHeight="18"/>' +
      colsXml +
      '<sheetData>' +
      rowsXml.join('') +
      '</sheetData>' +
      '</worksheet>'
    );
  }

  function buildWorkbookBytes(sheets) {
    var usedNames = {};
    var normalizedSheets = (sheets || []).map(function (s, idx) {
      return {
        name: sanitizeSheetName(s.name || 'Aba_' + (idx + 1), usedNames),
        columns: s.columns || [],
        rows: s.rows || []
      };
    });

    if (normalizedSheets.length === 0) {
      normalizedSheets.push({ name: 'Resumo', columns: [{ header: 'Info', width: 30 }], rows: [['Sem dados']] });
    }

    var contentTypesOverrides = normalizedSheets
      .map(function (_s, idx) {
        return '<Override PartName="/xl/worksheets/sheet' + (idx + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
      })
      .join('');

    var contentTypesXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      contentTypesOverrides +
      '</Types>';

    var rootRelsXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      '</Relationships>';

    var sheetRefsXml = normalizedSheets
      .map(function (s, idx) {
        return '<sheet name="' + escapeXml(s.name) + '" sheetId="' + (idx + 1) + '" r:id="rId' + (idx + 1) + '"/>';
      })
      .join('');

    var workbookXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheets>' +
      sheetRefsXml +
      '</sheets>' +
      '</workbook>';

    var wbRelsItems = normalizedSheets
      .map(function (_s, idx) {
        return '<Relationship Id="rId' + (idx + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (idx + 1) + '.xml"/>';
      })
      .join('');
    var stylesRelId = 'rId' + (normalizedSheets.length + 1);
    var wbRelsXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      wbRelsItems +
      '<Relationship Id="' + stylesRelId + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '</Relationships>';

    var entries = [
      { name: '[Content_Types].xml', data: encodeUtf8(contentTypesXml) },
      { name: '_rels/.rels', data: encodeUtf8(rootRelsXml) },
      { name: 'xl/workbook.xml', data: encodeUtf8(workbookXml) },
      { name: 'xl/_rels/workbook.xml.rels', data: encodeUtf8(wbRelsXml) },
      { name: 'xl/styles.xml', data: encodeUtf8(buildStylesXml()) }
    ];

    normalizedSheets.forEach(function (s, idx) {
      entries.push({
        name: 'xl/worksheets/sheet' + (idx + 1) + '.xml',
        data: encodeUtf8(buildWorksheetXml(s))
      });
    });

    return createZipStore(entries);
  }

  function buildWorkbookBlob(sheets) {
    var bytes = buildWorkbookBytes(sheets);
    return new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
  }

  return {
    buildWorkbookBytes: buildWorkbookBytes,
    buildWorkbookBlob: buildWorkbookBlob
  };
});
