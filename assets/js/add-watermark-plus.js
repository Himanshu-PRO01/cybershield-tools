/* CyberShield — Add Watermark plus: logo image, PNG/JPG choice, video (WebM),
   manual drag positioning on the preview (mouse + touch + arrow keys).
   Client-side only. Adds the user's OWN watermark; no removal feature. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var fileEl, logoEl, textEl, posEl, sizeEl, opEl, colorEl, fmtEl, btn, errEl, resEl, prevEl, vidEl, hintEl;
  var img = null, logo = null, logoURL = null, videoURL = null;
  /* Manual position: watermark centre as fractions (0..1) of image/video size.
     null = use the Position preset. Export multiplies by full-res size, so the
     dragged spot is reproduced accurately at any resolution. */
  var manual = null;
  var overlay = null, overlayText = null, overlayLogo = null, vidWrap = null;

  function err(m) { if (errEl) errEl.textContent = m || ""; }
  function res(m) { if (resEl) resEl.textContent = m || ""; }
  function clamp01(v) { return Math.min(1, Math.max(0, v)); }

  /* Centre of the watermark in pixels for a w x h canvas (preset or manual). */
  function centrePx(w, h) {
    var text = (textEl.value || "").trim();
    var sizePct = +sizeEl.value || 5, pos = posEl.value;
    if (pos === "custom" && manual) return { cx: manual.x * w, cy: manual.y * h };
    var pad = w * 0.03, fs0 = Math.max(12, w * sizePct / 100);
    var estW = Math.max(logo ? w * sizePct / 100 * 2.2 : 0, text ? text.length * fs0 * 0.6 : 0);
    var estH = (logo ? estW * logo.naturalHeight / logo.naturalWidth : 0) + fs0 * 1.4;
    return {
      cx: pos.indexOf("left") > -1 ? pad + estW / 2 : pos.indexOf("right") > -1 ? w - pad - estW / 2 : w / 2,
      cy: pos.indexOf("top") > -1 ? pad + estH / 2 : pos.indexOf("bottom") > -1 ? h - pad - estH / 2 : h / 2
    };
  }

  function drawWatermark(ctx, w, h) {
    var text = (textEl.value || "").trim();
    var sizePct = +sizeEl.value || 5, op = (+opEl.value || 75) / 100, pos = posEl.value;
    ctx.save();
    ctx.globalAlpha = op;
    function drawOne(cx, cy) {
      var lw = 0, lh = 0;
      if (logo) { lw = w * sizePct / 100 * 2.2; lh = lw * logo.naturalHeight / logo.naturalWidth; }
      var fs = Math.max(12, w * sizePct / 100);
      ctx.font = "700 " + fs + "px system-ui, sans-serif";
      var tw = text ? ctx.measureText(text).width : 0;
      var totalW = Math.max(lw, tw), totalH = lh + (text ? fs * 1.25 : 0);
      var y = cy - totalH / 2;
      if (logo) ctx.drawImage(logo, cx - lw / 2, y, lw, lh);
      if (text) {
        ctx.fillStyle = colorEl.value || "#ffffff";
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = Math.max(2, fs / 8);
        ctx.fillText(text, cx, y + lh + (logo ? fs * 0.15 : 0));
      }
      return totalW;
    }
    if (pos === "tile") {
      var pad = w * 0.03, fs0 = Math.max(12, w * sizePct / 100);
      var estW = Math.max(logo ? w * sizePct / 100 * 2.2 : 0, text ? text.length * fs0 * 0.6 : 0);
      var estH = (logo ? estW * logo.naturalHeight / logo.naturalWidth : 0) + fs0 * 1.4;
      for (var ty = estH; ty < h + estH; ty += estH * 2.4)
        for (var tx = estW / 2; tx < w + estW; tx += estW * 1.7) drawOne(tx, ty);
    } else {
      var c = centrePx(w, h);
      drawOne(c.cx, c.cy);
    }
    ctx.restore();
  }

  function renderImage(maxDim) {
    if (!img) return null;
    var scale = maxDim && Math.max(img.naturalWidth, img.naturalHeight) > maxDim
      ? maxDim / Math.max(img.naturalWidth, img.naturalHeight) : 1;
    var c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * scale);
    c.height = Math.round(img.naturalHeight * scale);
    var ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, c.width, c.height);
    drawWatermark(ctx, c.width, c.height);
    return c;
  }

  /* Floating watermark shown over the video preview (image preview is a real
     rendered canvas, so it needs no overlay). */
  function updateOverlay() {
    if (!overlay || !vidEl) return;
    var show = !vidEl.hidden && vidEl.videoWidth && posEl.value !== "tile" &&
      ((textEl.value || "").trim() || logo);
    overlay.style.display = show ? "flex" : "none";
    if (!show) return;
    var rect = vidEl.getBoundingClientRect();
    var c = centrePx(vidEl.videoWidth, vidEl.videoHeight);
    overlay.style.left = (c.cx / vidEl.videoWidth * 100) + "%";
    overlay.style.top = (c.cy / vidEl.videoHeight * 100) + "%";
    overlay.style.opacity = (+opEl.value || 75) / 100;
    var fs = Math.max(10, rect.width * (+sizeEl.value || 5) / 100);
    overlayText.textContent = (textEl.value || "").trim();
    overlayText.style.fontSize = fs + "px";
    overlayText.style.color = colorEl.value || "#ffffff";
    if (logo && logoURL) {
      overlayLogo.src = logoURL;
      overlayLogo.style.display = "block";
      overlayLogo.style.width = (rect.width * (+sizeEl.value || 5) / 100 * 2.2) + "px";
    } else overlayLogo.style.display = "none";
  }

  function preview() {
    err("");
    if (img) {
      var c = renderImage(900);
      prevEl.src = c.toDataURL("image/png");
      prevEl.hidden = false;
      if (vidEl) vidEl.hidden = true;
      if (vidWrap) vidWrap.style.display = "none";
      if (hintEl) hintEl.hidden = false;
    }
    updateOverlay();
  }

  function download(blob, name) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  function exportImage() {
    var c = renderImage(0);
    var fmt = fmtEl && fmtEl.value === "jpg" ? "image/jpeg" : "image/png";
    c.toBlob(function (b) {
      if (!b) { err("Could not create the file. Try PNG."); return; }
      download(b, "watermarked." + (fmt === "image/jpeg" ? "jpg" : "png"));
      res("Done — your watermarked image downloaded. It never left your browser.");
    }, fmt, 0.92);
  }

  function exportVideo() {
    if (!vidEl || !vidEl.videoWidth) { err("Choose a video first and let it load."); return; }
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      err("Video export is not supported in this browser. Image watermark works everywhere."); return;
    }
    var c = document.createElement("canvas");
    c.width = vidEl.videoWidth; c.height = vidEl.videoHeight;
    var ctx = c.getContext("2d");
    var stream = c.captureStream(30);
    var mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].filter(function (m) {
      return window.MediaRecorder.isTypeSupported(m);
    })[0];
    if (!mime) { err("Video export is not supported in this browser."); return; }
    var rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8000000 });
    var chunks = [];
    rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      download(new Blob(chunks, { type: "video/webm" }), "watermarked.webm");
      res("Done — watermarked video downloaded (WebM, no audio track). It never left your browser.");
      btn.disabled = false;
    };
    btn.disabled = true;
    res("Recording your watermarked video in real time — keep this tab open…");
    vidEl.currentTime = 0;
    var draw = function () {
      if (vidEl.ended || vidEl.paused) { if (rec.state !== "inactive") rec.stop(); return; }
      ctx.drawImage(vidEl, 0, 0, c.width, c.height);
      drawWatermark(ctx, c.width, c.height);
      requestAnimationFrame(draw);
    };
    vidEl.play().then(function () { rec.start(250); draw(); }).catch(function () {
      btn.disabled = false; err("Could not play the video for export. Try a shorter MP4/WebM.");
    });
  }

  /* Drag on the preview (image or video): watermark centre follows the
     pointer. Presets still work — choosing one clears the manual spot. */
  function makeDraggable(el, isVideo) {
    if (!el) return;
    var dragging = false, raf = 0;
    function place(e) {
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      manual = {
        x: clamp01((e.clientX - r.left) / r.width),
        y: clamp01((e.clientY - r.top) / r.height)
      };
      if (posEl.value !== "custom") posEl.value = "custom";
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; preview(); });
    }
    el.addEventListener("pointerdown", function (e) {
      if (el.hidden) return;
      if (isVideo) {
        var r = el.getBoundingClientRect();
        if (e.clientY > r.bottom - 44) return; /* leave video controls usable */
      }
      dragging = true;
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();
      place(e);
    });
    el.addEventListener("pointermove", function (e) { if (dragging) place(e); });
    ["pointerup", "pointercancel"].forEach(function (t) {
      el.addEventListener(t, function () { dragging = false; preview(); });
    });
    el.addEventListener("dragstart", function (e) { e.preventDefault(); });
  }

  function resetManual() {
    manual = null;
    if (posEl && posEl.value === "custom") posEl.value = "bottom-right";
  }

  function init() {
    fileEl = $("wmFile"); logoEl = $("wmLogo"); textEl = $("wmText"); posEl = $("wmPos");
    sizeEl = $("wmSize"); opEl = $("wmOpacity"); colorEl = $("wmColor"); fmtEl = $("wmFormat");
    btn = $("wmBtn"); errEl = $("wmError"); resEl = $("wmResult"); prevEl = $("wmPreview");
    vidEl = $("wmVideoPreview"); hintEl = $("wmDragHint");
    if (!fileEl || !btn) return;

    /* Wrap the video so the floating watermark can sit over it. */
    if (vidEl && vidEl.parentNode) {
      vidWrap = document.createElement("div");
      vidWrap.style.cssText = "position:relative;width:fit-content;max-width:100%;margin:0 auto;display:none";
      vidEl.parentNode.insertBefore(vidWrap, vidEl);
      vidWrap.appendChild(vidEl);
      overlay = document.createElement("div");
      overlay.style.cssText = "position:absolute;transform:translate(-50%,-50%);display:none;" +
        "flex-direction:column;align-items:center;pointer-events:none;text-align:center;line-height:1.25";
      overlayLogo = document.createElement("img");
      overlayLogo.alt = "";
      overlayLogo.style.display = "none";
      overlayText = document.createElement("span");
      overlayText.style.cssText = "font-weight:700;font-family:system-ui,sans-serif;" +
        "text-shadow:0 1px 4px rgba(0,0,0,.45);white-space:nowrap";
      overlay.appendChild(overlayLogo);
      overlay.appendChild(overlayText);
      vidWrap.appendChild(overlay);
      vidEl.addEventListener("loadedmetadata", function () {
        vidWrap.style.display = "block";
        if (hintEl) hintEl.hidden = false;
        updateOverlay();
      });
      window.addEventListener("resize", updateOverlay);
    }

    makeDraggable(prevEl, false);
    makeDraggable(vidEl, true);

    /* Arrow keys nudge the watermark when the preview is focused. */
    if (prevEl) prevEl.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 0.05 : 0.01, used = true;
      if (!manual) {
        var c = img ? centrePx(img.naturalWidth, img.naturalHeight) : null;
        manual = c ? { x: c.cx / img.naturalWidth, y: c.cy / img.naturalHeight } : { x: 0.5, y: 0.5 };
      }
      if (e.key === "ArrowLeft") manual.x = clamp01(manual.x - step);
      else if (e.key === "ArrowRight") manual.x = clamp01(manual.x + step);
      else if (e.key === "ArrowUp") manual.y = clamp01(manual.y - step);
      else if (e.key === "ArrowDown") manual.y = clamp01(manual.y + step);
      else used = false;
      if (used) { e.preventDefault(); posEl.value = "custom"; preview(); }
    });

    /* Choosing a preset (or tile) clears the dragged spot. Registered before
       the generic preview listeners below so preview reads the cleared state. */
    if (posEl) posEl.addEventListener("input", function () {
      if (posEl.value !== "custom") manual = null;
    });

    fileEl.addEventListener("change", function () {
      var f = fileEl.files && fileEl.files[0]; if (!f) return;
      err(""); res(""); resetManual();
      if (f.type.indexOf("video/") === 0) {
        if (f.size > 50 * 1024 * 1024) { err("Video is over 50 MB. Choose a smaller file."); return; }
        img = null;
        if (videoURL) URL.revokeObjectURL(videoURL);
        videoURL = URL.createObjectURL(f);
        if (vidEl) { vidEl.src = videoURL; vidEl.hidden = false; }
        if (vidWrap) vidWrap.style.display = "block";
        prevEl.hidden = true;
        if (hintEl) hintEl.hidden = false;
        res("Video loaded. Drag on the preview to place your watermark, then tap Add Watermark & Download (exports WebM).");
      } else {
        if (f.size > 15 * 1024 * 1024) { err("Image is over 15 MB. Choose a smaller file."); return; }
        var url = URL.createObjectURL(f), im = new Image();
        im.onload = function () { img = im; preview(); };
        im.onerror = function () { err("Could not read that image. Try JPG, PNG or WebP."); };
        im.src = url;
      }
    }, true);

    if (logoEl) logoEl.addEventListener("change", function () {
      var f = logoEl.files && logoEl.files[0];
      if (!f) { logo = null; logoURL = null; preview(); return; }
      var im = new Image();
      logoURL = URL.createObjectURL(f);
      im.onload = function () { logo = im; preview(); };
      im.onerror = function () { err("Could not read that logo. A transparent PNG works best."); };
      im.src = logoURL;
    });

    [textEl, posEl, sizeEl, opEl, colorEl].forEach(function (el) {
      if (el) el.addEventListener("input", preview);
    });

    /* Capture phase: handle export ourselves (text + logo + format + video). */
    btn.addEventListener("click", function (e) {
      e.stopImmediatePropagation(); e.preventDefault();
      err("");
      if (!(textEl.value || "").trim() && !logo) { err("Type your watermark text or choose a logo image first."); return; }
      if (img) exportImage();
      else if (vidEl && vidEl.src) exportVideo();
      else err("Choose an image or video first.");
    }, true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
