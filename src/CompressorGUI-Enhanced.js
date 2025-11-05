/**
 * Enhanced Professional Analog Compressor GUI
 * Premium version with additional visual details and effects
 * Includes: screws, enhanced textures, logo, reflection effects
 */

class AnalogCompressorEnhanced extends AnalogCompressor {
  constructor(options = {}) {
    super(options);

    // Additional visual elements
    this.screws = [
      { x: 40, y: 50 },
      { x: this.width - 40, y: 50 },
      { x: 40, y: this.height - 50 },
      { x: this.width - 40, y: this.height - 50 }
    ];

    // Enable premium rendering
    this.premiumMode = true;
  }

  drawBackground() {
    const ctx = this.ctx;

    // Outer frame with woodgrain effect
    const woodGradient = ctx.createLinearGradient(0, 0, 0, this.height);
    woodGradient.addColorStop(0, '#3d2817');
    woodGradient.addColorStop(0.5, '#4a3422');
    woodGradient.addColorStop(1, '#3d2817');
    ctx.fillStyle = woodGradient;
    ctx.fillRect(0, 0, this.width, this.height);

    // Wood texture
    ctx.globalAlpha = 0.15;
    for (let i = 0; i < this.height; i += 3) {
      if (Math.random() > 0.7) {
        ctx.strokeStyle = Math.random() > 0.5 ? '#5a4433' : '#2a1a0a';
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(this.width, i + Math.random() * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // Main aluminum panel with shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 15;

    const panelGradient = ctx.createLinearGradient(0, 40, 0, this.height - 40);
    panelGradient.addColorStop(0, '#4a4a4a');
    panelGradient.addColorStop(0.03, '#5a5a5a');
    panelGradient.addColorStop(0.5, '#4a4a4a');
    panelGradient.addColorStop(0.97, '#3a3a3a');
    panelGradient.addColorStop(1, '#2a2a2a');

    ctx.fillStyle = panelGradient;
    ctx.fillRect(20, 40, this.width - 40, this.height - 60);

    ctx.shadowColor = 'transparent';

    // Brushed aluminum texture
    ctx.globalAlpha = 0.08;
    for (let i = 40; i < this.height - 20; i += 1) {
      ctx.strokeStyle = i % 2 === 0 ? '#ffffff' : '#000000';
      ctx.beginPath();
      ctx.moveTo(20, i);
      ctx.lineTo(this.width - 20, i);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Panel border highlight
    ctx.strokeStyle = '#6a6a6a';
    ctx.lineWidth = 1;
    ctx.strokeRect(21, 41, this.width - 42, this.height - 62);

    // Inner shadow
    ctx.strokeStyle = '#1a1a1a';
    ctx.strokeRect(22, 42, this.width - 44, this.height - 64);

    // Draw screws
    this.drawScrews();

    // Inset panel for meters
    this.drawInsetPanel(100, 150, this.width - 200, 150);
    this.drawInsetPanel(50, 340, this.width - 100, 200);
  }

  drawInsetPanel(x, y, w, h) {
    const ctx = this.ctx;

    // Dark inset
    const insetGradient = ctx.createLinearGradient(x, y, x, y + h);
    insetGradient.addColorStop(0, '#1a1a1a');
    insetGradient.addColorStop(0.5, '#252525');
    insetGradient.addColorStop(1, '#1a1a1a');

    ctx.fillStyle = insetGradient;
    ctx.fillRect(x, y, w, h);

    // Inset shadow (top and left)
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();

    // Inset highlight (bottom and right)
    ctx.strokeStyle = '#3a3a3a';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }

  drawScrews() {
    const ctx = this.ctx;

    for (const screw of this.screws) {
      // Screw shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 2;

      // Screw head
      const screwGradient = ctx.createRadialGradient(
        screw.x - 2,
        screw.y - 2,
        0,
        screw.x,
        screw.y,
        6
      );
      screwGradient.addColorStop(0, '#5a5a5a');
      screwGradient.addColorStop(0.7, '#2a2a2a');
      screwGradient.addColorStop(1, '#1a1a1a');

      ctx.fillStyle = screwGradient;
      ctx.beginPath();
      ctx.arc(screw.x, screw.y, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowColor = 'transparent';

      // Screw slot
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(screw.x - 4, screw.y);
      ctx.lineTo(screw.x + 4, screw.y);
      ctx.stroke();

      // Slot highlight
      ctx.strokeStyle = '#3a3a3a';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(screw.x - 4, screw.y + 0.5);
      ctx.lineTo(screw.x + 4, screw.y + 0.5);
      ctx.stroke();
    }
  }

  drawTitle() {
    const ctx = this.ctx;

    // Brand logo area
    const logoX = this.width / 2;
    const logoY = 65;

    // Logo background plate
    ctx.fillStyle = '#2a2a2a';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;
    ctx.beginPath();
    ctx.roundRect(logoX - 180, logoY - 25, 360, 50, 3);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Plate highlight
    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Main title with metallic effect
    ctx.font = 'bold 32px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Title shadow
    ctx.fillStyle = '#000000';
    ctx.fillText('ANALOG COMPRESSOR', logoX + 1, logoY + 1);

    // Title with gradient
    const titleGradient = ctx.createLinearGradient(0, logoY - 15, 0, logoY + 15);
    titleGradient.addColorStop(0, '#e0e0e0');
    titleGradient.addColorStop(0.5, '#ffffff');
    titleGradient.addColorStop(1, '#c0c0c0');
    ctx.fillStyle = titleGradient;
    ctx.fillText('ANALOG COMPRESSOR', logoX, logoY);

    // Shine effect
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('ANALOG COMPRESSOR', logoX, logoY - 1);
    ctx.globalAlpha = 1;

    // Subtitle
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.fillStyle = '#888';
    ctx.fillText('PROFESSIONAL DYNAMICS PROCESSOR', logoX, logoY + 20);

    // Model number
    ctx.font = '9px monospace';
    ctx.fillStyle = '#666';
    ctx.fillText('MODEL AC-1176', logoX, logoY + 30);

    ctx.textBaseline = 'alphabetic';
  }

  drawKnob(knob) {
    const ctx = this.ctx;
    const param = this.parameters[knob.name];

    // Enhanced shadow with depth
    ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10;

    // Outer ring (chrome bezel)
    const bezelGradient = ctx.createRadialGradient(
      knob.x,
      knob.y - 5,
      knob.radius * 0.8,
      knob.x,
      knob.y,
      knob.radius + 4
    );
    bezelGradient.addColorStop(0, '#8a8a8a');
    bezelGradient.addColorStop(0.5, '#d0d0d0');
    bezelGradient.addColorStop(0.7, '#5a5a5a');
    bezelGradient.addColorStop(1, '#3a3a3a');

    ctx.fillStyle = bezelGradient;
    ctx.beginPath();
    ctx.arc(knob.x, knob.y, knob.radius + 4, 0, Math.PI * 2);
    ctx.fill();

    // Knob body with enhanced gradient
    const knobGradient = ctx.createRadialGradient(
      knob.x - knob.radius * 0.4,
      knob.y - knob.radius * 0.4,
      0,
      knob.x,
      knob.y,
      knob.radius
    );
    knobGradient.addColorStop(0, '#7a7a7a');
    knobGradient.addColorStop(0.3, '#4a4a4a');
    knobGradient.addColorStop(0.7, '#2a2a2a');
    knobGradient.addColorStop(1, '#1a1a1a');

    ctx.fillStyle = knobGradient;
    ctx.beginPath();
    ctx.arc(knob.x, knob.y, knob.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'transparent';

    // Knob grooves for grip
    ctx.save();
    ctx.translate(knob.x, knob.y);
    ctx.rotate((knob.angle + 90) * Math.PI / 180);

    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      const x1 = Math.cos(angle) * (knob.radius - 8);
      const y1 = Math.sin(angle) * (knob.radius - 8);
      const x2 = Math.cos(angle) * (knob.radius - 2);
      const y2 = Math.sin(angle) * (knob.radius - 2);

      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.strokeStyle = '#3a3a3a';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(x1 + 0.5, y1 + 0.5);
      ctx.lineTo(x2 + 0.5, y2 + 0.5);
      ctx.stroke();
    }

    ctx.restore();

    // Indicator line with glow
    const angle = knob.angle * Math.PI / 180;
    const indicatorLength = knob.radius - 6;
    const indicatorX = knob.x + Math.cos(angle) * indicatorLength;
    const indicatorY = knob.y + Math.sin(angle) * indicatorLength;

    // Indicator glow
    ctx.shadowColor = '#00ff88';
    ctx.shadowBlur = 10;

    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(knob.x, knob.y);
    ctx.lineTo(indicatorX, indicatorY);
    ctx.stroke();

    // Indicator dot
    ctx.fillStyle = '#00ff88';
    ctx.beginPath();
    ctx.arc(indicatorX, indicatorY, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Label background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    ctx.roundRect(knob.x - 40, knob.y + knob.radius + 10, 80, 42, 3);
    ctx.fill();

    // Label
    ctx.font = 'bold 11px Arial';
    ctx.fillStyle = '#999';
    ctx.textAlign = 'center';
    ctx.fillText(param.label, knob.x, knob.y + knob.radius + 24);

    // Value display
    ctx.font = 'bold 13px monospace';
    ctx.fillStyle = '#00ff88';
    let displayValue;
    if (param.unit === ':1') {
      displayValue = `${param.value.toFixed(1)}:1`;
    } else if (param.curve === 'log') {
      displayValue = `${param.value.toFixed(1)}${param.unit}`;
    } else {
      displayValue = `${param.value >= 0 ? '+' : ''}${param.value.toFixed(1)}${param.unit}`;
    }
    ctx.fillText(displayValue, knob.x, knob.y + knob.radius + 40);
  }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AnalogCompressorEnhanced;
}
