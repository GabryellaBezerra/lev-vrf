(function (root, factory) {
  var mod = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
  root.VRFApp = root.VRFApp || {};
  root.VRFApp.Utils = mod;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  function uid(prefix) {
    var p = prefix || 'id';
    var ts = Date.now().toString(36);
    var rnd = Math.random().toString(36).slice(2, 7);
    return p + '_' + ts + '_' + rnd;
  }

  function toNumber(val, fallback) {
    if (fallback === undefined) fallback = 0;
    if (typeof val === 'number') {
      return isFinite(val) ? val : fallback;
    }
    if (typeof val === 'string') {
      var trimmed = val.trim();
      if (!trimmed) return fallback;
      // Handle Brazilian comma decimal when no dot or when both dot and comma exist
      if (trimmed.indexOf(',') !== -1 && trimmed.indexOf('.') !== -1) {
        trimmed = trimmed.replace(/\./g, '').replace(',', '.');
      } else if (trimmed.indexOf(',') !== -1) {
        trimmed = trimmed.replace(',', '.');
      }
      var parsed = Number(trimmed);
      return isFinite(parsed) ? parsed : fallback;
    }
    var n = Number(val);
    return isFinite(n) ? n : fallback;
  }

  function round6(n) {
    var num = toNumber(n, 0);
    return Math.round(num * 1000000) / 1000000;
  }

  function round(n, dec) {
    if (dec === undefined) dec = 2;
    var num = toNumber(n, 0);
    var factor = Math.pow(10, dec);
    return Math.round((num + Number.EPSILON) * factor) / factor;
  }

  function fmtNum(n, dec) {
    if (dec === undefined) dec = 2;
    var val = round(toNumber(n, 0), dec);
    try {
      return val.toLocaleString('pt-BR', {
        minimumFractionDigits: dec,
        maximumFractionDigits: dec
      });
    } catch (e) {
      return val.toFixed(dec).replace('.', ',');
    }
  }

  function fmtInt(n) {
    var val = Math.round(toNumber(n, 0));
    try {
      return val.toLocaleString('pt-BR', { maximumFractionDigits: 0 });
    } catch (e) {
      return String(val);
    }
  }

  function fmtDelta(n, dec, unit) {
    if (dec === undefined) dec = 2;
    var val = round(toNumber(n, 0), dec);
    var u = unit ? ' ' + unit : '';
    if (Math.abs(val) < 1e-9) {
      return '0' + u;
    }
    var sign = val > 0 ? '+' : '';
    return sign + fmtNum(val, dec) + u;
  }

  function todayISO() {
    var d = new Date();
    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return yyyy + '-' + mm + '-' + dd;
  }

  function fmtDateBR(isoDate) {
    if (!isoDate || typeof isoDate !== 'string') return '';
    var m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return isoDate;
    return m[3] + '/' + m[2] + '/' + m[1];
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeFilename(str) {
    var clean = String(str || 'Lev - VRF')
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
    return clean || 'Lev - VRF';
  }

  function csvCell(val, delimiter) {
    var s = val === null || val === undefined ? '' : String(val);
    var needsQuote =
      s.indexOf(delimiter) !== -1 ||
      s.indexOf('"') !== -1 ||
      s.indexOf('\n') !== -1 ||
      s.indexOf('\r') !== -1;
    if (!needsQuote) return s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function toCsv(headers, rows, delimiter) {
    var sep = delimiter || ';';
    var lines = [];
    lines.push(
      headers
        .map(function (h) {
          return csvCell(h, sep);
        })
        .join(sep)
    );
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      lines.push(
        row
          .map(function (cell) {
            return csvCell(cell, sep);
          })
          .join(sep)
      );
    }
    return '\uFEFF' + lines.join('\r\n');
  }

  function detectCsvDelimiter(firstLine) {
    var semi = 0;
    var comma = 0;
    var inQuotes = false;
    for (var i = 0; i < firstLine.length; i++) {
      var ch = firstLine[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (!inQuotes) {
        if (ch === ';') semi++;
        if (ch === ',') comma++;
      }
    }
    return semi >= comma ? ';' : ',';
  }

  function parseCsv(text) {
    if (!text) return [];
    var clean = String(text).replace(/^\uFEFF/, '');
    var firstBreak = clean.search(/\r?\n/);
    var firstLine = firstBreak === -1 ? clean : clean.slice(0, firstBreak);
    var sep = detectCsvDelimiter(firstLine);

    var rows = [];
    var row = [];
    var field = '';
    var inQuotes = false;

    for (var i = 0; i < clean.length; i++) {
      var ch = clean[i];
      var next = clean[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === sep) {
          row.push(field);
          field = '';
        } else if (ch === '\r' && next === '\n') {
          row.push(field);
          rows.push(row);
          row = [];
          field = '';
          i++;
        } else if (ch === '\n' || ch === '\r') {
          row.push(field);
          rows.push(row);
          row = [];
          field = '';
        } else {
          field += ch;
        }
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }

    // Remove trailing empty line
    return rows.filter(function (r) {
      return r.some(function (cell) {
        return cell.trim() !== '';
      });
    });
  }

  function downloadBlob(blob, filename) {
    if (typeof document === 'undefined') return;
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 150);
  }

  function downloadText(text, filename, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    downloadBlob(blob, filename);
  }

  function compressImageFile(file, maxDim, quality) {
    if (maxDim === undefined) maxDim = 1200;
    if (quality === undefined) quality = 0.78;
    return new Promise(function (resolve, reject) {
      if (!file) {
        reject(new Error('Nenhum arquivo informado'));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () {
        reject(new Error('Falha ao ler arquivo de imagem'));
      };
      reader.onload = function (ev) {
        var dataUrl = ev.target.result;
        var img = new Image();
        img.onerror = function () {
          // Fallback: return raw dataUrl if browser cannot decode
          resolve(dataUrl);
        };
        img.onload = function () {
          var w = img.width;
          var h = img.height;
          if (w <= maxDim && h <= maxDim && dataUrl.length < 350000) {
            resolve(dataUrl);
            return;
          }
          var ratio = Math.min(maxDim / w, maxDim / h, 1);
          var nw = Math.max(1, Math.round(w * ratio));
          var nh = Math.max(1, Math.round(h * ratio));
          var canvas = document.createElement('canvas');
          canvas.width = nw;
          canvas.height = nh;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, nw, nh);
          ctx.drawImage(img, 0, 0, nw, nh);
          try {
            var compressed = canvas.toDataURL('image/jpeg', quality);
            resolve(compressed);
          } catch (err) {
            resolve(dataUrl);
          }
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  return {
    uid: uid,
    toNumber: toNumber,
    round: round,
    round6: round6,
    fmtNum: fmtNum,
    fmtInt: fmtInt,
    fmtDelta: fmtDelta,
    todayISO: todayISO,
    fmtDateBR: fmtDateBR,
    escapeHtml: escapeHtml,
    deepClone: deepClone,
    sanitizeFilename: sanitizeFilename,
    toCsv: toCsv,
    parseCsv: parseCsv,
    downloadBlob: downloadBlob,
    downloadText: downloadText,
    compressImageFile: compressImageFile
  };
});
