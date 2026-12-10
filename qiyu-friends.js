/**
 * 奇遇 Friends (QiYu Friends) — 5 Deep-Sea Desktop Companions (Q-Elastic Edition)
 * 1. 干贝 (ganbei): Fluffy cream-yellow scallop, super bouncy & joyful optimist
 * 2. 桶苹 (tongping): Chubby rounded red foraging bucket with sprout handle, sparkly eyes, "mimimi", juicy Q-bounce
 * 3. 乌球 (wuqiu): Round sky-blue baby octopus with cute little round ball feet underneath, silent high-IQ denpa ball
 * 4. 珍石 (zhenshi): Classic faceted diamond-shaped ordinary rock with ONLY two thin weary arms (no legs!)
 * 5. 小盒子 (xiaohezi): Mint-green gift box with silky curved elastic ribbon arms & spring-overshoot Q-elastic lid peek
 *
 * Christmas Sync Rule:
 * - christmasMode = 'none' | 'hat' | 'antlers'
 *   - QiYu Santa full set -> Friends wear 'antlers'
 *   - QiYu Elf / Reindeer / Santa Hat -> Friends wear 'hat'
 */

class QiYuFriend {
  constructor(type, x, y, scale = 1.0) {
    this.type = type; // 'ganbei' | 'tongping' | 'wuqiu' | 'zhenshi' | 'xiaohezi'
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.scale = scale;
    this.time = Math.random() * 10;
    this.dir = Math.random() < 0.5 ? 1 : -1;
    this.isDragging = false;
    this.isAirborne = false;
    this.squash = 1.0;
    this.squashVel = 0;
    this.rotation = 0;

    // Lightweight per-character action state
    this.state = 'idle'; // 'idle' | 'walk' | 'special'
    this.stateTimer = 1.4 + Math.random() * 2.4;
    this.lidOpen = 0; // spring-driven Q-elastic lid for xiaohezi
    this.lidVel = 0;
    this.zoomieTimer = 0; // tongping occasional burst
    this.sighTimer = 0; // zhenshi occasional sigh
    this.talkText = '';
    this.talkTimer = 0;
    this.dragGrabX = 0;
    this.dragGrabY = 0;
    this.pointerHist = [];
  }

  static META = {
    ganbei: {
      name: '干贝',
      tag: '大大咧咧乐天派',
      desc: '字面意思就是一个干贝。大大咧咧的乐天派，有时候有点过于跳脱，会被觉得很吵闹。',
      lines: ['哈哈哈今天也太热闹了吧！', '冲冲冲！干贝来给你打气！', '哎呀我又跳太高了哈哈！', '奇鱼快来看我翻个跟头！'],
    },
    tongping: {
      name: '桶苹',
      tag: '呆萌赶海小桶',
      desc: '其实是一个赶海用的桶，浑身圆滚滚超 Q 弹，眼睛亮晶晶的。说话带「咪」口头禅，偶尔会暴走！',
      lines: ['桶苹今天也亮晶晶的咪！', '小小身体大大能量咪！', '突然想冲刺一下咪！', '我是赶海小桶不是苹果咪~'],
    },
    wuqiu: {
      name: '乌球',
      tag: '高智商电波系',
      desc: '圆滚滚的小章鱼，底下是几个小圆球脚，沉稳高智商但有些电波系，常被当成球扔来扔去。',
      lines: ['……', '………', '……？', '…'],
    },
    zhenshi: {
      name: '珍石',
      tag: '微丧小镇青年',
      desc: '一颗钻石形状的普通石头，只有两只细长小手。梦想是被游人捡走放进展示柜，有点丧、看透一切。',
      lines: ['唉……我只是颗普通的石头罢了。', '什么时候才能被放进亮晶晶的展示柜呢…', '看透了，工作就是一块又一块的石头。', '挺好的，就这样发呆也挺好的。'],
    },
    xiaohezi: {
      name: '小盒子',
      tag: '极度内向神秘盒',
      desc: '盒子只是 ta 的外壳，里面装着什么无从得知。偶尔会用丝带手把盖子顶开偷看两眼，太内向啦。',
      lines: ['……', '别看我……', '太内向了没办法…', '里面装了什么才不告诉你…'],
    },
  };

  say(line, dur = 3.2) {
    this.talkText = line;
    this.talkTimer = dur;
  }

  jiggle(strength = 0.24) {
    this.squash = 1 + strength;
    this.squashVel = -strength * 14;
  }

  poke() {
    this.jiggle(0.28);
    const meta = QiYuFriend.META[this.type];
    if (this.type === 'xiaohezi') {
      this.state = this.state === 'special' ? 'idle' : 'special';
      this.stateTimer = 3.6;
      this.lidVel += this.state === 'special' ? 9.5 : -8.0;
    } else if (this.type === 'tongping') {
      this.zoomieTimer = 1.7;
      this.vy = -210;
      this.isAirborne = true;
    } else if (this.type === 'ganbei') {
      this.vy = -340;
      this.vx = (Math.random() < 0.5 ? -1 : 1) * 110;
      this.isAirborne = true;
    } else if (this.type === 'wuqiu') {
      this.vy = -240;
      this.vx = (Math.random() < 0.5 ? -1 : 1) * 160;
      this.isAirborne = true;
    } else if (this.type === 'zhenshi') {
      this.sighTimer = 2.2;
    }
    if (meta && meta.lines.length) {
      this.say(meta.lines[Math.floor(Math.random() * meta.lines.length)], 3.4);
    }
  }

