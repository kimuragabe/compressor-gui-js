/**
 * Professional Analog Compressor GUI
 * High-quality canvas-based interface with realistic analog aesthetics
 */

class AnalogCompressor {
  constructor(options = {}) {
    this.container = options.container || document.body;
    this.width = options.width || 900;
    this.height = options.height || 650;
    this.onParameterChange = options.onParameterChange || (() => {});

    // Create canvas
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.canvas.style.cursor = 'default';
    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    // Enable anti-aliasing
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';

    // Parameters
    this.parameters = {
      inputGain: { value: 0, min: -20, max: 20, default: 0, unit: 'dB', label: 'INPUT' },
      threshold: { value: -10, min: -60, max: 0, default: -10, unit: 'dB', label: 'THRESHOLD' },
      ratio: { value: 4, min: 1, max: 20, default: 4, unit: ':1', label: 'RATIO' },
      attack: { value: 10, min: 0.1, max: 100, default: 10, unit: 'ms', label: 'ATTACK', curve: 'log' },
      release: { value: 100, min: 10, max: 1000, default: 100, unit: 'ms', label: 'RELEASE', curve: 'log' },
      outputGain: { value: 0, min: -20, max: 20, default: 0, unit: 'dB', label: 'OUTPUT' },
      mix: { value: 100, min: 0, max: 100, default: 100, unit: '%', label: 'MIX' }
    };

    // Meters
    this.meters = {
      inputLevel: -60,
      outputLevel: -60,
      gainReduction: 0
    };

    // Meter smoothing for realistic ballistics
    this.meterSmoothing = {
      inputLevel: -60,
      outputLevel: -60,
      inputPeak: -60,
      outputPeak: -60,
      grSmooth: 0
    };

    // UI state
    this.bypass = false;
    this.activeKnob = null;
    this.dragStart = { x: 0, y: 0, value: 0 };

    // Knob positions (will be calculated in layout)
    this.knobs = [];
    this.buttons = [];

    // Animation
    this.animationFrame = null;
    this.lastTime = performance.now();

    // Setup
    this.setupLayout();
    this.setupEventListeners();
    this.startAnimation();
  }

  setupLayout() {
    const knobY = 380;
    const knobSpacing = 120;
    const startX = 80;

    // Create knobs for each parameter
    const paramNames = ['inputGain', 'threshold', 'ratio', 'attack', 'release', 'outputGain', 'mix'];
    this.knobs = paramNames.map((name, i) => ({
      name: name,
      x: startX + i * knobSpacing,
      y: knobY,
      radius: 40,
      angle: this.valueToAngle(this.parameters[name].value, this.parameters[name])
    }));

    // Bypass button
    this.buttons.push({
      name: 'bypass',
      x: this.width - 100,
      y: 100,
      width: 60,
      height: 40,
      active: false
    });
  }

