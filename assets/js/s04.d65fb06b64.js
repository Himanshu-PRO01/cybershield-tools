/* CyberShield ZIP — small dependency-free ZIP reader/writer.
   Writing: STORE, or DEFLATE via the browser CompressionStream when available.
   Reading: STORE and DEFLATE entries (via DecompressionStream when available).
   Exposes a tiny JSZip-like API used by the converter tools:
     var zip = new JSZip(); zip.file(name, data);
     zip.generateAsync({type:"blob"}, onProgress) -> Promise<Blob>
     JSZip.loadAsync(arrayBuffer) -> Promise<zip>
     zip.forEach(function(path, entry){...}); entry.async("blob") -> Promise<Blob>
*/
(function (global) {
  "use strict";

  var CRC_TABLE = null;
  function crcTable() {
    if (CRC_TABLE) return CRC_TABLE;
    CRC_TABLE = new Int32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      CRC_TABLE[n] = c;
    }
    return CRC_TABLE;
  }
  function crc32(bytes) {
    var table = crcTable(), crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i++)
      crc = table[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }
  function dosDateTime(d) {
    d = d || new Date();
    var year = Math.max(1980, d.getFullYear());
    var time =
      (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2);
    var date =
      ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    return { time: time, date: date };
  }
  function toBytes(data) {
    if (data instanceof Uint8Array) return Promise.resolve(data);
    if (data instanceof ArrayBuffer) return Promise.resolve(new Uint8Array(data));
    if (typeof Blob !== "undefined" && data instanceof Blob)
      return data.arrayBuffer().then(function (b) { return new Uint8Array(b); });
    return Promise.resolve(new TextEncoder().encode(String(data)));
  }
  function streamTransform(bytes, transform) {
    var stream = new Blob([bytes]).stream().pipeThrough(transform);
    return new Response(stream).arrayBuffer().then(function (b) {
      return new Uint8Array(b);
    });
  }
  function deflateRaw(bytes) {
    if (typeof CompressionStream === "undefined") return Promise.resolve(null);
    try {
      return streamTransform(bytes, new CompressionStream("deflate-raw"))
        .catch(function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }
  function inflateRaw(bytes) {
    if (typeof DecompressionStream === "undefined")
      return Promise.reject(new Error("no-decompression-stream"));
    return streamTransform(bytes, new DecompressionStream("deflate-raw"));
  }

  function ZipEntry(name, dir) {
    this.name = name;
    this.dir = !!dir;
    this._data = null; /* {uncompressedSize, compressedSize, method, crc, offset} for read entries */
    this._bytes = null; /* pending data for write entries */
    this._source = null; /* {view, dataOffset} for read entries */
  }
  ZipEntry.prototype.async = function (type) {
    var self = this;
    var bytesPromise;
    if (self._bytes) bytesPromise = toBytes(self._bytes);
    else if (self._source) {
      var d = self._data;
      var comp = self._source.bytes.subarray(
        self._source.dataOffset, self._source.dataOffset + d.compressedSize);
      if (d.method === 0) bytesPromise = Promise.resolve(new Uint8Array(comp));
      else if (d.method === 8) bytesPromise = inflateRaw(new Uint8Array(comp));
      else bytesPromise = Promise.reject(new Error("unsupported-method-" + d.method));
    } else bytesPromise = Promise.resolve(new Uint8Array(0));
    return bytesPromise.then(function (bytes) {
      if (type === "blob") return new Blob([bytes]);
      if (type === "uint8array") return bytes;
      if (type === "arraybuffer") return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      return new TextDecoder().decode(bytes);
    });
  };

  function JSZip() { this.files = {}; this._order = []; }
  JSZip.prototype.file = function (name, data) {
    if (data === undefined) return this.files[name] || null;
    var entry = new ZipEntry(name, /\/$/.test(name));
    entry._bytes = data;
    if (!this.files[name]) this._order.push(name);
    this.files[name] = entry;
    return this;
  };
  JSZip.prototype.forEach = function (cb) {
    var self = this;
    this._order.forEach(function (name) { cb(name, self.files[name]); });
  };

  JSZip.prototype.generateAsync = function (options, onUpdate) {
    var self = this;
    var names = this._order.slice();
    var prepared = [];
    var chain = Promise.resolve();
    names.forEach(function (name, idx) {
      chain = chain.then(function () {
        return toBytes(self.files[name]._bytes).then(function (bytes) {
          return deflateRaw(bytes).then(function (deflated) {
            var useDeflate = deflated && deflated.length < bytes.length;
            prepared.push({
              name: name,
              method: useDeflate ? 8 : 0,
              crc: crc32(bytes),
              uncompressedSize: bytes.length,
              data: useDeflate ? deflated : bytes
            });
            if (onUpdate) onUpdate({ percent: ((idx + 1) / names.length) * 90 });
          });
        });
      });
    });
    return chain.then(function () {
      var encoder = new TextEncoder();
      var chunks = [], central = [], offset = 0;
      var dt = dosDateTime(new Date());
      prepared.forEach(function (f) {
        var nameBytes = encoder.encode(f.name);
        var local = new DataView(new ArrayBuffer(30));
        local.setUint32(0, 0x04034b50, true);
        local.setUint16(4, 20, true);            /* version needed */
        local.setUint16(6, 0x0800, true);        /* UTF-8 filename flag */
        local.setUint16(8, f.method, true);
        local.setUint16(10, dt.time, true);
        local.setUint16(12, dt.date, true);
        local.setUint32(14, f.crc, true);
        local.setUint32(18, f.data.length, true);
        local.setUint32(22, f.uncompressedSize, true);
        local.setUint16(26, nameBytes.length, true);
        local.setUint16(28, 0, true);
        chunks.push(new Uint8Array(local.buffer), nameBytes, f.data);

        var cen = new DataView(new ArrayBuffer(46));
        cen.setUint32(0, 0x02014b50, true);
        cen.setUint16(4, 20, true);              /* version made by */
        cen.setUint16(6, 20, true);              /* version needed */
        cen.setUint16(8, 0x0800, true);
        cen.setUint16(10, f.method, true);
        cen.setUint16(12, dt.time, true);
        cen.setUint16(14, dt.date, true);
        cen.setUint32(16, f.crc, true);
        cen.setUint32(20, f.data.length, true);
        cen.setUint32(24, f.uncompressedSize, true);
        cen.setUint16(28, nameBytes.length, true);
        cen.setUint32(42, offset, true);         /* local header offset */
        central.push(new Uint8Array(cen.buffer), nameBytes);

        offset += 30 + nameBytes.length + f.data.length;
      });
      var centralSize = central.reduce(function (n, c) { return n + c.length; }, 0);
      var end = new DataView(new ArrayBuffer(22));
      end.setUint32(0, 0x06054b50, true);
      end.setUint16(8, prepared.length, true);
      end.setUint16(10, prepared.length, true);
      end.setUint32(12, centralSize, true);
      end.setUint32(16, offset, true);
      var blob = new Blob(chunks.concat(central, [new Uint8Array(end.buffer)]),
        { type: "application/zip" });
      if (onUpdate) onUpdate({ percent: 100 });
      return blob;
    });
  };

  JSZip.loadAsync = function (input) {
    return toBytes(input).then(function (bytes) {
      var view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      /* Find End Of Central Directory record (scan last 64KB + 22). */
      var eocd = -1;
      var start = Math.max(0, bytes.length - (65536 + 22));
      for (var i = bytes.length - 22; i >= start; i--) {
        if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
      }
      if (eocd === -1) throw new Error("not-a-zip");
      var count = view.getUint16(eocd + 10, true);
      var centralOffset = view.getUint32(eocd + 16, true);
      if (count > 5000) throw new Error("too-many-entries");
      var zip = new JSZip();
      var decoder = new TextDecoder("utf-8");
      var pos = centralOffset;
      for (var n = 0; n < count; n++) {
        if (pos + 46 > bytes.length || view.getUint32(pos, true) !== 0x02014b50)
          throw new Error("corrupt-central-directory");
        var method = view.getUint16(pos + 10, true);
        var crc = view.getUint32(pos + 16, true);
        var compressedSize = view.getUint32(pos + 20, true);
        var uncompressedSize = view.getUint32(pos + 24, true);
        var nameLen = view.getUint16(pos + 28, true);
        var extraLen = view.getUint16(pos + 30, true);
        var commentLen = view.getUint16(pos + 32, true);
        var localOffset = view.getUint32(pos + 42, true);
        var name = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
        /* Resolve the local header to find where the data actually starts. */
        if (localOffset + 30 > bytes.length ||
            view.getUint32(localOffset, true) !== 0x04034b50)
          throw new Error("corrupt-local-header");
        var localNameLen = view.getUint16(localOffset + 26, true);
        var localExtraLen = view.getUint16(localOffset + 28, true);
        var dataOffset = localOffset + 30 + localNameLen + localExtraLen;
        var entry = new ZipEntry(name, /\/$/.test(name));
        entry._data = {
          method: method, crc: crc,
          compressedSize: compressedSize, uncompressedSize: uncompressedSize
        };
        entry._source = { bytes: bytes, dataOffset: dataOffset };
        if (!zip.files[name]) zip._order.push(name);
        zip.files[name] = entry;
        pos += 46 + nameLen + extraLen + commentLen;
      }
      return zip;
    });
  };

  global.JSZip = JSZip;
})(typeof window !== "undefined" ? window : this);
