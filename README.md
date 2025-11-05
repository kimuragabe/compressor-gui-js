# Analog Compressor GUI

Professional-grade, photorealistic analog compressor interface built with HTML5 Canvas.

## Features

- 🎨 Photorealistic analog hardware aesthetic
- 🎛️ Smooth, responsive knob interactions
- 📊 VU meters with realistic needle ballistics
- 💡 LED gain reduction meter
- ⚡ Optimized Canvas2D rendering
- 🔌 Easy Cmajor integration

## Quick Start

```bash
npm start
# or
python3 -m http.server 8080
```

Open `http://localhost:8080/demo.html` in your browser.

## Usage

```javascript
const compressor = new AnalogCompressor({
  container: document.getElementById('compressor-container'),
  width: 800,
  height: 600,
  onParameterChange: (param, value) => {
    console.log(`${param}: ${value}`);
    // Send to your Cmajor backend
  }
});

// Update meters from audio processing
compressor.updateMeters({
  inputLevel: -12,    // dB
  outputLevel: -12,   // dB
  gainReduction: 6    // dB
});
```

## Parameters

- **Input Gain**: -20 to +20 dB
- **Threshold**: -60 to 0 dB
- **Ratio**: 1:1 to 20:1
- **Attack**: 0.1 to 100 ms
- **Release**: 10 to 1000 ms
- **Output Gain**: -20 to +20 dB
- **Mix**: 0 to 100% (parallel compression)

## License

MIT