  setupEventListeners() {
    this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
    this.canvas.addEventListener('mouseup', this.onMouseUp.bind(this));
    this.canvas.addEventListener('wheel', this.onWheel.bind(this), { passive: false });
    this.canvas.addEventListener('dblclick', this.onDoubleClick.bind(this));

    // Touch support
    this.canvas.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: false });
    this.canvas.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: false });
    this.canvas.addEventListener('touchend', this.onTouchEnd.bind(this));
  }

  onMouseDown(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check knobs
    for (const knob of this.knobs) {
      const dx = x - knob.x;
      const dy = y - knob.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < knob.radius + 10) {
        this.activeKnob = knob;
        this.dragStart = {
          x: x,
          y: y,
          value: this.parameters[knob.name].value
        };
        this.canvas.style.cursor = 'grabbing';
        return;
      }
    }

    // Check buttons
    for (const button of this.buttons) {
      if (x >= button.x - button.width/2 && x <= button.x + button.width/2 &&
          y >= button.y - button.height/2 && y <= button.y + button.height/2) {
        if (button.name === 'bypass') {
          this.bypass = !this.bypass;
          button.active = this.bypass;
          this.onParameterChange('bypass', this.bypass);
        }
        return;
      }
    }
  }

  onMouseMove(e) {
    if (!this.activeKnob) {
      // Update cursor on hover
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      let overControl = false;
      for (const knob of this.knobs) {
        const dx = x - knob.x;
        const dy = y - knob.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < knob.radius + 10) {
          overControl = true;
          break;
        }
      }

      this.canvas.style.cursor = overControl ? 'grab' : 'default';
      return;
    }

    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Vertical drag for knob control
    const dragAmount = (this.dragStart.y - y) * 0.01;
    const param = this.parameters[this.activeKnob.name];
    const range = param.max - param.min;

    let newValue;
    if (param.curve === 'log') {
      // Logarithmic scaling for time-based parameters
      const normalized = (this.dragStart.value - param.min) / range;
      const logNorm = Math.log10(normalized * 9 + 1);
      const newLogNorm = Math.max(0, Math.min(1, logNorm + dragAmount));
      const newNormalized = (Math.pow(10, newLogNorm) - 1) / 9;
      newValue = param.min + newNormalized * range;
    } else {
      newValue = this.dragStart.value + dragAmount * range;
    }

    newValue = Math.max(param.min, Math.min(param.max, newValue));
    param.value = newValue;
    this.activeKnob.angle = this.valueToAngle(newValue, param);

    this.onParameterChange(this.activeKnob.name, newValue);
  }

  onMouseUp(e) {
    this.activeKnob = null;
    this.canvas.style.cursor = 'default';
  }

  onWheel(e) {
    e.preventDefault();
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (const knob of this.knobs) {
      const dx = x - knob.x;
      const dy = y - knob.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < knob.radius + 10) {
        const param = this.parameters[knob.name];
        const delta = -e.deltaY * 0.001;
        const range = param.max - param.min;

        let newValue = param.value + delta * range;
        newValue = Math.max(param.min, Math.min(param.max, newValue));
        param.value = newValue;
        knob.angle = this.valueToAngle(newValue, param);

        this.onParameterChange(knob.name, newValue);
        break;
      }
    }
  }

  onDoubleClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (const knob of this.knobs) {
      const dx = x - knob.x;
      const dy = y - knob.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < knob.radius + 10) {
        const param = this.parameters[knob.name];
        param.value = param.default;
        knob.angle = this.valueToAngle(param.default, param);
        this.onParameterChange(knob.name, param.default);
        break;
      }
    }
  }

  onTouchStart(e) {
    e.preventDefault();
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      this.onMouseDown({ clientX: touch.clientX, clientY: touch.clientY });
    }
  }

  onTouchMove(e) {
    e.preventDefault();
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      this.onMouseMove({ clientX: touch.clientX, clientY: touch.clientY });
    }
  }

  onTouchEnd(e) {
    e.preventDefault();
    this.onMouseUp(e);
  }

  valueToAngle(value, param) {
    const normalized = (value - param.min) / (param.max - param.min);
    // Map to 270 degree range (from -135° to +135°)
    return -135 + normalized * 270;
  }

  angleToValue(angle, param) {
    const normalized = (angle + 135) / 270;
    return param.min + normalized * (param.max - param.min);
  }

  updateMeters(levels) {
    if (levels.inputLevel !== undefined) this.meters.inputLevel = levels.inputLevel;
    if (levels.outputLevel !== undefined) this.meters.outputLevel = levels.outputLevel;
    if (levels.gainReduction !== undefined) this.meters.gainReduction = levels.gainReduction;
  }

  startAnimation() {
    const animate = (time) => {
      const dt = Math.min(time - this.lastTime, 50) / 1000; // Cap at 50ms
      this.lastTime = time;

      this.updateMeterPhysics(dt);
      this.render();

      this.animationFrame = requestAnimationFrame(animate);
    };

    this.animationFrame = requestAnimationFrame(animate);
  }

  updateMeterPhysics(dt) {
    // Realistic VU meter ballistics
    const attackTime = 0.05; // Fast attack
    const releaseTime = 0.3; // Slower release

    // Input meter
    const inputAttack = dt / attackTime;
    const inputRelease = dt / releaseTime;
    if (this.meters.inputLevel > this.meterSmoothing.inputLevel) {
      this.meterSmoothing.inputLevel += (this.meters.inputLevel - this.meterSmoothing.inputLevel) * inputAttack;
    } else {
      this.meterSmoothing.inputLevel += (this.meters.inputLevel - this.meterSmoothing.inputLevel) * inputRelease;
    }

    // Output meter
    if (this.meters.outputLevel > this.meterSmoothing.outputLevel) {
      this.meterSmoothing.outputLevel += (this.meters.outputLevel - this.meterSmoothing.outputLevel) * inputAttack;
    } else {
      this.meterSmoothing.outputLevel += (this.meters.outputLevel - this.meterSmoothing.outputLevel) * inputRelease;
    }

    // Peak hold
    if (this.meterSmoothing.inputLevel > this.meterSmoothing.inputPeak - 0.5) {
      this.meterSmoothing.inputPeak = this.meterSmoothing.inputLevel;
    } else {
      this.meterSmoothing.inputPeak -= dt * 10; // Peak decay
    }

    if (this.meterSmoothing.outputLevel > this.meterSmoothing.outputPeak - 0.5) {
      this.meterSmoothing.outputPeak = this.meterSmoothing.outputLevel;
    } else {
      this.meterSmoothing.outputPeak -= dt * 10;
    }

    // GR meter - faster response
    const grSpeed = dt / 0.1;
    this.meterSmoothing.grSmooth += (this.meters.gainReduction - this.meterSmoothing.grSmooth) * grSpeed;
  }

  render() {
    const ctx = this.ctx;

    // Clear
    ctx.clearRect(0, 0, this.width, this.height);

    // Draw components
    this.drawBackground();
    this.drawTitle();
    this.drawVUMeters();
    this.drawGRMeter();
    this.drawKnobs();
    this.drawButtons();
  }

  drawBackground() {
    const ctx = this.ctx;

    // Brushed aluminum panel
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, '#4a4a4a');
    gradient.addColorStop(0.5, '#5a5a5a');
    gradient.addColorStop(1, '#3a3a3a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);

    // Brushed texture effect
    ctx.globalAlpha = 0.1;
    for (let i = 0; i < this.height; i += 2) {
      ctx.strokeStyle = i % 4 === 0 ? '#ffffff' : '#000000';
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(this.width, i);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Frame shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10;

    // Inner panel
    const panelGradient = ctx.createLinearGradient(0, 40, 0, this.height - 40);
    panelGradient.addColorStop(0, '#2a2a2a');
    panelGradient.addColorStop(0.5, '#353535');
    panelGradient.addColorStop(1, '#2a2a2a');
    ctx.fillStyle = panelGradient;
    ctx.fillRect(20, 40, this.width - 40, this.height - 60);

    ctx.shadowColor = 'transparent';
  }

  drawTitle() {
    const ctx = this.ctx;

    // Title
    ctx.font = 'bold 36px Arial, sans-serif';
    ctx.fillStyle = '#c9c9c9';
    ctx.textAlign = 'center';
    ctx.fillText('ANALOG COMPRESSOR', this.width / 2, 90);

    // Subtitle
    ctx.font = '14px Arial, sans-serif';
    ctx.fillStyle = '#888';
    ctx.fillText('PROFESSIONAL DYNAMICS PROCESSOR', this.width / 2, 115);
  }

  drawVUMeters() {
    const ctx = this.ctx;
    const meterWidth = 280;
    const meterHeight = 120;
    const meterY = 160;
    const inputMeterX = 120;
    const outputMeterX = this.width - inputMeterX - meterWidth;

    this.drawVUMeter(ctx, inputMeterX, meterY, meterWidth, meterHeight,
                     this.meterSmoothing.inputLevel, this.meterSmoothing.inputPeak, 'INPUT');
    this.drawVUMeter(ctx, outputMeterX, meterY, meterWidth, meterHeight,
                     this.meterSmoothing.outputLevel, this.meterSmoothing.outputPeak, 'OUTPUT');
  }

  drawVUMeter(ctx, x, y, w, h, level, peak, label) {
    // Meter background
    const bgGradient = ctx.createLinearGradient(x, y, x, y + h);
    bgGradient.addColorStop(0, '#1a1a1a');
    bgGradient.addColorStop(1, '#0a0a0a');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(x, y, w, h);

    // Border
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    // Scale markings
    ctx.font = '10px monospace';
    ctx.fillStyle = '#888';
    ctx.textAlign = 'center';

    const dbValues = [-60, -40, -20, -10, -7, -5, -3, -2, -1, 0, +1, +2, +3];
    const scaleY = y + h - 30;

    for (const db of dbValues) {
      const normalized = (db + 60) / 63; // -60 to +3 range
      const scaleX = x + 20 + normalized * (w - 40);

      ctx.beginPath();
      ctx.moveTo(scaleX, scaleY);
      ctx.lineTo(scaleX, scaleY - 8);
      ctx.strokeStyle = db > 0 ? '#ff0000' : (db >= -3 ? '#ffaa00' : '#00ff00');
      ctx.lineWidth = 1;
      ctx.stroke();

      if ([- 60, -20, -10, -5, 0, 3].includes(db)) {
        ctx.fillText(db > 0 ? `+${db}` : db, scaleX, scaleY - 12);
      }
    }

    // LED segments
    const segmentY = y + 35;
    const segmentHeight = 25;
    const segmentStart = x + 20;
    const segmentWidth = w - 40;

    const normalizedLevel = Math.max(0, Math.min(1, (level + 60) / 63));
    const levelX = segmentStart + normalizedLevel * segmentWidth;

    // Draw gradient bar
    const numSegments = 50;
    for (let i = 0; i < numSegments; i++) {
      const segX = segmentStart + (i / numSegments) * segmentWidth;
      const segW = segmentWidth / numSegments - 1;
      const segNorm = i / numSegments;

      let color;
      if (segNorm < 0.7) {
        color = '#00ff00'; // Green
      } else if (segNorm < 0.85) {
        color = '#ffaa00'; // Yellow
      } else {
        color = '#ff0000'; // Red
      }

      const isLit = segX < levelX;
      ctx.fillStyle = isLit ? color : '#1a1a1a';
      ctx.fillRect(segX, segmentY, segW, segmentHeight);

      if (isLit) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(segX, segmentY, segW, segmentHeight / 2);
      }
    }

    // Peak indicator
    const normalizedPeak = Math.max(0, Math.min(1, (peak + 60) / 63));
    const peakX = segmentStart + normalizedPeak * segmentWidth;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(peakX - 1, segmentY, 2, segmentHeight);

    // Label
    ctx.font = 'bold 16px Arial';
    ctx.fillStyle = '#c9c9c9';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w/2, y + h - 5);
  }

  drawGRMeter() {
    const ctx = this.ctx;
    const meterX = this.width / 2 - 100;
    const meterY = 170;
    const meterWidth = 200;
    const meterHeight = 100;

    // Background
    const bgGradient = ctx.createLinearGradient(meterX, meterY, meterX, meterY + meterHeight);
    bgGradient.addColorStop(0, '#1a1a1a');
    bgGradient.addColorStop(1, '#0a0a0a');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(meterX, meterY, meterWidth, meterHeight);

    ctx.strokeStyle = '#555';
    ctx.lineWidth = 2;
    ctx.strokeRect(meterX, meterY, meterWidth, meterHeight);

    // Label
    ctx.font = 'bold 14px Arial';
    ctx.fillStyle = '#c9c9c9';
    ctx.textAlign = 'center';
    ctx.fillText('GAIN REDUCTION', meterX + meterWidth/2, meterY + 20);

    // LED ladder
    const numLEDs = 20;
    const ledSize = 6;
    const ledSpacing = 8;
    const grNormalized = Math.min(1, this.meterSmoothing.grSmooth / 20); // 0-20dB range
    const activeLEDs = Math.floor(grNormalized * numLEDs);

    for (let i = 0; i < numLEDs; i++) {
      const ledX = meterX + 20 + i * ledSpacing;
      const ledY = meterY + 50;

      const isActive = i < activeLEDs;
      let color;
      if (i < numLEDs * 0.3) {
        color = isActive ? '#00ff00' : '#003300';
      } else if (i < numLEDs * 0.7) {
        color = isActive ? '#ffff00' : '#333300';
      } else {
        color = isActive ? '#ff0000' : '#330000';
      }

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(ledX, ledY, ledSize/2, 0, Math.PI * 2);
      ctx.fill();

      if (isActive) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
      }
    }

    // Value display
    ctx.font = 'bold 24px monospace';
    ctx.fillStyle = '#00ff88';
    ctx.textAlign = 'center';
    const grValue = this.meterSmoothing.grSmooth.toFixed(1);
    ctx.fillText(`${grValue} dB`, meterX + meterWidth/2, meterY + 85);
  }

  drawKnobs() {
    for (const knob of this.knobs) {
      this.drawKnob(knob);
    }
  }

  drawKnob(knob) {
    const ctx = this.ctx;
    const param = this.parameters[knob.name];

    // Shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 8;

    // Knob body gradient
    const gradient = ctx.createRadialGradient(
      knob.x - knob.radius * 0.3,
      knob.y - knob.radius * 0.3,
      0,
      knob.x,
      knob.y,
      knob.radius
    );
    gradient.addColorStop(0, '#6a6a6a');
    gradient.addColorStop(0.7, '#2a2a2a');
    gradient.addColorStop(1, '#1a1a1a');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(knob.x, knob.y, knob.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'transparent';

    // Knob ring
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(knob.x, knob.y, knob.radius - 2, 0, Math.PI * 2);
    ctx.stroke();

    // Indicator line
    const angle = knob.angle * Math.PI / 180;
    const indicatorLength = knob.radius - 8;
    const indicatorX = knob.x + Math.cos(angle) * indicatorLength;
    const indicatorY = knob.y + Math.sin(angle) * indicatorLength;

    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(knob.x, knob.y);
    ctx.lineTo(indicatorX, indicatorY);
    ctx.stroke();

    // Indicator dot
    ctx.fillStyle = '#00ff88';
    ctx.shadowColor = '#00ff88';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(indicatorX, indicatorY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Label
    ctx.font = 'bold 12px Arial';
    ctx.fillStyle = '#888';
    ctx.textAlign = 'center';
    ctx.fillText(param.label, knob.x, knob.y + knob.radius + 20);

    // Value display
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#00ff88';
    let displayValue;
    if (param.unit === ':1') {
      displayValue = `${param.value.toFixed(1)}:1`;
    } else if (param.curve === 'log') {
      displayValue = `${param.value.toFixed(1)}${param.unit}`;
    } else {
      displayValue = `${param.value >= 0 ? '+' : ''}${param.value.toFixed(1)}${param.unit}`;
    }
    ctx.fillText(displayValue, knob.x, knob.y + knob.radius + 38);
  }

  drawButtons() {
    const ctx = this.ctx;

    for (const button of this.buttons) {
      // Button background
      const bgColor = button.active ? '#ff4444' : '#2a2a2a';
      const gradient = ctx.createLinearGradient(
        button.x,
        button.y - button.height/2,
        button.x,
        button.y + button.height/2
      );

      if (button.active) {
        gradient.addColorStop(0, '#ff6666');
        gradient.addColorStop(1, '#cc0000');
      } else {
        gradient.addColorStop(0, '#3a3a3a');
        gradient.addColorStop(1, '#1a1a1a');
      }

      ctx.fillStyle = gradient;
      ctx.shadowColor = button.active ? 'rgba(255, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = button.active ? 15 : 10;
      ctx.shadowOffsetY = button.active ? 2 : 5;

      ctx.beginPath();
      ctx.roundRect(
        button.x - button.width/2,
        button.y - button.height/2,
        button.width,
        button.height,
        5
      );
      ctx.fill();

      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;

      // Button border
      ctx.strokeStyle = button.active ? '#ff8888' : '#555';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Button label
      ctx.font = 'bold 11px Arial';
      ctx.fillStyle = button.active ? '#ffffff' : '#888';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(button.name.toUpperCase(), button.x, button.y);
    }

    ctx.textBaseline = 'alphabetic';
  }

  setParameter(name, value) {
    if (this.parameters[name]) {
      const param = this.parameters[name];
      param.value = Math.max(param.min, Math.min(param.max, value));

      // Update knob angle
      const knob = this.knobs.find(k => k.name === name);
      if (knob) {
        knob.angle = this.valueToAngle(param.value, param);
      }
    }
  }

  getParameter(name) {
    return this.parameters[name]?.value;
  }

  destroy() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    if (this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}

// Export for use in modules or direct inclusion
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AnalogCompressor;
}