  hitTest(px, py) {
    const r = 40 * this.scale;
    return Math.hypot(px - this.x, py - (this.y - 34 * this.scale)) <= r;
  }

  startLeaving(screenWidth) {
    this.isLeaving = true;
    this.isDragging = false;
    this.isAirborne = false;
    this.state = 'walk';
    this.dir = this.x < (screenWidth || 1200) * 0.5 ? -1 : 1;
    const byeLines = {
      ganbei: '拜拜啦！下次再叫我一起蹦！',
      tongping: '桶苹先回家啦咪！',
      wuqiu: '……',
      zhenshi: '走了，回海边躺着了…',
      xiaohezi: '那我先回箱子里啦…',
    };
    this.talkText = byeLines[this.type] || '拜拜啦～';
    this.talkTimer = 3.2;
    this.jiggle(0.2);
  }

  update(dt, width, height, floorY, bounds = null) {
    this.time += dt;
    if (this.talkTimer > 0) this.talkTimer = Math.max(0, this.talkTimer - dt);
    if (this.zoomieTimer > 0) this.zoomieTimer = Math.max(0, this.zoomieTimer - dt);
    if (this.sighTimer > 0) this.sighTimer = Math.max(0, this.sighTimer - dt);
    const minX = (bounds && typeof bounds.minX === 'number') ? bounds.minX : 52 * this.scale;
    const maxX = (bounds && typeof bounds.maxX === 'number') ? bounds.maxX : width - 52 * this.scale;

    // Extra juicy Q-elastic squash & stretch spring!
    const stiffness = (this.type === 'tongping' || this.type === 'ganbei' || this.type === 'wuqiu') ? 135 : 105;
    const damping = (this.type === 'tongping' || this.type === 'ganbei' || this.type === 'wuqiu') ? 8.2 : 10.5;
    const sqForce = (1.0 - this.squash) * stiffness - this.squashVel * damping;
    this.squashVel += sqForce * dt;
    this.squash = Math.max(0.68, Math.min(1.42, this.squash + this.squashVel * dt));

    // Spring-driven Q-elastic lid for XiaoHeZi (with bouncy overshoot!)
    if (this.type === 'xiaohezi') {
      const targetOpen = (this.state === 'special' || this.talkTimer > 0) ? 1.0 : 0.0;
      const lidForce = (targetOpen - this.lidOpen) * 145 - this.lidVel * 9.2;
      this.lidVel += lidForce * dt;
      this.lidOpen = Math.max(-0.08, Math.min(1.32, this.lidOpen + this.lidVel * dt));
      // Couple lid pop with subtle box body squish!
      if (Math.abs(this.lidVel) > 2.2) {
        this.squashVel -= this.lidVel * 0.14 * dt * 20;
      }
    }

    if (this.isDragging) {
      this.rotation *= 0.85;
      return;
    }

    // Airborne / Ball bounce physics (WuQiu & GanBei bounce super happily!)
    if (this.isAirborne) {
      const gravity = this.type === 'wuqiu' ? 1120 : 1320;
      this.vy += gravity * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.type === 'wuqiu') this.rotation += this.vx * dt * 0.016;
      else if (this.type === 'ganbei') this.rotation = Math.sin(this.time * 14) * 0.22;
      else this.rotation *= 0.92;

      const airMinX = bounds ? minX : 42 * this.scale;
      const airMaxX = bounds ? maxX : width - 42 * this.scale;
      if (this.x < airMinX) {
        this.x = airMinX;
        this.vx = Math.abs(this.vx) * (this.type === 'wuqiu' ? 0.84 : 0.65);
        this.jiggle(0.22);
      } else if (this.x > airMaxX) {
        this.x = airMaxX;
        this.vx = -Math.abs(this.vx) * (this.type === 'wuqiu' ? 0.84 : 0.65);
        this.jiggle(0.22);
      }
      if (this.y >= floorY) {
        this.y = floorY;
        const bounce = this.type === 'wuqiu' ? 0.68 : (this.type === 'ganbei' ? 0.56 : (this.type === 'tongping' ? 0.45 : 0.25));
        if (Math.abs(this.vy) > 120) {
          this.vy = -Math.abs(this.vy) * bounce;
          this.vx *= 0.85;
          this.jiggle(0.28);
        } else {
          this.vy = 0;
          this.vx = 0;
          this.isAirborne = false;
          this.jiggle(0.2);
        }
      }
      return;
    }

    this.rotation += (0 - this.rotation) * Math.min(1, dt * 8);
    this.y += (floorY - this.y) * Math.min(1, dt * 10);

    // Running briskly off-screen when user right-clicks "拜拜"!
    if (this.isLeaving) {
      this.state = 'walk';
      const leaveSpd = this.type === 'zhenshi' ? 115 : (this.type === 'ganbei' ? 210 : 175);
      this.x += this.dir * leaveSpd * dt;
      if (this.x < -100 * this.scale || this.x > width + 100 * this.scale) {
        this.leftScreen = true;
      }
      return;
    }

