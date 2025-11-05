# Cmajor Integration Guide

This guide shows you how to integrate the Analog Compressor GUI with your Cmajor audio plugins.

## Quick Start

### 1. Include the GUI in your HTML

```html
<!DOCTYPE html>
<html>
<head>
  <title>My Compressor Plugin</title>
</head>
<body>
  <div id="compressor-container"></div>

  <!-- Include the GUI library -->
  <script src="src/CompressorGUI.js"></script>

  <!-- Include the Cmajor integration helper -->
  <script src="cmajor-integration.js"></script>

  <!-- Your initialization code -->
  <script>
    // Initialize when Cmajor patch is loaded
    async function init() {
      const patch = await window.cmajorPatch;
      const gui = new CmajorCompressorGUI(patch);
    }

    if (window.cmajorPatch) {
      init();
    }
  </script>
</body>
</html>
```

### 2. Set up your Cmajor patch

Your Cmajor compressor should expose these parameter endpoints:

```cmajor
// Input parameters
input event float inputGain    [[ min: -20, max: 20,   init: 0 ]];
input event float threshold    [[ min: -60, max: 0,    init: -10 ]];
input event float ratio        [[ min: 1,   max: 20,   init: 4 ]];
input event float attack       [[ min: 0.1, max: 100,  init: 10 ]];
input event float release      [[ min: 10,  max: 1000, init: 100 ]];
input event float outputGain   [[ min: -20, max: 20,   init: 0 ]];
input event float mix          [[ min: 0,   max: 100,  init: 100 ]];
input event bool bypass        [[ init: false ]];

// Output meters (for visual feedback)
output event float inputLevel;      // in dB
output event float outputLevel;     // in dB
output event float gainReduction;   // in dB
```

See `example-compressor.cmajor` for a complete reference implementation.

### 3. Create a manifest file

Create a `.cmajorpatch` manifest for your plugin:

```json
{
  "CmajorVersion": 1,
  "ID": "com.yourcompany.compressor",
  "version": "1.0.0",
  "name": "Analog Compressor",
  "description": "Professional dynamics processor",
  "category": "effect",
  "manufacturer": "Your Company",
  "isInstrument": false,

  "source": "example-compressor.cmajor",

  "view": {
    "src": "demo.html",
    "width": 920,
    "height": 670,
    "resizable": false
  }
}
```

## Advanced Integration

### Custom Parameter Mapping

If your Cmajor parameter names differ from the defaults, you can customize the mapping:

```javascript
class MyCustomCompressorGUI extends CmajorCompressorGUI {
  constructor(patchConnection) {
    super(patchConnection);

    // Override parameter mapping
    this.parameterMapping = {
      inputGain: 'myInputGainParam',
      threshold: 'myThresholdParam',
      // ... etc
    };
  }
}
```

### Standalone Usage (without Cmajor)

You can also use the GUI standalone for testing or other purposes:

```javascript
const compressor = new AnalogCompressor({
  container: document.getElementById('compressor-container'),
  width: 900,
  height: 650,
  onParameterChange: (param, value) => {
    // Send parameter to your audio engine
    console.log(`${param} changed to ${value}`);
    myAudioEngine.setParameter(param, value);
  }
});

// Update meters from your audio processing
function onAudioProcess(inputLevel, outputLevel, gainReduction) {
  compressor.updateMeters({
    inputLevel: inputLevel,      // in dB
    outputLevel: outputLevel,    // in dB
    gainReduction: gainReduction // in dB
  });
}
```

### Presets

To implement presets, simply set multiple parameters at once:

```javascript
function loadPreset(presetName) {
  const presets = {
    vocal: {
      threshold: -15,
      ratio: 3,
      attack: 5,
      release: 100,
      outputGain: 2
    },
    drums: {
      threshold: -20,
      ratio: 6,
      attack: 1,
      release: 50,
      outputGain: 4
    }
  };

  const preset = presets[presetName];
  if (preset) {
    for (const [param, value] of Object.entries(preset)) {
      compressor.setParameter(param, value);
    }
  }
}
```

### Getting Parameter Values

```javascript
// Get a single parameter
const threshold = compressor.getParameter('threshold');

// Get all parameters
const allParams = {};
for (const paramName in compressor.parameters) {
  allParams[paramName] = compressor.getParameter(paramName);
}
```

### Customizing Appearance

You can modify the GUI's appearance by editing `src/CompressorGUI.js`:

- **Colors**: Search for color values (e.g., `#00ff88`) and replace them
- **Dimensions**: Adjust `width` and `height` in the constructor
- **Knob positions**: Modify the `setupLayout()` method
- **Meter ranges**: Change the dB ranges in `drawVUMeter()` and `drawGRMeter()`

## API Reference

### AnalogCompressor Constructor

```javascript
new AnalogCompressor(options)
```

**Options:**
- `container` (HTMLElement): Parent element for the canvas
- `width` (number): Canvas width in pixels (default: 900)
- `height` (number): Canvas height in pixels (default: 650)
- `onParameterChange` (function): Callback for parameter changes `(paramName, value) => {}`

### Methods

#### `setParameter(name, value)`
Set a parameter value programmatically.

```javascript
compressor.setParameter('threshold', -15);
```

#### `getParameter(name)`
Get the current value of a parameter.

```javascript
const ratio = compressor.getParameter('ratio');
```

#### `updateMeters(levels)`
Update the visual meters.

```javascript
compressor.updateMeters({
  inputLevel: -12,      // dB
  outputLevel: -12,     // dB
  gainReduction: 6      // dB
});
```

#### `destroy()`
Clean up and remove the GUI.

```javascript
compressor.destroy();
```

## Parameters

| Parameter | Range | Default | Unit | Description |
|-----------|-------|---------|------|-------------|
| inputGain | -20 to +20 | 0 | dB | Input gain stage |
| threshold | -60 to 0 | -10 | dB | Compression threshold |
| ratio | 1 to 20 | 4 | :1 | Compression ratio |
| attack | 0.1 to 100 | 10 | ms | Attack time |
| release | 10 to 1000 | 100 | ms | Release time |
| outputGain | -20 to +20 | 0 | dB | Makeup gain |
| mix | 0 to 100 | 100 | % | Dry/wet mix |

## Troubleshooting

### Meters not updating
- Ensure you're calling `updateMeters()` regularly (at least 20Hz)
- Check that meter values are in dB, not linear

### Parameters not responding
- Verify the parameter names match between GUI and Cmajor
- Check browser console for errors
- Ensure `onParameterChange` callback is properly connected

### Performance issues
- Reduce meter update rate if needed
- Ensure only one animation loop is running
- Check browser hardware acceleration is enabled

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support (iOS touch events supported)
- Required: ES6, Canvas 2D, requestAnimationFrame

## License

MIT License - feel free to use in commercial projects!
