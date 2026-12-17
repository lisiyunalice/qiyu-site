/**
 * 奇鱼服饰工坊 · 通用画板引擎 (QiYu Outfit Studio v2)
 * - Clean translucent QiYu silhouette in background (zero confusing dashed lines on QiYu!)
 * - Crisp dashed Safe Drawing Box (可绘制区域) with strict canvas clipping so strokes NEVER spill outside!
 * - 5 body-anchored slots: head (头饰), face (面饰), clothes (衣服), socks (袜子), hand (手持物)
 */
(function (global) {
  const OUTFIT_SLOTS = {
    head: {
      id: 'head', label: '头饰', w: 280, h: 240,
      safeRect: { x: 8, y: 6, w: 264, h: 222 },
      tip: '在虚线框内画头饰，头顶和头部左右两侧空间更充裕（高帽子、兔耳、发卡、双马尾等）',
    },
    face: {
      id: 'face', label: '面饰', w: 260, h: 180,
      safeRect: { x: 10, y: 10, w: 240, h: 160 },
      tip: '在虚线框内画面饰（眼镜、腮红、胡子、面具、贴纸），范围更大更好画',
    },
    clothes: {
      id: 'clothes', label: '衣服', w: 240, h: 240,
      safeRect: { x: 12, y: 40, w: 216, h: 168 },
      tip: '在虚线框内给奇鱼画衣服（卫衣、裙子、披风、袖子都可以画，两侧空间很充裕）',
    },
    socks: {
      id: 'socks', label: '袜子', w: 160, h: 200,
      safeRect: { x: 60, y: 24, w: 40, h: 162 },
      safeRadii: [0, 0, 20, 20],
      tip: '严格贴合奇鱼腿型绘制（上平齐身体分界线，下圆包住脚尖），6 条腿自动同步穿上！',
    },
    hand: {
      id: 'hand', label: '手持物', w: 240, h: 240,
      safeRect: { x: 10, y: 8, w: 220, h: 220 },
      tip: '在虚线框内画奇鱼手拿的物件（奶茶、花束、魔法棒、雨伞等），画多大实装就多大！',
    },
  };

  const PALETTE = [
    '#1D1A17', '#FFFFFF', '#E25A2B', '#F4B342',
    '#E84A5F', '#FF9EB5', '#6BBF59', '#3FA8C4',
    '#5B6EE1', '#9B5DE5', '#8D5524', '#B8C0CC',
  ];

  const _realGuideCache = {};

  function getRealQiYuGuideCanvas(slotId, w, h) {
    const key = `${slotId}_${w}_${h}`;
    if (_realGuideCache[key]) return _realGuideCache[key];
    const PetClass = (typeof QiYuPet === 'function') ? QiYuPet : global.QiYuPet;

    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');

    const renderAt = (sc, px, py) => {
      if (typeof PetClass !== 'function') return;
      const p = new PetClass(off, { headless: true });
      off.width = w;
      off.height = h;
      p.sound.enabled = false;
      p.setPatrolMode('stay');
      p.dpr = 1;
      p.width = w;
      p.height = h;
      p.ctx.setTransform(1, 0, 0, 1, 0, 0);
      Object.keys(p.accessories).forEach((k) => { p.accessories[k] = false; });
      p.setScale(sc);
      p.x = px;
      p.y = py;
      p.hoverFloat = 0;
      p.jumpOffset = 0;
      p.clingSide = null;
      p.boxBlend = 0;
      p.lieBlend = 0;
      p.headOffX = 0;
      p.headOffY = -p.REST_NECK;
      p.headAngle = 0;
      p.squash = 1;
      p.breathScale = 1;
      p.mode = 'normal';
      p.render();
    };

    if (slotId === 'head') {
      // Exact 1:1 match to qiyu-engine.js: head anchor is topY + 2*s = p.y - 165.76*s -> maps to y = 148 (61.67% of 240)!
      const s = w / 180;
      renderAt(s, w * 0.5, 148 + 165.76 * s);
    } else if (slotId === 'face') {
      // Exact 1:1 match to qiyu-engine.js: eyeY = p.y - 140.88*s -> maps to y = h * 0.5!
      const s = w / 136;
      renderAt(s, w * 0.5, h * 0.5 + 140.88 * s);
    } else if (slotId === 'clothes') {
      // Exact 0.000px 1:1 match to qiyu-engine.js: midPt (spine.samples[5], t=0.25) is p.y - 91.3153125*s, +12*s = p.y - 79.3153125*s -> maps to y = h * 0.5!
      const s = w / 112;
      renderAt(s, w * 0.5, h * 0.5 + 79.3153125 * s);
    } else if (slotId === 'socks') {
      // Exact QiYu body bottom edge (y = 0..24) + single leg silhouette (x = 60..100, y = 24..186, round bottom r = 20)
      octx.save();
      octx.fillStyle = '#E25A2B';
      octx.fillRect(10, 0, w - 20, 24);
      octx.beginPath();
      octx.roundRect(w * 0.5 - 20, 24, 40, 162, [0, 0, 20, 20]);
      octx.fill();
      octx.restore();
    } else if (slotId === 'hand') {
      // Exact 0.000px 1:1 match to qiyu-engine.js: pw = ph = 108*s, gripX = midPt.x + 50*s, gripY = midPt.y - 6*s = p.y - 97.3153125*s -> maps to (w*0.5, h*0.62)!
      const sc = w / 108;
      const px = w * 0.5 - 50 * sc;
      const py = h * 0.62 + 97.3153125 * sc;
      if (typeof PetClass === 'function') {
        const p = new PetClass(off, { headless: true });
        off.width = w; off.height = h;
        p.sound.enabled = false; p.setPatrolMode('stay');
        p.dpr = 1; p.width = w; p.height = h;
        p.ctx.setTransform(1, 0, 0, 1, 0, 0);
        Object.keys(p.accessories).forEach((k) => { p.accessories[k] = false; });
        p.customOutfits.hand = { id: '_guide_placeholder' }; // hides standing leg 5!
        p.setScale(sc); p.x = px; p.y = py;
        p.hoverFloat = 0; p.jumpOffset = 0; p.clingSide = null;
        p.boxBlend = 0; p.lieBlend = 0;
        p.headOffX = 0; p.headOffY = -p.REST_NECK;
        p.headAngle = 0; p.squash = 1; p.breathScale = 1; p.mode = 'normal';
        p.render();
      }
      octx.save();
      octx.strokeStyle = '#E25A2B';
      octx.lineWidth = 6.2 * sc;
      octx.lineCap = 'round';
      const sx = px + 17.6 * sc, sy = py - 77.26 * sc;
      octx.beginPath();
      octx.moveTo(sx, sy);
      octx.bezierCurveTo(sx + 4 * sc, sy + 38 * sc, w * 0.5 + 2 * sc, sy + 36 * sc, w * 0.5, h * 0.62 + 6 * sc);
      octx.stroke();
      octx.restore();
    }

    // Convert real QiYu render into a crisp, clean light-gray silhouette (#CFCAC4 body, #EFECE8 eyes/mouth)
    try {
      const imgData = octx.getImageData(0, 0, w, h);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3];
        if (a < 35) {
          d[i + 3] = 0; // drop faint floating floor shadow
          continue;
        }
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (lum > 210) {
          // Eyes & mouth whites -> soft warm off-white so face landmarks stay readable!
          d[i] = 242; d[i + 1] = 239; d[i + 2] = 235; d[i + 3] = 230;
        } else if (lum < 55) {
          // Pupils & mouth line -> medium-light gray
          d[i] = 172; d[i + 1] = 167; d[i + 2] = 162; d[i + 3] = 225;
        } else {
          // QiYu orange body -> clean light gray silhouette!
          d[i] = 206; d[i + 1] = 201; d[i + 2] = 196; d[i + 3] = 235;
        }
      }
      octx.putImageData(imgData, 0, 0);
    } catch {}

    const snap = document.createElement('canvas');
    snap.width = w;
    snap.height = h;
    snap.getContext('2d').drawImage(off, 0, 0);
    _realGuideCache[key] = snap;
    return snap;
  }

  function drawSlotGuide(ctx, slotId, w, h, darkTheme = false) {
    const cfg = OUTFIT_SLOTS[slotId] || OUTFIT_SLOTS.head;
    const sr = cfg.safeRect;
    ctx.save();
    ctx.clearRect(0, 0, w, h);

    // 1. Subtle checkerboard inside the canvas (day / night mode so white strokes are 100% clear!)
    const step = 12;
    const c1 = darkTheme ? '#262321' : 'rgba(34,27,23,0.025)';
    const c2 = darkTheme ? '#1E1B19' : 'rgba(255,255,255,0.72)';
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        ctx.fillStyle = ((x / step + y / step) % 2 === 0) ? c1 : c2;
        ctx.fillRect(x, y, step, step);
      }
    }

    // 2. Render crisp light-gray REAL QiYu silhouette from QiYuPet engine
    const realSnap = getRealQiYuGuideCanvas(slotId, w, h);
    if (realSnap) {
      ctx.save();
      ctx.globalAlpha = darkTheme ? 0.36 : 0.92;
      ctx.drawImage(realSnap, 0, 0);
      ctx.restore();
    }

    // 3. Soft dimmed mask OUTSIDE the safe drawing box so boundaries are unmistakable
    const radii = cfg.safeRadii || 12;
    ctx.save();
    ctx.fillStyle = darkTheme ? 'rgba(0, 0, 0, 0.34)' : 'rgba(27, 22, 19, 0.075)';
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.roundRect(sr.x, sr.y, sr.w, sr.h, radii);
    ctx.fill('evenodd');

    // 4. Crisp dashed Safe Drawing Boundary (不可画超出的区域!)
    ctx.strokeStyle = 'rgba(226, 90, 43, 0.78)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 3.5]);
    ctx.beginPath();
    ctx.roundRect(sr.x, sr.y, sr.w, sr.h, radii);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  class QiYuOutfitStudio {
    constructor(opts) {
      this.guideCanvas = opts.guideCanvas;
      this.drawCanvas = opts.drawCanvas;
      this.onChange = opts.onChange || (() => {});
      this.slot = opts.initialSlot || 'head';
      this.tool = 'brush'; // 'brush' | 'willow' | 'pen' | 'eraser' | 'fill' | 'line' | 'rect' | 'circle'
      this.color = '#E25A2B';
      this.brushSize = 8;
      this.showGuide = true;
      this.darkTheme = false;
      this.history = [];
      this.maxHistory = 25;
      this.drawing = false;
      this.lastPt = null;
      this.startPt = null;
      this.shapeSnapshot = null;
      this.editingId = null;

      // Willow-leaf brush state
      this._willowDist = 0;
      this._willowWidth = 2;
      this._willowTime = 0;

      // Pen closed-fill tool state
      this.penPts = []; // [{ x, y, cx, cy }]
      this.penClosed = false;
      this.penBaseSnap = null;
      this.penHoverPt = null;
      this.penDraggingHandle = false;
      this._penBar = null;

      // Active rotatable/resizable shape (line / rect / circle)
      this.activeShape = null;
      this._shapeDrag = null;
      this._shapeBar = null;

      // Active in-canvas Meitu-style sticker layer (drag/move/scale/rotate/erase directly on canvas!)
      this.sticker = null;
      this._stickerBar = null;
      this._stickerDrag = null;
      this._stickerHover = null;

      this.guideCtx = this.guideCanvas.getContext('2d');
      this.drawCtx = this.drawCanvas.getContext('2d');
      this._ensurePenBar();
      this._ensureShapeBar();
      this._ensureStickerBar();
      this._bindEvents();
      this._bindDropAndPaste();
      this.setSlot(this.slot, false);
    }

    setColor(hex) {
      this.color = hex;
      if (this.activeShape) {
        this.activeShape.color = hex;
        this._renderActiveShape(false);
      }
      if (this.tool === 'pen' && this.penClosed && this.penPts.length >= 3) {
        this._renderPenOverlay();
      }
    }

    setTool(t) {
      if (this.sticker) {
        this.commitSticker();
      }
      if (this.activeShape) {
        this.commitActiveShape();
      }
      if (this.tool === 'pen' && t !== 'pen') {
        if (this.penClosed && this.penPts.length >= 3) this.commitPenShape();
        else this.cancelPenShape();
      }
      this.tool = t;
      this._updatePenBar();
    }

    getSafeRect() {
      const cfg = OUTFIT_SLOTS[this.slot] || OUTFIT_SLOTS.head;
      return cfg.safeRect;
    }

    getSafeRadii() {
      const cfg = OUTFIT_SLOTS[this.slot] || OUTFIT_SLOTS.head;
      return cfg.safeRadii || 12;
    }

    _pointInSafeShape(px, py) {
      const sr = this.getSafeRect();
      if (px < sr.x || px > sr.x + sr.w || py < sr.y || py > sr.y + sr.h) return false;
      if (this.slot === 'socks') {
        const r = sr.w * 0.5;
        const arcCy = sr.y + sr.h - r;
        if (py > arcCy) {
          const cx = sr.x + r;
          const dx = px - cx, dy = py - arcCy;
          return dx * dx + dy * dy <= r * r;
        }
      }
      return true;
    }

    setSlot(slotId, keepDrawing = false) {
      if (this.sticker) this.cancelSticker();
      if (this.activeShape) this.cancelActiveShape();
      if (this.penPts.length) this.cancelPenShape();
      const cfg = OUTFIT_SLOTS[slotId] || OUTFIT_SLOTS.head;
      this.slot = cfg.id;
      let prevUrl = null;
      if (keepDrawing && this.drawCanvas.width > 0) {
        prevUrl = this.drawCanvas.toDataURL('image/png');
      }
      this.guideCanvas.width = cfg.w;
      this.guideCanvas.height = cfg.h;
      this.drawCanvas.width = cfg.w;
      this.drawCanvas.height = cfg.h;
      this.history = [];
      this.renderGuide();
      if (prevUrl) {
        const img = new Image();
        img.onload = () => {
          this.drawCtx.clearRect(0, 0, cfg.w, cfg.h);
          this.drawCtx.drawImage(img, 0, 0, cfg.w, cfg.h);
          this._pushHistory();
          this.onChange(this.getDataUrl());
        };
        img.src = prevUrl;
      } else {
        this.drawCtx.clearRect(0, 0, cfg.w, cfg.h);
        this._pushHistory();
        this.onChange(this.getDataUrl());
      }
    }

    renderGuide() {
      const cfg = OUTFIT_SLOTS[this.slot] || OUTFIT_SLOTS.head;
      if (this.showGuide) {
        drawSlotGuide(this.guideCtx, this.slot, cfg.w, cfg.h, this.darkTheme);
      } else {
        // Even if silhouette is hidden, keep the crisp dashed safe box visible so user knows bounds!
        const sr = cfg.safeRect;
        const radii = cfg.safeRadii || 12;
        this.guideCtx.clearRect(0, 0, cfg.w, cfg.h);
        if (this.darkTheme) {
          this.guideCtx.fillStyle = '#1E1B19';
          this.guideCtx.fillRect(0, 0, cfg.w, cfg.h);
        }
        this.guideCtx.save();
        this.guideCtx.strokeStyle = 'rgba(226, 90, 43, 0.72)';
        this.guideCtx.lineWidth = 1.6;
        this.guideCtx.setLineDash([5, 3.5]);
        this.guideCtx.beginPath();
        this.guideCtx.roundRect(sr.x, sr.y, sr.w, sr.h, radii);
        this.guideCtx.stroke();
        this.guideCtx.restore();
      }
    }

    setTheme(dark) {
      this.darkTheme = !!dark;
      this.renderGuide();
    }

    setShowGuide(v) {
      this.showGuide = !!v;
      this.renderGuide();
    }

    loadImageData(dataUrl, slotId, editingId = null) {
      this.editingId = editingId || null;
      const cfg = OUTFIT_SLOTS[slotId] || OUTFIT_SLOTS[this.slot] || OUTFIT_SLOTS.head;
      this.slot = cfg.id;
      this.guideCanvas.width = cfg.w;
      this.guideCanvas.height = cfg.h;
      this.drawCanvas.width = cfg.w;
      this.drawCanvas.height = cfg.h;
      this.history = [];
      this.renderGuide();
      this.drawCtx.clearRect(0, 0, cfg.w, cfg.h);
      if (dataUrl) {
        const img = new Image();
        img.onload = () => {
          this.drawCtx.clearRect(0, 0, cfg.w, cfg.h);
          this.drawCtx.drawImage(img, 0, 0, cfg.w, cfg.h);
          this._pushHistory();
          this.onChange(this.getDataUrl());
        };
        img.src = dataUrl;
      } else {
        this._pushHistory();
        this.onChange(this.getDataUrl());
      }
    }

    clear() {
      this.cancelSticker();
      this.cancelActiveShape();
      this.cancelPenShape();
      this.drawCtx.clearRect(0, 0, this.drawCanvas.width, this.drawCanvas.height);
      this._pushHistory();
      this.onChange(this.getDataUrl());
    }

    undo() {
      if (this.sticker) {
        if (this.undoSticker()) return true;
        this.cancelSticker();
        return true;
      }
      if (this.activeShape) {
        this.cancelActiveShape();
        return true;
      }
      if (this.tool === 'pen' && this.penPts.length > 0) {
        if (this.penClosed) {
          this.penClosed = false;
          this._renderPenOverlay();
          this._updatePenBar();
          return true;
        }
        this.penPts.pop();
        if (this.penPts.length === 0) this.cancelPenShape();
        else { this._renderPenOverlay(); this._updatePenBar(); }
        return true;
      }
      if (this.history.length <= 1) return false;
      this.history.pop();
      const prev = this.history[this.history.length - 1];
      this.drawCtx.putImageData(prev, 0, 0);
      this.onChange(this.getDataUrl());
      return true;
    }

    hasStrokes() {
      if (this.sticker || this.activeShape) return true;
      if (this.tool === 'pen' && this.penClosed && this.penPts.length >= 3) return true;
      const data = this.drawCtx.getImageData(0, 0, this.drawCanvas.width, this.drawCanvas.height).data;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 10) return true;
      }
      return false;
    }

    getDataUrl() {
      if (this.sticker) {
        this.commitSticker();
      }
      if (this.activeShape) {
        this.commitActiveShape();
      }
      if (this.tool === 'pen' && this.penClosed && this.penPts.length >= 3) {
        this.commitPenShape();
      }
      return this.drawCanvas.toDataURL('image/png');
    }

    _pushHistory() {
      try {
        const snap = this.drawCtx.getImageData(0, 0, this.drawCanvas.width, this.drawCanvas.height);
        this.history.push(snap);
        if (this.history.length > this.maxHistory) this.history.shift();
      } catch {}
    }

    _getCanvasPoint(e) {
      const r = this.drawCanvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / Math.max(1, r.width)) * this.drawCanvas.width,
        y: ((e.clientY - r.top) / Math.max(1, r.height)) * this.drawCanvas.height,
      };
    }

    _strokeLine(a, b) {
      const ctx = this.drawCtx;
      const sr = this.getSafeRect();
      ctx.save();
      // Strictly clip every stroke inside the dashed Safe Drawing Box — impossible to draw out of bounds!
      ctx.beginPath();
      ctx.roundRect(sr.x, sr.y, sr.w, sr.h, this.getSafeRadii());
      ctx.clip();

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = this.brushSize;
      if (this.tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = this.color;
      }
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }

    _hexToRgba(hex) {
      let h = String(hex || '#E25A2B').replace('#', '').trim();
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      const n = parseInt(h, 16) || 0;
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
    }

    _floodFill(pt) {
      const w = this.drawCanvas.width;
      const h = this.drawCanvas.height;
      const sr = this.getSafeRect();
      const sx = Math.floor(pt.x);
      const sy = Math.floor(pt.y);
      const minX = Math.max(0, Math.floor(sr.x));
      const minY = Math.max(0, Math.floor(sr.y));
      const maxX = Math.min(w - 1, Math.ceil(sr.x + sr.w) - 1);
      const maxY = Math.min(h - 1, Math.ceil(sr.y + sr.h) - 1);
      if (!this._pointInSafeShape(sx, sy)) return;

      const img = this.drawCtx.getImageData(0, 0, w, h);
      const d = img.data;
      const idx0 = (sy * w + sx) * 4;
      const tr = d[idx0], tg = d[idx0 + 1], tb = d[idx0 + 2], ta = d[idx0 + 3];
      const [fr, fg, fb, fa] = this._hexToRgba(this.color);
      if (tr === fr && tg === fg && tb === fb && ta === fa) return;

      const fillingTransparent = ta < 20;
      const tol = 38;
      const match = (i) => {
        if (fillingTransparent) {
          return d[i + 3] < 48;
        }
        return (
          Math.abs(d[i] - tr) <= tol &&
          Math.abs(d[i + 1] - tg) <= tol &&
          Math.abs(d[i + 2] - tb) <= tol &&
          Math.abs(d[i + 3] - ta) <= tol
        );
      };

      const visited = new Uint8Array(w * h);
      const filledPixels = [];
      const stack = [sx, sy];
      visited[sy * w + sx] = 1;

      while (stack.length > 0) {
        const cy = stack.pop();
        const cx = stack.pop();
        const pIdx = cy * w + cx;
        filledPixels.push(pIdx);
        const i = pIdx * 4;
        d[i] = fr; d[i + 1] = fg; d[i + 2] = fb; d[i + 3] = fa;

        if (cx > minX && this._pointInSafeShape(cx - 1, cy)) {
          const ni = cy * w + (cx - 1);
          if (!visited[ni] && match(ni * 4)) { visited[ni] = 1; stack.push(cx - 1, cy); }
        }
        if (cx < maxX && this._pointInSafeShape(cx + 1, cy)) {
          const ni = cy * w + (cx + 1);
          if (!visited[ni] && match(ni * 4)) { visited[ni] = 1; stack.push(cx + 1, cy); }
        }
        if (cy > minY && this._pointInSafeShape(cx, cy - 1)) {
          const ni = (cy - 1) * w + cx;
          if (!visited[ni] && match(ni * 4)) { visited[ni] = 1; stack.push(cx, cy - 1); }
        }
        if (cy < maxY && this._pointInSafeShape(cx, cy + 1)) {
          const ni = (cy + 1) * w + cx;
          if (!visited[ni] && match(ni * 4)) { visited[ni] = 1; stack.push(cx, cy + 1); }
        }
      }

      // Seamless Anti-Alias Fringe Trap (2-pass under-stroke composite):
      // Eliminates 1px white/transparent gaps around anti-aliased brush outlines!
      const ring1 = [];
      const seenRing = new Uint8Array(w * h);
      const dirs8 = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
      for (let k = 0; k < filledPixels.length; k++) {
        const p = filledPixels[k];
        const px = p % w;
        const py = (p - px) / w;
        for (let di = 0; di < 8; di++) {
          const nx = px + dirs8[di][0];
          const ny = py + dirs8[di][1];
          if (nx < minX || nx > maxX || ny < minY || ny > maxY) continue;
          const np = ny * w + nx;
          if (visited[np] || seenRing[np]) continue;
          if (!this._pointInSafeShape(nx, ny)) continue;
          seenRing[np] = 1;
          ring1.push(np);
        }
      }

      const ring2Candidates = [];
      for (let k = 0; k < ring1.length; k++) {
        const np = ring1[k];
        const i = np * 4;
        const sa = d[i + 3];
        if (sa < 252) {
          // Composite fill color UNDERNEATH semi-transparent anti-aliased stroke pixel (dst-over)
          const a = sa / 255;
          const inv = 1 - a;
          d[i] = Math.round(d[i] * a + fr * inv);
          d[i + 1] = Math.round(d[i + 1] * a + fg * inv);
          d[i + 2] = Math.round(d[i + 2] * a + fb * inv);
          d[i + 3] = 255;
          if (sa < 160) ring2Candidates.push(np);
        } else if (!fillingTransparent) {
          // If opaque fringe pixel was blended with the old target color, softly close the seam
          const dist = Math.abs(d[i] - tr) + Math.abs(d[i + 1] - tg) + Math.abs(d[i + 2] - tb);
          if (dist < 165) {
            const blend = 0.55;
            d[i] = Math.round(d[i] * (1 - blend) + fr * blend);
            d[i + 1] = Math.round(d[i + 1] * (1 - blend) + fg * blend);
            d[i + 2] = Math.round(d[i + 2] * (1 - blend) + fb * blend);
          }
        }
      }

      // Second micro-pass for diagonal anti-aliased stroke corners
      for (let k = 0; k < ring2Candidates.length; k++) {
        const p = ring2Candidates[k];
        const px = p % w;
        const py = (p - px) / w;
        for (let di = 0; di < 4; di++) {
          const nx = px + dirs8[di][0];
          const ny = py + dirs8[di][1];
          if (nx < minX || nx > maxX || ny < minY || ny > maxY) continue;
          const np = ny * w + nx;
          if (visited[np] || seenRing[np]) continue;
          if (!this._pointInSafeShape(nx, ny)) continue;
          seenRing[np] = 1;
          const i = np * 4;
          const sa = d[i + 3];
          if (sa > 0 && sa < 235) {
            const a = sa / 255;
            const inv = 1 - a;
            d[i] = Math.round(d[i] * a + fr * inv);
            d[i + 1] = Math.round(d[i + 1] * a + fg * inv);
            d[i + 2] = Math.round(d[i + 2] * a + fb * inv);
            d[i + 3] = 255;
          }
        }
      }

      this.drawCtx.putImageData(img, 0, 0);
      this._pushHistory();
      this.onChange(this.getDataUrl());
    }

    _ensureShapeBar() {
      const parent = this.drawCanvas && this.drawCanvas.parentElement;
      if (!parent || this._shapeBar) return;
      const bar = document.createElement('div');
      bar.style.cssText = [
        'position:relative', 'margin:6px auto 0',
        'z-index:13', 'display:none', 'align-items:center', 'justify-content:center', 'gap:5px',
        'padding:5px 9px', 'border-radius:999px', 'width:fit-content', 'max-width:100%',
        'background:rgba(27,22,19,0.92)', 'color:#FFFDF8',
        'font-size:11px', 'font-weight:700', 'white-space:nowrap',
        'box-shadow:0 4px 12px rgba(14,18,20,0.18)', 'flex-wrap:wrap'
      ].join(';');
      bar.innerHTML = `
        <span style="opacity:0.86;padding:0 2px;">拖动移动 · 右下角旋转缩放</span>
        <button type="button" data-sh="fill" style="border:none;background:rgba(255,255,255,0.16);color:#fff;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;cursor:pointer;">填色</button>
        <button type="button" data-sh="commit" title="确认落笔" aria-label="确认落笔" style="border:none;background:#E25A2B;color:#fff;width:23px;height:23px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></button>
        <button type="button" data-sh="cancel" title="取消" aria-label="取消" style="border:none;background:rgba(255,255,255,0.16);color:#fff;width:23px;height:23px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
      `;
      bar.addEventListener('pointerdown', (e) => e.stopPropagation());
      bar.querySelector('[data-sh="fill"]').addEventListener('click', (e) => {
        e.stopPropagation();
        if (!this.activeShape) return;
        this.activeShape.fill = !this.activeShape.fill;
        this._updateShapeBar();
        this._renderActiveShape(false);
      });
      bar.querySelector('[data-sh="commit"]').addEventListener('click', (e) => {
        e.stopPropagation();
        this.commitActiveShape();
      });
      bar.querySelector('[data-sh="cancel"]').addEventListener('click', (e) => {
        e.stopPropagation();
        this.cancelActiveShape();
      });
      if (parent.parentElement) {
        parent.parentElement.insertBefore(bar, parent.nextSibling);
      } else {
        parent.appendChild(bar);
      }
      this._shapeBar = bar;
    }

    _updateShapeBar() {
      if (!this._shapeBar) return;
      if (!this.activeShape) {
        this._shapeBar.style.display = 'none';
        return;
      }
      this._shapeBar.style.display = 'flex';
      const fillBtn = this._shapeBar.querySelector('[data-sh="fill"]');
      if (fillBtn) {
        fillBtn.style.display = this.activeShape.type === 'line' ? 'none' : 'inline-block';
        fillBtn.style.background = this.activeShape.fill ? '#E25A2B' : 'rgba(255,255,255,0.16)';
        fillBtn.textContent = this.activeShape.fill ? '实心' : '填色';
      }
    }

    _getShapeHandles(sh) {
      const hw = Math.max(12, sh.w * 0.5);
      const hh = Math.max(12, sh.h * 0.5);
      const cos = Math.cos(sh.rot), sin = Math.sin(sh.rot);
      const toC = (lx, ly) => ({ x: sh.cx + lx * cos - ly * sin, y: sh.cy + lx * sin + ly * cos });
      return {
        hw, hh,
        tl: toC(-hw, -hh),
        tr: toC(hw, -hh),
        br: toC(hw, hh),
        bl: toC(-hw, hh),
      };
    }

    _pointInActiveShape(pt) {
      const sh = this.activeShape;
      if (!sh) return false;
      const dx = pt.x - sh.cx, dy = pt.y - sh.cy;
      const cos = Math.cos(-sh.rot), sin = Math.sin(-sh.rot);
      const lx = dx * cos - dy * sin;
      const ly = dx * sin + dy * cos;
      const hw = Math.max(14, sh.w * 0.5 + 8);
      const hh = Math.max(14, sh.h * 0.5 + 8);
      return Math.abs(lx) <= hw && Math.abs(ly) <= hh;
    }

    _renderActiveShape(finalCommit) {
      const sh = this.activeShape;
      if (!sh || !sh.baseSnap) return;
      const ctx = this.drawCtx;
      const sr = this.getSafeRect();
      ctx.putImageData(sh.baseSnap, 0, 0);

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(sr.x, sr.y, sr.w, sr.h, this.getSafeRadii());
      ctx.clip();
      ctx.translate(sh.cx, sh.cy);
      ctx.rotate(sh.rot);
      ctx.strokeStyle = sh.color;
      ctx.fillStyle = sh.color;
      ctx.lineWidth = sh.lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (sh.type === 'line') {
        ctx.moveTo(-sh.w * 0.5, 0);
        ctx.lineTo(sh.w * 0.5, 0);
        ctx.stroke();
      } else if (sh.type === 'rect') {
        const r = Math.min(8, sh.w * 0.2, sh.h * 0.2);
        ctx.roundRect(-sh.w * 0.5, -sh.h * 0.5, sh.w, sh.h, r);
        if (sh.fill) ctx.fill();
        else ctx.stroke();
      } else if (sh.type === 'circle') {
        ctx.ellipse(0, 0, Math.max(1, sh.w * 0.5), Math.max(1, sh.h * 0.5), 0, 0, Math.PI * 2);
        if (sh.fill) ctx.fill();
        else ctx.stroke();
      }
      ctx.restore();

      if (finalCommit) return;

      const h = this._getShapeHandles(sh);
      ctx.save();
      ctx.strokeStyle = '#E25A2B';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(h.tl.x, h.tl.y);
      ctx.lineTo(h.tr.x, h.tr.y);
      ctx.lineTo(h.br.x, h.br.y);
      ctx.lineTo(h.bl.x, h.bl.y);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      const drawHandle = (pt, bg, fg, type) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.strokeStyle = fg;
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        if (type === 'x') {
          ctx.moveTo(pt.x - 2.4, pt.y - 2.4); ctx.lineTo(pt.x + 2.4, pt.y + 2.4);
          ctx.moveTo(pt.x + 2.4, pt.y - 2.4); ctx.lineTo(pt.x - 2.4, pt.y + 2.4);
        } else if (type === 'ok') {
          ctx.moveTo(pt.x - 2.8, pt.y + 0.2); ctx.lineTo(pt.x - 0.7, pt.y + 2.4); ctx.lineTo(pt.x + 3.0, pt.y - 2.2);
        } else {
          ctx.moveTo(pt.x - 2.4, pt.y - 2.4); ctx.lineTo(pt.x + 2.4, pt.y + 2.4);
          ctx.moveTo(pt.x + 0.2, pt.y + 2.4); ctx.lineTo(pt.x + 2.4, pt.y + 2.4); ctx.lineTo(pt.x + 2.4, pt.y + 0.2);
          ctx.moveTo(pt.x - 0.2, pt.y - 2.4); ctx.lineTo(pt.x - 2.4, pt.y - 2.4); ctx.lineTo(pt.x - 2.4, pt.y - 0.2);
        }
        ctx.stroke();
        ctx.restore();
      };
      drawHandle(h.tl, '#1B1613', '#fff', 'x');
      drawHandle(h.tr, '#2D9C6F', '#fff', 'ok');
      drawHandle(h.br, '#E25A2B', '#fff', 'scale');
      ctx.restore();
    }

    commitActiveShape() {
      if (!this.activeShape) return;
      this._renderActiveShape(true);
      this.activeShape = null;
      this._shapeDrag = null;
      this._updateShapeBar();
      this._pushHistory();
      this.onChange(this.getDataUrl());
    }

    cancelActiveShape() {
      if (!this.activeShape) return;
      if (this.activeShape.baseSnap) {
        this.drawCtx.putImageData(this.activeShape.baseSnap, 0, 0);
      }
      this.activeShape = null;
      this._shapeDrag = null;
      this._updateShapeBar();
    }

    _drawShapePreview(a, b) {
      if (!this.shapeSnapshot) return;
      const dx = b.x - a.x, dy = b.y - a.y;
      let sh;
      if (this.tool === 'line') {
        sh = {
          type: 'line',
          cx: (a.x + b.x) * 0.5,
          cy: (a.y + b.y) * 0.5,
          w: Math.max(2, Math.hypot(dx, dy)),
          h: Math.max(12, this.brushSize + 6),
          rot: Math.atan2(dy, dx),
          fill: false,
          color: this.color,
          lineWidth: this.brushSize,
          baseSnap: this.shapeSnapshot,
        };
      } else {
        sh = {
          type: this.tool,
          cx: (a.x + b.x) * 0.5,
          cy: (a.y + b.y) * 0.5,
          w: Math.max(2, Math.abs(dx)),
          h: Math.max(2, Math.abs(dy)),
          rot: 0,
          fill: false,
          color: this.color,
          lineWidth: this.brushSize,
          baseSnap: this.shapeSnapshot,
        };
      }
      this.activeShape = sh;
      this._renderActiveShape(true);
    }

    _renderWillowLasso(finalCommit) {
      if (!this.shapeSnapshot || !this._willowPts || this._willowPts.length < 2) return;
      const ctx = this.drawCtx;
      ctx.putImageData(this.shapeSnapshot, 0, 0);
      const pts = this._willowPts;
      const sr = this.getSafeRect();

      const traceSmoothClosed = () => {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        if (pts.length === 2) {
          ctx.lineTo(pts[1].x, pts[1].y);
        } else {
          for (let i = 1; i < pts.length - 1; i++) {
            const mx = (pts[i].x + pts[i + 1].x) * 0.5;
            const my = (pts[i].y + pts[i + 1].y) * 0.5;
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
          }
          const last = pts[pts.length - 1];
          ctx.lineTo(last.x, last.y);
        }
        ctx.closePath();
      };

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(sr.x, sr.y, sr.w, sr.h, this.getSafeRadii());
      ctx.clip();
      ctx.fillStyle = this.color;
      traceSmoothClosed();
      ctx.fill();
      ctx.restore();

      if (!finalCommit) {
        ctx.save();
        traceSmoothClosed();
        ctx.strokeStyle = 'rgba(255,255,255,0.82)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = '#E25A2B';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
    }

    _ensurePenBar() {
      const parent = this.drawCanvas && this.drawCanvas.parentElement;
      if (!parent || this._penBar) return;
      const bar = document.createElement('div');
      bar.style.cssText = [
        'position:relative', 'margin:6px auto 0',
        'z-index:12', 'display:none', 'align-items:center', 'justify-content:center', 'gap:5px',
        'padding:5px 9px', 'border-radius:999px', 'width:fit-content', 'max-width:100%',
        'background:rgba(27,22,19,0.92)', 'color:#FFFDF8',
        'font-size:11px', 'font-weight:700', 'white-space:nowrap',
        'box-shadow:0 4px 12px rgba(14,18,20,0.18)', 'flex-wrap:wrap'
      ].join(';');
      bar.innerHTML = `
        <span data-p="hint" style="opacity:0.88;padding:0 3px;">点画布加锚点</span>
        <button type="button" data-p="close" style="border:none;background:#E25A2B;color:#fff;font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;cursor:pointer;">闭合填色</button>
        <button type="button" data-p="commit" title="确认落笔" aria-label="确认落笔" style="display:none;border:none;background:#E25A2B;color:#fff;width:24px;height:24px;border-radius:999px;cursor:pointer;align-items:center;justify-content:center;padding:0;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></button>
        <button type="button" data-p="cancel" title="取消" aria-label="取消" style="border:none;background:rgba(255,255,255,0.16);color:#fff;width:24px;height:24px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
      `;
      bar.addEventListener('pointerdown', (e) => e.stopPropagation());
      bar.querySelector('[data-p="close"]').addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.penPts.length >= 3) {
          this.penClosed = true;
          this._renderPenOverlay();
          this._updatePenBar();
        }
      });
      bar.querySelector('[data-p="commit"]').addEventListener('click', (e) => {
        e.stopPropagation();
        this.commitPenShape();
      });
      bar.querySelector('[data-p="cancel"]').addEventListener('click', (e) => {
        e.stopPropagation();
        this.cancelPenShape();
      });
      if (parent.parentElement) {
        parent.parentElement.insertBefore(bar, parent.nextSibling);
      } else {
        parent.appendChild(bar);
      }
      this._penBar = bar;
    }

    _updatePenBar() {
      if (!this._penBar) return;
      if (this.tool !== 'pen' || this.penPts.length === 0) {
        this._penBar.style.display = 'none';
        return;
      }
      this._penBar.style.display = 'flex';
      const hint = this._penBar.querySelector('[data-p="hint"]');
      const closeBtn = this._penBar.querySelector('[data-p="close"]');
      const commitBtn = this._penBar.querySelector('[data-p="commit"]');
      if (this.penClosed) {
        hint.textContent = '可换色预览';
        closeBtn.style.display = 'none';
        commitBtn.style.display = 'inline-flex';
      } else {
        hint.textContent = this.penPts.length >= 3 ? '点起点闭合' : `已加 ${this.penPts.length} 点`;
        closeBtn.style.display = this.penPts.length >= 3 ? 'inline-block' : 'none';
        commitBtn.style.display = 'none';
      }
    }

    _buildPenPath(ctx, pts, closeIt) {
      if (!pts.length) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        if (prev.hx != null || curr.ix != null) {
          const c1x = prev.hx != null ? prev.hx : prev.x;
          const c1y = prev.hy != null ? prev.hy : prev.y;
          const c2x = curr.ix != null ? curr.ix : curr.x;
          const c2y = curr.iy != null ? curr.iy : curr.y;
          ctx.bezierCurveTo(c1x, c1y, c2x, c2y, curr.x, curr.y);
        } else {
          ctx.lineTo(curr.x, curr.y);
        }
      }
      if (closeIt && pts.length >= 3) {
        const last = pts[pts.length - 1];
        const first = pts[0];
        if (last.hx != null || first.ix != null) {
          const c1x = last.hx != null ? last.hx : last.x;
          const c1y = last.hy != null ? last.hy : last.y;
          const c2x = first.ix != null ? first.ix : first.x;
          const c2y = first.iy != null ? first.iy : first.y;
          ctx.bezierCurveTo(c1x, c1y, c2x, c2y, first.x, first.y);
        }
        ctx.closePath();
      }
    }

    _renderPenOverlay(commitOnly = false) {
      if (!this.penBaseSnap) return;
      const ctx = this.drawCtx;
      ctx.putImageData(this.penBaseSnap, 0, 0);
      if (!this.penPts.length) return;

      const sr = this.getSafeRect();
      if (this.penClosed && this.penPts.length >= 3) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(sr.x, sr.y, sr.w, sr.h, this.getSafeRadii());
        ctx.clip();
        this._buildPenPath(ctx, this.penPts, true);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
      }
      if (commitOnly) return;

      // Draw crisp guide path + anchor dots on top
      ctx.save();
      this._buildPenPath(ctx, this.penPts, this.penClosed);
      ctx.strokeStyle = this.penClosed ? 'rgba(255,255,255,0.85)' : '#E25A2B';
      ctx.lineWidth = 1.5;
      ctx.setLineDash(this.penClosed ? [3, 3] : []);
      ctx.stroke();

      if (!this.penClosed && this.penHoverPt && this.penPts.length) {
        const last = this.penPts[this.penPts.length - 1];
        ctx.beginPath();
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(this.penHoverPt.x, this.penHoverPt.y);
        ctx.strokeStyle = 'rgba(226,90,43,0.48)';
        ctx.setLineDash([4, 3]);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      // Draw bezier handles for last point if pulled
      const lp = this.penPts[this.penPts.length - 1];
      if (!this.penClosed && lp && lp.hx != null) {
        ctx.strokeStyle = 'rgba(91,110,225,0.85)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(lp.ix, lp.iy);
        ctx.lineTo(lp.hx, lp.hy);
        ctx.stroke();
      }
      this.penPts.forEach((p, idx) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, idx === 0 ? 4.5 : 3.2, 0, Math.PI * 2);
        ctx.fillStyle = idx === 0 ? '#E25A2B' : '#FFFFFF';
        ctx.strokeStyle = idx === 0 ? '#FFFFFF' : '#E25A2B';
        ctx.lineWidth = 1.5;
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }

    commitPenShape() {
      if (!this.penBaseSnap || !this.penPts.length) {
        this.cancelPenShape();
        return;
      }
      this.penClosed = true;
      this._renderPenOverlay(true);
      this.penPts = [];
      this.penClosed = false;
      this.penBaseSnap = null;
      this.penHoverPt = null;
      this._updatePenBar();
      this._pushHistory();
      this.onChange(this.getDataUrl());
    }

    cancelPenShape() {
      if (this.penBaseSnap) {
        this.drawCtx.putImageData(this.penBaseSnap, 0, 0);
      }
      this.penPts = [];
      this.penClosed = false;
      this.penBaseSnap = null;
      this.penHoverPt = null;
      this._updatePenBar();
    }

    stampStickerCanvas(stickerCanvas, cx, cy, scale, angleRad) {
      if (this.penPts.length) {
        if (this.penClosed && this.penPts.length >= 3) this.commitPenShape();
        else this.cancelPenShape();
      }
      const ctx = this.drawCtx;
      const sr = this.getSafeRect();
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(sr.x, sr.y, sr.w, sr.h, this.getSafeRadii());
      ctx.clip();
      ctx.translate(cx, cy);
      ctx.rotate(angleRad || 0);
      const dw = stickerCanvas.width * scale;
      const dh = stickerCanvas.height * scale;
      ctx.drawImage(stickerCanvas, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
      this._pushHistory();
      this.onChange(this.getDataUrl());
    }

    // =========================================================================
    // Direct In-Canvas Meitu-Style Sticker Layer (Drag & Drop / Paste / File)
    // =========================================================================
    _ensureStickerBar() {
      const parent = this.drawCanvas && this.drawCanvas.parentElement;
      if (!parent || this._stickerBar) return;
      const bar = document.createElement('div');
      bar.style.cssText = [
        'position:relative', 'margin:6px auto 0',
        'z-index:14', 'display:none', 'align-items:center', 'justify-content:center', 'gap:4px',
        'padding:5px 9px', 'border-radius:999px', 'width:fit-content', 'max-width:100%',
        'background:rgba(27,22,19,0.92)', 'color:#FFFDF8',
        'font-size:11px', 'font-weight:700', 'white-space:nowrap',
        'box-shadow:0 4px 12px rgba(14,18,20,0.2)', 'flex-wrap:wrap'
      ].join(';');
      bar.innerHTML = `
        <button type="button" data-st="move" title="移动/缩放/旋转" style="border:none;background:#E25A2B;color:#fff;font-size:11px;font-weight:700;padding:3px 7px;border-radius:999px;cursor:pointer;">移动</button>
        <button type="button" data-st="erase" title="擦除多余部分" style="border:none;background:rgba(255,255,255,0.14);color:#fff;font-size:11px;font-weight:700;padding:3px 7px;border-radius:999px;cursor:pointer;">擦除</button>
        <button type="button" data-st="restore" title="涂回误擦部分" style="border:none;background:rgba(255,255,255,0.14);color:#fff;font-size:11px;font-weight:700;padding:3px 7px;border-radius:999px;cursor:pointer;">恢复</button>
        <button type="button" data-st="wand" title="一键去除纯色背景" style="border:none;background:rgba(255,255,255,0.14);color:#fff;font-size:11px;font-weight:700;padding:3px 7px;border-radius:999px;cursor:pointer;">去底</button>
        <input type="range" data-st="bsize" min="4" max="36" value="14" title="擦除大小" style="display:none;width:46px;accent-color:#E25A2B;cursor:pointer;" />
        <button type="button" data-st="undo" title="撤回" aria-label="撤回" style="border:none;background:rgba(255,255,255,0.14);color:#fff;width:23px;height:23px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;margin-left:1px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg></button>
        <button type="button" data-st="redo" title="重做" aria-label="重做" style="border:none;background:rgba(255,255,255,0.14);color:#fff;width:23px;height:23px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13"/></svg></button>
        <button type="button" data-st="commit" title="确认贴上" aria-label="确认贴上" style="border:none;background:#E25A2B;color:#fff;width:23px;height:23px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;margin-left:1px;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></button>
        <button type="button" data-st="cancel" title="取消贴图" aria-label="取消贴图" style="border:none;background:rgba(255,255,255,0.16);color:#fff;width:23px;height:23px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
      `;
      bar.addEventListener('pointerdown', (e) => e.stopPropagation());
      bar.querySelector('[data-st="move"]').addEventListener('click', (e) => {
        e.stopPropagation();
        if (!this.sticker) return;
        this.sticker.mode = 'move';
        this._updateStickerBar();
        this._renderStickerOverlay(false);
      });
      bar.querySelector('[data-st="erase"]').addEventListener('click', (e) => {
        e.stopPropagation();
        if (!this.sticker) return;
        this.sticker.mode = 'erase';
        this._updateStickerBar();
        this._renderStickerOverlay(false);
      });
      bar.querySelector('[data-st="restore"]').addEventListener('click', (e) => {
        e.stopPropagation();
        if (!this.sticker) return;
        this.sticker.mode = 'restore';
        this._updateStickerBar();
        this._renderStickerOverlay(false);
      });
      bar.querySelector('[data-st="wand"]').addEventListener('click', (e) => {
        e.stopPropagation();
        if (!this.sticker) return;
        this._toggleStickerAutoWand();
      });
      bar.querySelector('[data-st="bsize"]').addEventListener('input', (e) => {
        e.stopPropagation();
        if (!this.sticker) return;
        this.sticker.brushSize = Number(e.target.value) || 14;
      });
      bar.querySelector('[data-st="undo"]').addEventListener('click', (e) => {
        e.stopPropagation();
        this.undoSticker();
      });
      bar.querySelector('[data-st="redo"]').addEventListener('click', (e) => {
        e.stopPropagation();
        this.redoSticker();
      });
      bar.querySelector('[data-st="commit"]').addEventListener('click', (e) => {
        e.stopPropagation();
        this.commitSticker();
      });
      bar.querySelector('[data-st="cancel"]').addEventListener('click', (e) => {
        e.stopPropagation();
        this.cancelSticker();
      });
      if (parent.parentElement) {
        parent.parentElement.insertBefore(bar, parent.nextSibling);
      } else {
        parent.appendChild(bar);
      }
      this._stickerBar = bar;
    }

    _updateStickerBar() {
      if (!this._stickerBar) return;
      if (!this.sticker) {
        this._stickerBar.style.display = 'none';
        return;
      }
      this._stickerBar.style.display = 'flex';
      const m = this.sticker.mode;
      ['move', 'erase', 'restore'].forEach((k) => {
        const b = this._stickerBar.querySelector(`[data-st="${k}"]`);
        if (b) b.style.background = (m === k) ? '#E25A2B' : 'rgba(255,255,255,0.14)';
      });
      const wandBtn = this._stickerBar.querySelector('[data-st="wand"]');
      if (wandBtn) {
        wandBtn.style.background = this.sticker.wandRemoved ? '#2D9C6F' : 'rgba(255,255,255,0.14)';
        wandBtn.textContent = this.sticker.wandRemoved ? '已去底' : '去底';
      }
      const bsize = this._stickerBar.querySelector('[data-st="bsize"]');
      if (bsize) bsize.style.display = (m === 'erase' || m === 'restore') ? 'inline-block' : 'none';
      const undoBtn = this._stickerBar.querySelector('[data-st="undo"]');
      if (undoBtn) {
        const canUndo = this.sticker.undoStack.length > 1;
        undoBtn.style.opacity = canUndo ? '1' : '0.35';
        undoBtn.disabled = !canUndo;
      }
      const redoBtn = this._stickerBar.querySelector('[data-st="redo"]');
      if (redoBtn) {
        const canRedo = this.sticker.redoStack.length > 0;
        redoBtn.style.opacity = canRedo ? '1' : '0.35';
        redoBtn.disabled = !canRedo;
      }
    }

    _bindDropAndPaste() {
      const stage = this.drawCanvas && this.drawCanvas.parentElement;
      if (stage) {
        stage.addEventListener('dragover', (e) => {
          e.preventDefault();
          stage.style.boxShadow = 'inset 0 0 0 2.5px #E25A2B';
        });
        stage.addEventListener('dragleave', () => {
          stage.style.boxShadow = '';
        });
        stage.addEventListener('drop', (e) => {
          e.preventDefault();
          stage.style.boxShadow = '';
          const files = e.dataTransfer && e.dataTransfer.files;
          if (!files || !files.length) return;
          for (let i = 0; i < files.length; i++) {
            if (files[i].type && files[i].type.startsWith('image/')) {
              this.loadStickerFile(files[i]);
              break;
            }
          }
        });
      }
      window.addEventListener('paste', (e) => {
        if (!this.drawCanvas || this.drawCanvas.offsetParent === null) return;
        const items = e.clipboardData && e.clipboardData.items;
        if (!items) return;
        for (let i = 0; i < items.length; i++) {
          if (items[i].type && items[i].type.startsWith('image/')) {
            const file = items[i].getAsFile();
            if (file) {
              e.preventDefault();
              this.loadStickerFile(file);
              break;
            }
          }
        }
      });
      window.addEventListener('keydown', (e) => {
        if (!this.sticker || !this.drawCanvas || this.drawCanvas.offsetParent === null) return;
        const mod = e.metaKey || e.ctrlKey;
        if (mod && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          if (e.shiftKey) this.redoSticker();
          else this.undoSticker();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          this.commitSticker();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          this.cancelSticker();
        }
      });
    }

    loadStickerFile(file) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => this.startStickerFromImage(img);
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    }

    startStickerFromImage(img) {
      if (this.sticker) this.commitSticker();
      if (this.penPts.length) {
        if (this.penClosed && this.penPts.length >= 3) this.commitPenShape();
        else this.cancelPenShape();
      }
      const maxDim = 340;
      const ratio = Math.min(1, maxDim / Math.max(1, img.width, img.height));
      const iw = Math.max(16, Math.round(img.width * ratio));
      const ih = Math.max(16, Math.round(img.height * ratio));

      const origCanvas = document.createElement('canvas');
      origCanvas.width = iw; origCanvas.height = ih;
      origCanvas.getContext('2d').drawImage(img, 0, 0, iw, ih);

      const editCanvas = document.createElement('canvas');
      editCanvas.width = iw; editCanvas.height = ih;
      const ectx = editCanvas.getContext('2d');
      ectx.drawImage(origCanvas, 0, 0);

      const sr = this.getSafeRect();
      const fitScale = Math.min((sr.w * 0.72) / iw, (sr.h * 0.72) / ih);

      this.sticker = {
        origCanvas,
        editCanvas,
        undoStack: [],
        redoStack: [],
        x: sr.x + sr.w * 0.5,
        y: sr.y + sr.h * 0.5,
        scale: fitScale,
        rot: 0,
        mode: 'move',
        brushSize: 14,
        wandRemoved: false,
        baseSnap: this.drawCtx.getImageData(0, 0, this.drawCanvas.width, this.drawCanvas.height),
      };
      this._pushStickerUndo();
      this._updateStickerBar();
      this._renderStickerOverlay(false);
    }

    _makeStickerStateSnap() {
      const st = this.sticker;
      return {
        imgData: st.editCanvas.getContext('2d').getImageData(0, 0, st.editCanvas.width, st.editCanvas.height),
        x: st.x,
        y: st.y,
        scale: st.scale,
        rot: st.rot,
        wandRemoved: st.wandRemoved,
      };
    }

    _applyStickerStateSnap(snap) {
      const st = this.sticker;
      if (!st || !snap) return;
      st.editCanvas.getContext('2d').putImageData(snap.imgData, 0, 0);
      st.x = snap.x;
      st.y = snap.y;
      st.scale = snap.scale;
      st.rot = snap.rot;
      st.wandRemoved = !!snap.wandRemoved;
      this._updateStickerBar();
      this._renderStickerOverlay(false);
    }

    _pushStickerUndo() {
      if (!this.sticker) return;
      const st = this.sticker;
      st.undoStack.push(this._makeStickerStateSnap());
      if (st.undoStack.length > 25) st.undoStack.shift();
      st.redoStack = [];
      this._updateStickerBar();
    }

    undoSticker() {
      const st = this.sticker;
      if (!st || st.undoStack.length <= 1) return false;
      const cur = st.undoStack.pop();
      st.redoStack.push(cur);
      this._applyStickerStateSnap(st.undoStack[st.undoStack.length - 1]);
      return true;
    }

    redoSticker() {
      const st = this.sticker;
      if (!st || st.redoStack.length === 0) return false;
      const next = st.redoStack.pop();
      st.undoStack.push(next);
      this._applyStickerStateSnap(next);
      return true;
    }

    _toggleStickerAutoWand() {
      if (!this.sticker) return;
      const st = this.sticker;
      const ectx = st.editCanvas.getContext('2d');
      const w = st.editCanvas.width, h = st.editCanvas.height;
      if (st.wandRemoved) {
        ectx.clearRect(0, 0, w, h);
        ectx.drawImage(st.origCanvas, 0, 0);
        st.wandRemoved = false;
        this._pushStickerUndo();
        this._updateStickerBar();
        this._renderStickerOverlay(false);
        return;
      }
      const img = ectx.getImageData(0, 0, w, h);
      const d = img.data;

      // Perceptual weighted color distance (much more accurate than raw RGB box!)
      const colorDist = (r1, g1, b1, r2, g2, b2) => {
        const dr = r1 - r2, dg = g1 - g2, db = b1 - b2;
        return Math.sqrt((2 * dr * dr + 4 * dg * dg + 3 * db * db) / 9);
      };

      // 1. Sample outer border pixels to find the SINGLE dominant background color
      //    (Protects subject parts that happen to touch one edge or corner!)
      const borderSamples = [];
      const stepX = Math.max(1, Math.floor(w / 16));
      const stepY = Math.max(1, Math.floor(h / 16));
      for (let x = 0; x < w; x += stepX) {
        borderSamples.push([x, 0], [x, h - 1]);
      }
      for (let y = stepY; y < h - 1; y += stepY) {
        borderSamples.push([0, y], [w - 1, y]);
      }

      const opaqueSamples = [];
      for (const [bx, by] of borderSamples) {
        const i = (by * w + bx) * 4;
        if (d[i + 3] >= 40) opaqueSamples.push([d[i], d[i + 1], d[i + 2]]);
      }
      if (!opaqueSamples.length) return;

      // Find the cluster with the most border pixels agreeing within distance <= 22
      let bestCluster = [];
      for (let a = 0; a < opaqueSamples.length; a++) {
        const [r0, g0, b0] = opaqueSamples[a];
        const cluster = [];
        for (let b = 0; b < opaqueSamples.length; b++) {
          const [r1, g1, b1] = opaqueSamples[b];
          if (colorDist(r0, g0, b0, r1, g1, b1) <= 22) cluster.push(opaqueSamples[b]);
        }
        if (cluster.length > bestCluster.length) bestCluster = cluster;
      }
      if (!bestCluster.length) return;

      let bgR = 0, bgG = 0, bgB = 0;
      for (const [r, g, b] of bestCluster) { bgR += r; bgG += g; bgB += b; }
      bgR = Math.round(bgR / bestCluster.length);
      bgG = Math.round(bgG / bestCluster.length);
      bgB = Math.round(bgB / bestCluster.length);

      // 2. Seed BFS ONLY from outer border pixels that actually match the dominant background
      const bgTol = 26;      // tight safe tolerance against dominant background
      const stepBarrier = 18; // stops cleanly at crisp subject outlines so it never leaks inside!
      const vis = new Uint8Array(w * h);
      const removed = new Uint8Array(w * h);
      const queue = [];

      const trySeed = (x, y) => {
        const p = y * w + x;
        if (vis[p]) return;
        const i = p * 4;
        if (d[i + 3] < 20) { vis[p] = 1; return; }
        if (colorDist(d[i], d[i + 1], d[i + 2], bgR, bgG, bgB) <= bgTol) {
          vis[p] = 1;
          queue.push(x, y);
        }
      };
      for (let x = 0; x < w; x++) { trySeed(x, 0); trySeed(x, h - 1); }
      for (let y = 1; y < h - 1; y++) { trySeed(0, y); trySeed(w - 1, y); }

      let head = 0;
      while (head < queue.length) {
        const cx = queue[head++];
        const cy = queue[head++];
        const p = cy * w + cx;
        const idx = p * 4;
        const cr = d[idx], cg = d[idx + 1], cb = d[idx + 2];
        d[idx + 3] = 0;
        removed[p] = 1;

        const nb = [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]];
        for (let k = 0; k < 4; k++) {
          const nx = nb[k][0], ny = nb[k][1];
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const np = ny * w + nx;
          if (vis[np]) continue;
          const pi = np * 4;
          if (d[pi + 3] < 20) { vis[np] = 1; continue; }
          const nr = d[pi], ng = d[pi + 1], nbCol = d[pi + 2];
          if (
            colorDist(nr, ng, nbCol, bgR, bgG, bgB) <= bgTol &&
            colorDist(nr, ng, nbCol, cr, cg, cb) <= stepBarrier
          ) {
            vis[np] = 1;
            queue.push(nx, ny);
          }
        }
      }

      // 3. Soft 1px edge feathering ONLY on boundary pixels that are partial background blend
      const softTol = bgTol + 18;
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const p = y * w + x;
          if (removed[p]) continue;
          const i = p * 4;
          if (d[i + 3] < 20) continue;
          if (removed[p - 1] || removed[p + 1] || removed[p - w] || removed[p + w]) {
            const dist = colorDist(d[i], d[i + 1], d[i + 2], bgR, bgG, bgB);
            if (dist < softTol) {
              const keepRatio = Math.max(0, Math.min(1, (dist - bgTol * 0.65) / (softTol - bgTol * 0.65)));
              d[i + 3] = Math.round(d[i + 3] * keepRatio);
            }
          }
        }
      }

      ectx.putImageData(img, 0, 0);
      st.wandRemoved = true;
      this._pushStickerUndo();
      this._updateStickerBar();
      this._renderStickerOverlay(false);
    }

    _stickerToLocal(pt) {
      const st = this.sticker;
      const dx = pt.x - st.x;
      const dy = pt.y - st.y;
      const cos = Math.cos(-st.rot);
      const sin = Math.sin(-st.rot);
      return {
        x: (dx * cos - dy * sin) / st.scale + st.editCanvas.width * 0.5,
        y: (dx * sin + dy * cos) / st.scale + st.editCanvas.height * 0.5,
      };
    }

    _getStickerHandles() {
      const st = this.sticker;
      const hw = st.editCanvas.width * st.scale * 0.5;
      const hh = st.editCanvas.height * st.scale * 0.5;
      const cos = Math.cos(st.rot), sin = Math.sin(st.rot);
      const toCanvas = (lx, ly) => ({
        x: st.x + lx * cos - ly * sin,
        y: st.y + lx * sin + ly * cos,
      });
      return {
        hw, hh,
        tl: toCanvas(-hw, -hh), // cancel ×
        tr: toCanvas(hw, -hh),  // confirm ✓
        br: toCanvas(hw, hh),   // scale + rotate ⤢
        bl: toCanvas(-hw, hh),
      };
    }

    _applyStickerBrush(a, b) {
      const st = this.sticker;
      if (!st) return;
      const la = this._stickerToLocal(a);
      const lb = this._stickerToLocal(b);
      const ectx = st.editCanvas.getContext('2d');
      const rLocal = Math.max(2, (st.brushSize / Math.max(0.12, st.scale)) * 0.5);
      const dist = Math.hypot(lb.x - la.x, lb.y - la.y);
      const steps = Math.max(1, Math.ceil(dist / Math.max(1.5, rLocal * 0.32)));

      if (st.mode === 'erase') {
        ectx.save();
        ectx.globalCompositeOperation = 'destination-out';
        ectx.fillStyle = '#000';
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          ectx.beginPath();
          ectx.arc(la.x + (lb.x - la.x) * t, la.y + (lb.y - la.y) * t, rLocal, 0, Math.PI * 2);
          ectx.fill();
        }
        ectx.restore();
      } else if (st.mode === 'restore') {
        ectx.save();
        ectx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const px = la.x + (lb.x - la.x) * t;
          const py = la.y + (lb.y - la.y) * t;
          ectx.moveTo(px + rLocal, py);
          ectx.arc(px, py, rLocal, 0, Math.PI * 2);
        }
        ectx.clip();
        ectx.drawImage(st.origCanvas, 0, 0);
        ectx.restore();
      }
      this._renderStickerOverlay(false);
    }

    _renderStickerOverlay(finalCommit) {
      const st = this.sticker;
      if (!st || !st.baseSnap) return;
      const ctx = this.drawCtx;
      const sr = this.getSafeRect();
      ctx.putImageData(st.baseSnap, 0, 0);

      const dw = st.editCanvas.width * st.scale;
      const dh = st.editCanvas.height * st.scale;

      if (!finalCommit) {
        // Ghosted full sticker outside safe box so user never loses sight of edges while moving
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.translate(st.x, st.y);
        ctx.rotate(st.rot);
        ctx.drawImage(st.editCanvas, -dw * 0.5, -dh * 0.5, dw, dh);
        ctx.restore();
      }

      // Full opacity sticker strictly clipped to safe drawing box
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(sr.x, sr.y, sr.w, sr.h, this.getSafeRadii());
      ctx.clip();
      ctx.translate(st.x, st.y);
      ctx.rotate(st.rot);
      ctx.drawImage(st.editCanvas, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();

      if (finalCommit) return;

      // Meitu-style bounding box + 3 corner handles (top-left ×, top-right ✓, bottom-right ⤢)
      const h = this._getStickerHandles();
      ctx.save();
      ctx.strokeStyle = '#E25A2B';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(h.tl.x, h.tl.y);
      ctx.lineTo(h.tr.x, h.tr.y);
      ctx.lineTo(h.br.x, h.br.y);
      ctx.lineTo(h.bl.x, h.bl.y);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      if (st.mode === 'move') {
        const drawHandle = (pt, bg, fg, type) => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 7.5, 0, Math.PI * 2);
          ctx.fillStyle = bg;
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.strokeStyle = fg;
          ctx.lineWidth = 1.6;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          if (type === 'x') {
            ctx.moveTo(pt.x - 2.6, pt.y - 2.6); ctx.lineTo(pt.x + 2.6, pt.y + 2.6);
            ctx.moveTo(pt.x + 2.6, pt.y - 2.6); ctx.lineTo(pt.x - 2.6, pt.y + 2.6);
          } else if (type === 'ok') {
            ctx.moveTo(pt.x - 3, pt.y + 0.2); ctx.lineTo(pt.x - 0.8, pt.y + 2.6); ctx.lineTo(pt.x + 3.2, pt.y - 2.4);
          } else {
            ctx.moveTo(pt.x - 2.6, pt.y - 2.6); ctx.lineTo(pt.x + 2.6, pt.y + 2.6);
            ctx.moveTo(pt.x + 0.2, pt.y + 2.6); ctx.lineTo(pt.x + 2.6, pt.y + 2.6); ctx.lineTo(pt.x + 2.6, pt.y + 0.2);
            ctx.moveTo(pt.x - 0.2, pt.y - 2.6); ctx.lineTo(pt.x - 2.6, pt.y - 2.6); ctx.lineTo(pt.x - 2.6, pt.y - 0.2);
          }
          ctx.stroke();
          ctx.restore();
        };
        drawHandle(h.tl, '#1B1613', '#fff', 'x');
        drawHandle(h.tr, '#2D9C6F', '#fff', 'ok');
        drawHandle(h.br, '#E25A2B', '#fff', 'scale');
      } else if (this._stickerHover) {
        // Erase / Restore brush preview circle
        ctx.beginPath();
        ctx.arc(this._stickerHover.x, this._stickerHover.y, st.brushSize * 0.5, 0, Math.PI * 2);
        ctx.strokeStyle = st.mode === 'erase' ? '#E25A2B' : '#2D9C6F';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.restore();
    }

    commitSticker() {
      if (!this.sticker) return;
      this._renderStickerOverlay(true);
      this.sticker = null;
      this._stickerDrag = null;
      this._stickerHover = null;
      this._updateStickerBar();
      this._pushHistory();
      this.onChange(this.getDataUrl());
    }

    cancelSticker() {
      if (!this.sticker) return;
      if (this.sticker.baseSnap) {
        this.drawCtx.putImageData(this.sticker.baseSnap, 0, 0);
      }
      this.sticker = null;
      this._stickerDrag = null;
      this._stickerHover = null;
      this._updateStickerBar();
    }

    _bindEvents() {
      this.drawCanvas.addEventListener('wheel', (e) => {
        if (!this.sticker) return;
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.07 : 0.93;
        this.sticker.scale = Math.max(0.08, Math.min(4.0, this.sticker.scale * factor));
        this._renderStickerOverlay(false);
      }, { passive: false });

      this.drawCanvas.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const pt = this._getCanvasPoint(e);
        if (this.sticker) {
          const st = this.sticker;
          if (st.mode === 'move') {
            const h = this._getStickerHandles();
            if (Math.hypot(pt.x - h.tl.x, pt.y - h.tl.y) <= 11) {
              this.cancelSticker();
              return;
            }
            if (Math.hypot(pt.x - h.tr.x, pt.y - h.tr.y) <= 11) {
              this.commitSticker();
              return;
            }
            if (Math.hypot(pt.x - h.br.x, pt.y - h.br.y) <= 12) {
              this._stickerDrag = {
                type: 'transform',
                startDist: Math.max(8, Math.hypot(pt.x - st.x, pt.y - st.y)),
                startAngle: Math.atan2(pt.y - st.y, pt.x - st.x),
                origScale: st.scale,
                origRot: st.rot,
              };
              try { this.drawCanvas.setPointerCapture(e.pointerId); } catch {}
              return;
            }
            this._stickerDrag = {
              type: 'move',
              offX: pt.x - st.x,
              offY: pt.y - st.y,
            };
          } else {
            this._stickerDrag = { type: 'brush', lastPt: pt };
            this._stickerHover = pt;
            this._applyStickerBrush(pt, pt);
          }
          try { this.drawCanvas.setPointerCapture(e.pointerId); } catch {}
          return;
        }
        if (this.activeShape) {
          const sh = this.activeShape;
          const h = this._getShapeHandles(sh);
          if (Math.hypot(pt.x - h.tl.x, pt.y - h.tl.y) <= 11) {
            this.cancelActiveShape();
            return;
          }
          if (Math.hypot(pt.x - h.tr.x, pt.y - h.tr.y) <= 11) {
            this.commitActiveShape();
            return;
          }
          if (Math.hypot(pt.x - h.br.x, pt.y - h.br.y) <= 12) {
            this._shapeDrag = {
              type: 'transform',
              startDist: Math.max(8, Math.hypot(pt.x - sh.cx, pt.y - sh.cy)),
              startAngle: Math.atan2(pt.y - sh.cy, pt.x - sh.cx),
              origW: sh.w,
              origH: sh.h,
              origRot: sh.rot,
            };
            try { this.drawCanvas.setPointerCapture(e.pointerId); } catch {}
            return;
          }
          if (this._pointInActiveShape(pt)) {
            this._shapeDrag = {
              type: 'move',
              offX: pt.x - sh.cx,
              offY: pt.y - sh.cy,
            };
            try { this.drawCanvas.setPointerCapture(e.pointerId); } catch {}
            return;
          }
          // Clicking outside commits the current shape and immediately starts a new stroke/shape!
          this.commitActiveShape();
        }
        if (this.tool === 'fill') {
          this._floodFill(pt);
          return;
        }
        if (this.tool === 'pen') {
          if (this.penClosed) {
            // Starting a new shape commits the previous closed shape automatically!
            this.commitPenShape();
          }
          if (!this.penBaseSnap) {
            this.penBaseSnap = this.drawCtx.getImageData(0, 0, this.drawCanvas.width, this.drawCanvas.height);
          }
          // Clicking near first point closes & fills!
          if (this.penPts.length >= 3) {
            const f = this.penPts[0];
            if (Math.hypot(pt.x - f.x, pt.y - f.y) <= 11) {
              this.penClosed = true;
              this._renderPenOverlay();
              this._updatePenBar();
              return;
            }
          }
          this.penPts.push({ x: pt.x, y: pt.y, hx: null, hy: null, ix: null, iy: null });
          this.penDraggingHandle = true;
          this._renderPenOverlay();
          this._updatePenBar();
          try { this.drawCanvas.setPointerCapture(e.pointerId); } catch {}
          return;
        }
        this.drawing = true;
        this.startPt = pt;
        this.lastPt = pt;
        if (this.tool === 'line' || this.tool === 'rect' || this.tool === 'circle') {
          this.shapeSnapshot = this.drawCtx.getImageData(0, 0, this.drawCanvas.width, this.drawCanvas.height);
        } else if (this.tool === 'willow') {
          this.shapeSnapshot = this.drawCtx.getImageData(0, 0, this.drawCanvas.width, this.drawCanvas.height);
          this._willowPts = [pt];
        } else {
          this._strokeLine(this.lastPt, { x: this.lastPt.x + 0.1, y: this.lastPt.y + 0.1 });
        }
        try { this.drawCanvas.setPointerCapture(e.pointerId); } catch {}
      });
      this.drawCanvas.addEventListener('dblclick', (e) => {
        if (this.sticker && this.sticker.mode === 'move') {
          e.preventDefault();
          this.commitSticker();
          return;
        }
        if (this.activeShape) {
          e.preventDefault();
          this.commitActiveShape();
          return;
        }
        if (this.tool === 'pen' && !this.penClosed && this.penPts.length >= 3) {
          e.preventDefault();
          this.penClosed = true;
          this._renderPenOverlay();
          this._updatePenBar();
        }
      });
      this.drawCanvas.addEventListener('pointermove', (e) => {
        const pt = this._getCanvasPoint(e);
        if (this.sticker) {
          const st = this.sticker;
          this._stickerHover = pt;
          if (!this._stickerDrag) {
            if (st.mode !== 'move') this._renderStickerOverlay(false);
            return;
          }
          e.preventDefault();
          if (this._stickerDrag.type === 'move') {
            st.x = pt.x - this._stickerDrag.offX;
            st.y = pt.y - this._stickerDrag.offY;
            this._renderStickerOverlay(false);
          } else if (this._stickerDrag.type === 'transform') {
            const dist = Math.max(8, Math.hypot(pt.x - st.x, pt.y - st.y));
            const angle = Math.atan2(pt.y - st.y, pt.x - st.x);
            st.scale = Math.max(0.08, Math.min(4.0, this._stickerDrag.origScale * (dist / this._stickerDrag.startDist)));
            st.rot = this._stickerDrag.origRot + (angle - this._stickerDrag.startAngle);
            this._renderStickerOverlay(false);
          } else if (this._stickerDrag.type === 'brush') {
            this._applyStickerBrush(this._stickerDrag.lastPt, pt);
            this._stickerDrag.lastPt = pt;
          }
          return;
        }
        if (this.activeShape && this._shapeDrag) {
          e.preventDefault();
          const sh = this.activeShape;
          if (this._shapeDrag.type === 'move') {
            sh.cx = pt.x - this._shapeDrag.offX;
            sh.cy = pt.y - this._shapeDrag.offY;
          } else if (this._shapeDrag.type === 'transform') {
            const dist = Math.max(8, Math.hypot(pt.x - sh.cx, pt.y - sh.cy));
            const angle = Math.atan2(pt.y - sh.cy, pt.x - sh.cx);
            const ratio = Math.max(0.15, Math.min(4.0, dist / this._shapeDrag.startDist));
            sh.w = Math.max(6, this._shapeDrag.origW * ratio);
            if (sh.type !== 'line') sh.h = Math.max(6, this._shapeDrag.origH * ratio);
            sh.rot = this._shapeDrag.origRot + (angle - this._shapeDrag.startAngle);
          }
          this._renderActiveShape(false);
          return;
        }
        if (this.tool === 'pen') {
          this.penHoverPt = pt;
          if (this.penDraggingHandle && this.penPts.length > 0 && !this.penClosed) {
            const curr = this.penPts[this.penPts.length - 1];
            const d = Math.hypot(pt.x - curr.x, pt.y - curr.y);
            if (d > 5) {
              curr.hx = pt.x;
              curr.hy = pt.y;
              curr.ix = curr.x * 2 - pt.x;
              curr.iy = curr.y * 2 - pt.y;
            }
          }
          if (this.penPts.length > 0 && !this.penClosed) this._renderPenOverlay();
          return;
        }
        if (!this.drawing) return;
        e.preventDefault();
        if (this.tool === 'line' || this.tool === 'rect' || this.tool === 'circle') {
          this._drawShapePreview(this.startPt, pt);
        } else if (this.tool === 'willow') {
          const prev = this._willowPts && this._willowPts[this._willowPts.length - 1];
          if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 1.6) {
            this._willowPts.push(pt);
            this._renderWillowLasso(false);
          }
          this.lastPt = pt;
        } else {
          this._strokeLine(this.lastPt, pt);
          this.lastPt = pt;
        }
      });
      const finish = () => {
        if (this.sticker) {
          if (this._stickerDrag) {
            this._pushStickerUndo();
          }
          this._stickerDrag = null;
          return;
        }
        if (this._shapeDrag) {
          this._shapeDrag = null;
          return;
        }
        if (this.tool === 'pen') {
          this.penDraggingHandle = false;
          return;
        }
        if (!this.drawing) return;
        if (this.tool === 'line' || this.tool === 'rect' || this.tool === 'circle') {
          this.drawing = false;
          this.lastPt = null;
          this.startPt = null;
          this.shapeSnapshot = null;
          if (this.activeShape && Math.max(this.activeShape.w, this.activeShape.h) >= 5) {
            this._updateShapeBar();
            this._renderActiveShape(false);
          } else {
            this.cancelActiveShape();
          }
          return;
        }
        if (this.tool === 'willow') {
          if (this._willowPts && this._willowPts.length >= 3) {
            this._renderWillowLasso(true);
          } else if (this.shapeSnapshot) {
            this.drawCtx.putImageData(this.shapeSnapshot, 0, 0);
          }
          this._willowPts = [];
        }
        this.drawing = false;
        this.lastPt = null;
        this.startPt = null;
        this.shapeSnapshot = null;
        this._pushHistory();
        this.onChange(this.getDataUrl());
      };
      this.drawCanvas.addEventListener('pointerup', finish);
      this.drawCanvas.addEventListener('pointercancel', finish);
    }

    openImageImport() {
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.style.display = 'none';
      document.body.appendChild(fileInput);
      fileInput.addEventListener('change', () => {
        const file = fileInput.files && fileInput.files[0];
        document.body.removeChild(fileInput);
        if (file) this.loadStickerFile(file);
      });
      fileInput.click();
    }
  }

  function exportOutfitFile(outfit) {
    const payload = {
      format: 'qiyu-outfit-v1',
      id: outfit.id || ('outfit_' + Date.now()),
      name: outfit.name || '未命名装扮',
      slot: outfit.slot || 'head',
      author: outfit.author || '奇鱼玩家',
      imageData: outfit.imageData,
      createdAt: outfit.createdAt || new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${payload.name.replace(/[\\/:*?"<>|]/g, '_')}.qiyuoutfit`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 200);
  }

  global.QIYU_OUTFIT_SLOTS = OUTFIT_SLOTS;
  global.QIYU_STUDIO_PALETTE = PALETTE;
  global.QiYuOutfitStudio = QiYuOutfitStudio;
  global.exportQiYuOutfitFile = exportOutfitFile;
})(window);