    // Character-specific autonomous behavior
    this.stateTimer -= dt;
    if (this.stateTimer <= 0) {
      const r = Math.random();
      if (this.type === 'xiaohezi') {
        const nextSpec = r < 0.50;
        // Closed box stays completely still in place (never walks autonomously!)
        this.state = nextSpec ? 'special' : 'idle';
        if (nextSpec) this.lidVel += 7.5;
        this.stateTimer = nextSpec ? (2.4 + Math.random() * 2.0) : (2.8 + Math.random() * 3.2);
      } else if (this.type === 'ganbei') {
        // Super lively & excitable! Loves hopping around & jumping!
        if (r < 0.35) {
          this.vy = -270 - Math.random() * 70;
          this.vx = this.dir * (75 + Math.random() * 55);
          this.isAirborne = true;
          this.jiggle(0.25);
          this.state = 'walk';
          this.stateTimer = 1.6 + Math.random() * 1.8;
        } else {
          this.state = r < 0.84 ? 'walk' : 'idle';
          this.stateTimer = 1.5 + Math.random() * 2.0;
        }
      } else if (this.type === 'tongping') {
        if (r < 0.22) {
          this.zoomieTimer = 1.6;
          this.state = 'walk';
          this.jiggle(0.26);
          this.stateTimer = 1.8;
        } else {
          this.state = r < 0.60 ? 'walk' : 'idle';
          this.stateTimer = 2.2 + Math.random() * 2.8;
        }
      } else if (this.type === 'zhenshi') {
        this.state = r < 0.24 ? 'walk' : 'idle';
        if (r > 0.65) this.sighTimer = 2.2;
        this.stateTimer = 3.5 + Math.random() * 4.5;
      } else {
        // wuqiu
        this.state = r < 0.38 ? 'walk' : 'idle';
        this.stateTimer = 2.8 + Math.random() * 3.8;
      }
      if (Math.random() < 0.5) this.dir *= -1;
    }

    // If QiYu is pinned/staying somewhere else and this friend is outside the cozy radius, follow back over!
    if (bounds && (this.x < minX || this.x > maxX)) {
      this.dir = this.x < minX ? 1 : -1;
      const catchupSpd = this.type === 'xiaohezi' ? 110 : 135;
      this.x += this.dir * catchupSpd * dt;
      if (this.type !== 'xiaohezi') this.state = 'walk';
      return;
    }

    if (this.state === 'walk') {
      let spd = 28;
      if (this.type === 'ganbei') spd = 64;
      else if (this.type === 'tongping') spd = this.zoomieTimer > 0 ? 135 : 38;
      else if (this.type === 'zhenshi') spd = 15;
      else if (this.type === 'xiaohezi') spd = 22;
      else if (this.type === 'wuqiu') spd = 28;

      this.x += this.dir * spd * dt;
      if (this.x < minX) { this.x = minX; this.dir = 1; }
      if (this.x > maxX) { this.x = maxX; this.dir = -1; }
    }
  }

  render(ctx, christmasMode = 'none', floorY = null, groupOutfit = null) {
    const s = this.scale;
    const isMoving = this.state === 'walk' && !this.isAirborne && !this.isDragging;
    let hop = 0;
    let hopTilt = 0;
    let hopSquash = 0;
    if (isMoving) {
      const freq = this.type === 'ganbei' ? 11.5 : (this.zoomieTimer > 0 ? 16 : (this.type === 'tongping' ? 8.0 : 6.0));
      const rawSin = Math.sin(this.time * freq);
      const amp = this.type === 'ganbei' ? 18 : (this.type === 'tongping' ? (this.zoomieTimer > 0 ? 11 : 7.5) : (this.type === 'zhenshi' ? 2.5 : 5));
      hop = Math.abs(rawSin) * amp * s;
      hopTilt = this.type === 'ganbei' ? Math.cos(this.time * freq) * 0.14 : (this.type === 'tongping' ? Math.cos(this.time * freq) * 0.08 : 0);
      hopSquash = (0.5 - Math.abs(rawSin)) * (this.type === 'tongping' || this.type === 'ganbei' ? 0.14 : 0.06);
    } else if (this.type === 'ganbei' && !this.isAirborne && !this.isDragging) {
      // Even when idle, GanBei gently bounces excitedly!
      hop = Math.abs(Math.sin(this.time * 5.8)) * 5.5 * s;
      hopTilt = Math.sin(this.time * 2.9) * 0.06;
    }

    const xiaoheziClosed = this.type === 'xiaohezi' && this.lidOpen < 0.05 && !isMoving && !this.isAirborne && !this.isDragging;
    const breathAmp = xiaoheziClosed ? 0 : ((this.type === 'tongping' || this.type === 'wuqiu') ? 0.048 : 0.028);
    const breath = breathAmp > 0 ? Math.sin(this.time * (this.type === 'tongping' ? 3.8 : 2.8)) * breathAmp : 0;

    ctx.save();
    // Ground-anchored shadow — all 5 friends share the EXACT same ground plane (groundY + 1.5 * s)!
    const groundY = floorY !== null ? floorY : this.y;
    const alt = Math.max(0, (groundY - this.y) + hop);
    const shFactor = Math.max(0.25, 1 - alt / (220 * s));
    const shRx = this.type === 'xiaohezi' ? 27 * s : 26 * s;
    ctx.fillStyle = `rgba(29, 26, 23, ${(0.10 * shFactor).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(this.x, groundY + 1.5 * s, shRx * shFactor, 4.5 * s * shFactor, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(this.x, this.y - hop);
    ctx.rotate(this.rotation + hopTilt);
    const sx = (this.squash + hopSquash) * (1 - breath);
    const sy = (1 / Math.max(0.72, this.squash + hopSquash)) * (1 + breath);
    ctx.scale(sx, sy);

    let hatY = -62 * s;
    let hatScale = s;

    if (this.type === 'ganbei') {
      this.drawGanBei(ctx, s);
      hatY = -64 * s;
    } else if (this.type === 'tongping') {
      this.drawTongPing(ctx, s);
      hatY = -58 * s;
    } else if (this.type === 'wuqiu') {
      this.drawWuQiu(ctx, s);
      hatY = -50 * s;
      hatScale = s * 0.94;
    } else if (this.type === 'zhenshi') {
      this.drawZhenShi(ctx, s);
      hatY = -58 * s;
      hatScale = s * 0.92;
    } else if (this.type === 'xiaohezi') {
      this.drawXiaoHeZi(ctx, s);
      hatY = -53 * s - Math.max(0, this.lidOpen) * 12 * s;
    }

    if (christmasMode === 'hat') {
      if (this.type === 'tongping') {
        this.drawSantaHat(ctx, 0, -58 * s, s * 1.24);
      } else {
        this.drawSantaHat(ctx, 0, hatY, hatScale);
      }
    } else if (christmasMode === 'antlers') {
      if (this.type === 'tongping') {
        this.drawReindeerAntlers(ctx, 0, -59 * s, s * 0.92, true);
      } else if (this.type === 'xiaohezi') {
        this.drawReindeerAntlers(ctx, 0, -50 * s - Math.max(0, this.lidOpen) * 12 * s, s * 0.92, true);
      } else {
        this.drawReindeerAntlers(ctx, 0, hatY + 2 * s, hatScale, false);
      }
    }

    const activeGroup = groupOutfit || this.groupOutfit || null;
    if (activeGroup) {
      const eyeY = this.type === 'wuqiu' ? -27 * s : (this.type === 'zhenshi' ? -34 * s : (this.type === 'xiaohezi' ? -30 * s : -36 * s));
      this.drawGroupOutfit(ctx, activeGroup, hatY, eyeY, hatScale);
    }

    ctx.restore();

    if (this.talkTimer > 0 && this.talkText) {
      this.drawMiniBubble(ctx, this.x, this.y - 88 * s - hop, this.talkText, s);
    }
  }

  // ---- 1. 干贝 (Super lively & bouncy cream-yellow scallop!) ----
  drawGanBei(ctx, s) {
    const wave = Math.sin(this.time * 12) * 8 * s;
    const kick = Math.sin(this.time * 12 + 0.8) * 5 * s;

    // Energetic waving arms & kicking legs
    ctx.strokeStyle = '#EFE19B';
    ctx.lineWidth = 4.6 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-24 * s, -30 * s);
    ctx.quadraticCurveTo(-36 * s, -22 * s + wave, -38 * s, -34 * s + wave);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(24 * s, -30 * s);
    ctx.quadraticCurveTo(36 * s, -24 * s - wave, 38 * s, -38 * s - wave);
    ctx.stroke();
    // Bouncy little legs
    ctx.beginPath();
    ctx.moveTo(-11 * s, -12 * s);
    ctx.quadraticCurveTo(-16 * s, -4 * s, -15 * s - kick * 0.4, 0);
    ctx.moveTo(11 * s, -12 * s);
    ctx.quadraticCurveTo(16 * s, -4 * s, 15 * s + kick * 0.4, 0);
    ctx.stroke();

    // Fluffy scalloped cloud silhouette (with solid center fill so no white gap ever appears!)
    ctx.fillStyle = '#F5E7A1';
    ctx.beginPath();
    ctx.arc(0, -38 * s, 22 * s, 0, Math.PI * 2);
    ctx.arc(-16 * s, -48 * s, 16 * s, 0, Math.PI * 2);
    ctx.arc(0, -54 * s, 18 * s, 0, Math.PI * 2);
    ctx.arc(17 * s, -47 * s, 16 * s, 0, Math.PI * 2);
    ctx.arc(-19 * s, -31 * s, 16 * s, 0, Math.PI * 2);
    ctx.arc(18 * s, -30 * s, 16 * s, 0, Math.PI * 2);
    ctx.arc(0, -24 * s, 21 * s, 0, Math.PI * 2);
    ctx.fill();

    // Scallop curly bangs
    ctx.strokeStyle = '#DEC975';
    ctx.lineWidth = 2.0 * s;
    ctx.beginPath(); ctx.arc(-10 * s, -52 * s, 6 * s, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(2 * s, -54 * s, 6.5 * s, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(13 * s, -51 * s, 5.5 * s, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();

    // Cheerful tall pill eyes
    ctx.fillStyle = '#1D1A17';
    ctx.beginPath();
    ctx.roundRect(-12 * s, -45 * s, 4.6 * s, 12 * s, 2.3 * s);
    ctx.roundRect(6 * s, -47 * s, 4.6 * s, 12 * s, 2.3 * s);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-10 * s, -42.5 * s, 1.3 * s, 0, Math.PI * 2);
    ctx.arc(8 * s, -44.5 * s, 1.3 * s, 0, Math.PI * 2);
    ctx.fill();

    // Soft, joyful wide white smile with gently rounded corners (not sharp!)
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6.2 * s;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-12.5 * s, -27 * s);
    ctx.quadraticCurveTo(0, -18.5 * s, 13.5 * s, -30 * s);
    ctx.stroke();
  }

  // ---- 2. 桶苹 (Chubby, rounded, plump Q-elastic red foraging bucket — thinner/shorter limbs + proper V-sprout!) ----
  drawTongPing(ctx, s) {
    const isMoving = this.state === 'walk' && !this.isAirborne && !this.isDragging;
    const legSwing = isMoving ? Math.sin(this.time * (this.zoomieTimer > 0 ? 18 : 8.5)) * 2.8 * s : 0;
    // Thinner & shorter cute little legs & side stubs
    ctx.strokeStyle = '#DC2F2F';
    ctx.lineWidth = 3.2 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7.5 * s, -9 * s);
    ctx.lineTo(-8 * s, -2 * s + legSwing * 0.45);
    ctx.moveTo(7.5 * s, -9 * s);
    ctx.lineTo(8 * s, -2 * s - legSwing * 0.45);
    ctx.moveTo(-23.5 * s, -22 * s);
    ctx.lineTo(-27.2 * s, -19.5 * s + legSwing * 0.25);
    ctx.moveTo(23.5 * s, -22 * s);
    ctx.lineTo(27.2 * s, -19.5 * s - legSwing * 0.25);
    ctx.stroke();

    // Dark brown arched handle
    ctx.strokeStyle = '#4B2A20';
    ctx.lineWidth = 3.4 * s;
    ctx.beginPath();
    ctx.arc(0, -56 * s, 11.5 * s, Math.PI * 1.04, Math.PI * 1.96);
    ctx.stroke();

    // Two cute chubby rounded green leaves nestled right on top of the handle arch (no long stick!)
    ctx.fillStyle = '#82D95B';
    ctx.beginPath();
    ctx.ellipse(-3.2 * s, -70.5 * s, 3.4 * s, 4.6 * s, -0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6AC447';
    ctx.beginPath();
    ctx.ellipse(3.6 * s, -71.5 * s, 4.0 * s, 5.4 * s, 0.55, 0, Math.PI * 2);
    ctx.fill();

    // Plump, chubby, rounded red body (soft bulging apple-like bucket silhouette!)
    ctx.fillStyle = '#E53535';
    ctx.beginPath();
    ctx.moveTo(-19 * s, -54 * s);
    ctx.bezierCurveTo(-30 * s, -44 * s, -30 * s, -16 * s, -17 * s, -9 * s);
    ctx.quadraticCurveTo(0, -3 * s, 17 * s, -9 * s);
    ctx.bezierCurveTo(30 * s, -16 * s, 30 * s, -44 * s, 19 * s, -54 * s);
    ctx.closePath();
    ctx.fill();

    // Soft glossy belly highlight for extra round Q-elastic feel
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.ellipse(-13 * s, -36 * s, 4.2 * s, 9.5 * s, 0.22, 0, Math.PI * 2);
    ctx.fill();

    // Bucket inner opening ellipse
    ctx.fillStyle = '#9E1F22';
    ctx.beginPath();
    ctx.ellipse(0, -54 * s, 18.5 * s, 4.8 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sparkly wide starry eyes
    [-9 * s, 9 * s].forEach((ex) => {
      ctx.fillStyle = '#1D1A17';
      ctx.beginPath();
      ctx.ellipse(ex, -27 * s, 4.9 * s, 4.4 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - 1.5 * s, -28.4 * s, 1.9 * s, 0, Math.PI * 2);
      ctx.arc(ex + 1.8 * s, -26 * s, 1.0 * s, 0, Math.PI * 2);
      ctx.fill();
    });

    // Crisp cute cat-style 'w' mouth (single continuous path, no connecting line bug!)
    ctx.strokeStyle = '#1D1A17';
    ctx.lineWidth = 2.0 * s;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-4.2 * s, -19.2 * s);
    ctx.quadraticCurveTo(-2.1 * s, -15.4 * s, 0, -18.2 * s);
    ctx.quadraticCurveTo(2.1 * s, -15.4 * s, 4.2 * s, -19.2 * s);
    ctx.stroke();

    if (this.zoomieTimer > 0) {
      ctx.strokeStyle = '#FFB703';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(-31 * s, -42 * s); ctx.lineTo(-38 * s, -48 * s);
      ctx.moveTo(31 * s, -42 * s); ctx.lineTo(38 * s, -48 * s);
      ctx.stroke();
    }
  }

  // ---- 3. 乌球 (Round sky-blue octopus with cute little round ball feet underneath!) ----
  drawWuQiu(ctx, s) {
    // Tuck all 5 little ball feet completely away when grabbed or thrown like a ball!
    if (!this.isAirborne && !this.isDragging) {
      ctx.fillStyle = '#73BCD7';
      const ballOffsets = [
        { x: -16.5, y: -6.5, r: 5.4 },
        { x: -8.2, y: -4.2, r: 5.6 },
        { x: 0, y: -3.8, r: 5.6 },
        { x: 8.2, y: -4.2, r: 5.6 },
        { x: 16.5, y: -6.5, r: 5.4 },
      ];
      ballOffsets.forEach((b, i) => {
        const bob = Math.sin(this.time * 5.2 + i * 0.9) * 1.4 * s;
        ctx.beginPath();
        ctx.arc(b.x * s, b.y * s + bob, b.r * s, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Plump round sky-blue ball body
    ctx.fillStyle = '#7CC3DC';
    ctx.beginPath();
    ctx.arc(0, -28 * s, 25 * s, 0, Math.PI * 2);
    ctx.fill();

    // Soft highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-9 * s, -40 * s, 6.5 * s, 3.6 * s, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Directional face so WuQiu clearly faces the direction it walks (never looks like walking backwards!)
    const f = this.dir >= 0 ? -1 : 1; // f=1 faces left (sketch default), f=-1 mirrors to face right
    // Tiny deadpan dot eyes
    ctx.fillStyle = '#1D1A17';
    ctx.beginPath();
    ctx.arc(-2 * f * s, -32 * s, 2.0 * s, 0, Math.PI * 2);
    ctx.arc(8 * f * s, -33 * s, 2.0 * s, 0, Math.PI * 2);
    ctx.fill();

    // Iconic white ringed 'O' mouth facing forward
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(-10 * f * s, -20 * s, 5.5 * s, 6.4 * s, -0.1 * f, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1D1A17';
    ctx.beginPath();
    ctx.ellipse(-10 * f * s, -20 * s, 2.3 * s, 2.9 * s, -0.1 * f, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- 4. 珍石 (Faithful to sketch: tilted faceted grey diamond-rock, crisp white top-left gleam, 2 thin arms with tiny hands!) ----
  drawZhenShi(ctx, s) {
    const droop = Math.sin(this.time * 2.1) * 1.8 * s;

    // Two thin spindly grey arms hanging down from the left & right sides (with cute tiny hands at tips!)
    ctx.strokeStyle = '#8F9396';
    ctx.lineWidth = 3.2 * s;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Left arm
    ctx.beginPath();
    ctx.moveTo(-19 * s, -44 * s);
    ctx.quadraticCurveTo(-23 * s, -24 * s + droop, -21 * s, -5 * s);
    ctx.stroke();
    // Tiny 3-fingered left hand
    ctx.lineWidth = 2.0 * s;
    ctx.beginPath();
    ctx.moveTo(-21 * s, -5 * s); ctx.lineTo(-24.8 * s, -1.6 * s);
    ctx.moveTo(-21 * s, -5 * s); ctx.lineTo(-21.2 * s, -0.6 * s);
    ctx.moveTo(-21 * s, -5 * s); ctx.lineTo(-17.4 * s, -1.8 * s);
    ctx.stroke();

    // Right arm
    ctx.lineWidth = 3.2 * s;
    ctx.beginPath();
    ctx.moveTo(14 * s, -34 * s);
    ctx.quadraticCurveTo(22 * s, -18 * s - droop, 25 * s, -5 * s);
    ctx.stroke();
    // Tiny 3-fingered right hand
    ctx.lineWidth = 2.0 * s;
    ctx.beginPath();
    ctx.moveTo(25 * s, -5 * s); ctx.lineTo(21.4 * s, -1.8 * s);
    ctx.moveTo(25 * s, -5 * s); ctx.lineTo(25.2 * s, -0.6 * s);
    ctx.moveTo(25 * s, -5 * s); ctx.lineTo(28.8 * s, -1.6 * s);
    ctx.stroke();

    // Tilted asymmetrical faceted grey diamond-rock body (exact silhouette from sketch!)
    ctx.fillStyle = '#8F9396';
    ctx.beginPath();
    ctx.moveTo(-20 * s, -52 * s); // top-left corner
    ctx.lineTo(1 * s, -65 * s);   // top peak
    ctx.lineTo(25 * s, -47 * s);  // right shoulder
    ctx.lineTo(12 * s, -27 * s);  // lower-right facet
    ctx.lineTo(-6 * s, -19 * s);  // bottom diamond point
    ctx.lineTo(-18 * s, -35 * s); // lower-left facet
    ctx.closePath();
    ctx.fill();

    // Subtle soft shading on lower-right facet (no wireframe lines!)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
    ctx.beginPath();
    ctx.moveTo(25 * s, -47 * s);
    ctx.lineTo(12 * s, -27 * s);
    ctx.lineTo(-6 * s, -19 * s);
    ctx.lineTo(5 * s, -42 * s);
    ctx.closePath();
    ctx.fill();

    // Crisp white pill highlight near top-left edge (exact sketch detail!)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(-9 * s, -55 * s, 4.8 * s, 2.0 * s, -0.52, 0, Math.PI * 2);
    ctx.fill();

    // Weary deadpan slanted eyes: flat-ish left eye, downward-drooping right eye
    ctx.strokeStyle = '#1D1A17';
    ctx.lineWidth = 2.5 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8 * s, -44 * s);
    ctx.lineTo(0 * s, -45.5 * s);
    ctx.moveTo(7 * s, -43 * s);
    ctx.lineTo(14 * s, -37.5 * s);
    ctx.stroke();

    // Hollow tilted oval sighing mouth
    ctx.save();
    ctx.translate(1 * s, -34 * s);
    ctx.rotate(-0.55);
    ctx.strokeStyle = '#1D1A17';
    ctx.lineWidth = 2.4 * s;
    ctx.fillStyle = '#B8BCBF';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.4 * s, 2.6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (this.sighTimer > 0) {
      ctx.fillStyle = 'rgba(110, 118, 126, 0.6)';
      ctx.font = `600 ${Math.round(10 * s)}px -apple-system, sans-serif`;
      ctx.fillText('唉…', 20 * s, -54 * s - (2.2 - this.sighTimer) * 6 * s);
    }
  }

  // ---- 5. 小盒子 (Soft pillowy mint gift box, silky orange curved ribbon arms holding lid, shy peeking eyes with brows!) ----
  drawXiaoHeZi(ctx, s) {
    const openAmt = Math.max(0, this.lidOpen);
    const lift = openAmt * 13 * s;
    const lidTilt = Math.sin(this.lidVel * 0.4) * 0.035;
    // Whole box subtly squishes wider when lid closes and stretches taller when lid opens!
    const boxW = 1 + (0.5 - Math.min(1, openAmt)) * 0.05;
    const boxH = 1 + (Math.min(1, openAmt) - 0.5) * 0.05;

    ctx.save();
    ctx.scale(boxW, boxH);

    // Soft slightly rounded pillowy mint-green box base firmly planted on the shared ground plane!
    ctx.fillStyle = '#A0DA82';
    ctx.beginPath();
    ctx.moveTo(-23 * s, -40 * s);
    ctx.quadraticCurveTo(-25.5 * s, -19 * s, -22.5 * s, 1 * s);
    ctx.quadraticCurveTo(0, 2.5 * s, 22.5 * s, 1 * s);
    ctx.quadraticCurveTo(25.5 * s, -19 * s, 23 * s, -40 * s);
    ctx.closePath();
    ctx.fill();

    // Dark interior shadow + big shy peeking white eyes + little straight eyebrows!
    if (openAmt > 0.05) {
      ctx.fillStyle = '#3A5230';
      ctx.beginPath();
      ctx.roundRect(-22 * s, -41 * s - lift * 0.92, 44 * s, lift + 3 * s, 3 * s);
      ctx.fill();

      ctx.save();
      ctx.globalAlpha = Math.min(1, openAmt * 1.5);
      const ey = -41 * s - lift * 0.34;
      const blink = Math.sin(this.time * 1.7) > 0.97 ? 0.15 : 1;
      // Two cute peeking white eyes
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(-6.5 * s, ey, 4.8 * s, 5.2 * s * blink, 0, 0, Math.PI * 2);
      ctx.ellipse(2.5 * s, ey, 4.8 * s, 5.2 * s * blink, 0, 0, Math.PI * 2);
      ctx.fill();
      if (blink > 0.5) {
        ctx.fillStyle = '#1D1A17';
        ctx.beginPath();
        ctx.arc(-6 * s, ey + 0.5 * s, 2.0 * s, 0, Math.PI * 2);
        ctx.arc(3 * s, ey + 0.5 * s, 2.0 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      // Cute shy straight eyebrows right above eyes (matching sketch!)
      ctx.strokeStyle = '#1D1A17';
      ctx.lineWidth = 2.0 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10 * s, ey - 6.2 * s); ctx.lineTo(-3.5 * s, ey - 6.2 * s);
      ctx.moveTo(-0.5 * s, ey - 6.2 * s); ctx.lineTo(6 * s, ey - 6.2 * s);
      ctx.stroke();
      ctx.restore();
    }

    // Clean solid orange curved ribbon arms ONLY emerge when opening the lid!
    if (openAmt > 0.04) {
      const armT = Math.min(1, openAmt * 1.15);
      const bulge = (13.5 * armT) * s;
      const sway = Math.sin(this.time * 3.5) * 0.9 * armT * s;
      const drawSilkyArc = (side) => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, openAmt * 2.5);
        ctx.strokeStyle = '#F38B22';
        ctx.lineWidth = 4.4 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(side * 22.5 * s, -15 * s);
        ctx.bezierCurveTo(
          side * (23 * s + bulge), -21 * s + sway,
          side * (23 * s + bulge * 0.92), -43 * s - lift * 0.65 - sway,
          side * 23 * s, -47 * s - lift
        );
        ctx.stroke();
        ctx.restore();
      };
      drawSilkyArc(-1);
      drawSilkyArc(1);
    }

    // Soft pillowy mint-green lid (spring-overshoot bounce!)
    ctx.save();
    ctx.translate(0, -47 * s - lift);
    ctx.rotate(lidTilt);
    ctx.fillStyle = '#B0E394';
    ctx.beginPath();
    ctx.roundRect(-25.5 * s, -6 * s, 51 * s, 12.5 * s, 5 * s);
    ctx.fill();
    ctx.restore();

    // ONE SINGLE unbroken vertical orange elastic ribbon from box bottom all the way to lid top!
    ctx.fillStyle = '#F38B22';
    ctx.beginPath();
    ctx.roundRect(7 * s, -53 * s - lift, 6.2 * s, 53.6 * s + lift, 2 * s);
    ctx.fill();

    // Cute hand-drawn plump ribbon bow on top of lid!
    ctx.save();
    ctx.translate(0, -47 * s - lift);
    ctx.rotate(lidTilt);
    const bx = 10 * s;
    const by = -6.5 * s;
    ctx.fillStyle = '#F38B22';
    // Left teardrop bow loop
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.bezierCurveTo(bx - 6 * s, by - 12 * s, bx - 16 * s, by - 9 * s, bx - 12 * s, by - 1.5 * s);
    ctx.quadraticCurveTo(bx - 6 * s, by + 1 * s, bx, by);
    ctx.fill();
    // Right teardrop bow loop
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.bezierCurveTo(bx + 6 * s, by - 12 * s, bx + 16 * s, by - 9 * s, bx + 12 * s, by - 1.5 * s);
    ctx.quadraticCurveTo(bx + 6 * s, by + 1 * s, bx, by);
    ctx.fill();
    // Center knot
    ctx.fillStyle = '#FF9F3D';
    ctx.beginPath();
    ctx.arc(bx, by - 1.5 * s, 3.0 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  drawGroupOutfit(ctx, mode, hatY, eyeY, s) {
    ctx.save();
    if (mode === 'captainHat') {
      ctx.translate(0, hatY - 2 * s);
      // White sailor cap crown + navy band + gold anchor
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1D3557';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.moveTo(-16 * s, 2 * s);
      ctx.quadraticCurveTo(-20 * s, -12 * s, 0, -14 * s);
      ctx.quadraticCurveTo(20 * s, -12 * s, 16 * s, 2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1D3557';
      ctx.beginPath();
      ctx.roundRect(-16 * s, -1 * s, 32 * s, 5.5 * s, 2.5 * s);
      ctx.fill();
      ctx.fillStyle = '#FFD43B';
      ctx.beginPath();
      ctx.arc(0, -5.5 * s, 2.6 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (mode === 'sunglasses') {
      ctx.translate(0, eyeY);
      ctx.fillStyle = '#1D1A17';
      ctx.strokeStyle = '#F5C451';
      ctx.lineWidth = 1.5 * s;
      // Left & right cool shades
      ctx.beginPath();
      ctx.roundRect(-16 * s, -5 * s, 14 * s, 9.5 * s, 3.5 * s);
      ctx.roundRect(2 * s, -5 * s, 14 * s, 9.5 * s, 3.5 * s);
      ctx.fill();
      ctx.stroke();
      // Bridge
      ctx.beginPath();
      ctx.moveTo(-2 * s, -1 * s);
      ctx.lineTo(2 * s, -1 * s);
      ctx.stroke();
      // Glint
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.6 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12 * s, -2 * s);
      ctx.lineTo(-8 * s, 1.5 * s);
      ctx.moveTo(6 * s, -2 * s);
      ctx.lineTo(10 * s, 1.5 * s);
      ctx.stroke();
    } else if (mode === 'crown') {
      ctx.translate(0, hatY);
      ctx.fillStyle = '#FFD43B';
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(-13 * s, 3 * s);
      ctx.lineTo(-15 * s, -11 * s);
      ctx.lineTo(-6 * s, -4 * s);
      ctx.lineTo(0, -14 * s);
      ctx.lineTo(6 * s, -4 * s);
      ctx.lineTo(15 * s, -11 * s);
      ctx.lineTo(13 * s, 3 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E25A2B';
      ctx.beginPath();
      ctx.arc(0, -2.5 * s, 2.6 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (mode === 'headBow') {
      ctx.translate(0, hatY - 1 * s);
      ctx.fillStyle = '#FF85A1';
      ctx.strokeStyle = '#D6336C';
      ctx.lineWidth = 1.3 * s;
      // Left & right ribbon loops
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-9 * s, -12 * s, -20 * s, -5 * s, -14 * s, 4 * s);
      ctx.quadraticCurveTo(-6 * s, 5 * s, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(9 * s, -12 * s, 20 * s, -5 * s, 14 * s, 4 * s);
      ctx.quadraticCurveTo(6 * s, 5 * s, 0, 0);
      ctx.fill();
      ctx.stroke();
      // Center knot
      ctx.fillStyle = '#FFF0F3';
      ctx.beginPath();
      ctx.arc(0, 0, 3.8 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---- Shared Christmas Accessories ----
  drawSantaHat(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.12);
    ctx.fillStyle = '#D9342B';
    ctx.beginPath();
    ctx.moveTo(-16 * s, 4 * s);
    ctx.quadraticCurveTo(-4 * s, -22 * s, 17 * s, -16 * s);
    ctx.quadraticCurveTo(10 * s, -4 * s, 16 * s, 4 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-18 * s, 0, 36 * s, 7.5 * s, 4 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(18 * s, -15 * s, 4.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawReindeerAntlers(ctx, x, y, s, skipHeadband = false) {
    ctx.save();
    ctx.translate(x, y);
    if (!skipHeadband) {
      ctx.strokeStyle = '#C9382E';
      ctx.lineWidth = 3.2 * s;
      ctx.beginPath();
      ctx.arc(0, 10 * s, 17 * s, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }

    ctx.strokeStyle = '#7A4A28';
    ctx.lineWidth = 3.6 * s;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(side * 10 * s, -4 * s);
      ctx.quadraticCurveTo(side * 18 * s, -14 * s, side * 20 * s, -26 * s);
      ctx.moveTo(side * 16 * s, -14 * s);
      ctx.lineTo(side * 9 * s, -21 * s);
      ctx.moveTo(side * 18 * s, -20 * s);
      ctx.lineTo(side * 26 * s, -22 * s);
      ctx.stroke();
    });
    ctx.restore();
  }

  drawMiniBubble(ctx, x, y, text, s) {
    ctx.save();
    ctx.font = `500 ${Math.round(11.5 * Math.max(0.85, s))}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
    const padX = 10;
    const w = Math.min(190, ctx.measureText(text).width + padX * 2);
    const h = 26;
    const bx = x - w / 2;
    const by = y - h;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(29, 26, 23, 0.10)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, w, h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1D1A17';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, by + h / 2, w - 12);
    ctx.restore();
  }
}

if (typeof window !== 'undefined') {
  window.QiYuFriend = QiYuFriend;
}
