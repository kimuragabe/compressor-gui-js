/**
 * Cmajor Integration Example
 *
 * This file demonstrates how to integrate the Analog Compressor GUI
 * with a Cmajor audio plugin.
 */

class CmajorCompressorGUI {
  constructor(patchConnection) {
    this.patch = patchConnection;
    this.compressor = null;
    this.updateInterval = null;

    this.init();
  }

  async init() {
    // Create the GUI
    this.compressor = new AnalogCompressor({
      container: document.getElementById('compressor-container'),
      width: 900,
      height: 650,
      onParameterChange: (param, value) => {
        this.sendParameterToPatch(param, value);
      }
    });

    // Set up parameter listeners from Cmajor
    await this.setupParameterListeners();

    // Set up meter updates from Cmajor
    this.setupMeterUpdates();

    console.log('Cmajor Compressor GUI initialized');
  }

  async setupParameterListeners() {
    // Map GUI parameters to Cmajor endpoint IDs
    const parameterMapping = {
      inputGain: 'inputGain',
      threshold: 'threshold',
      ratio: 'ratio',
      attack: 'attack',
      release: 'release',
      outputGain: 'outputGain',
      mix: 'mix',
      bypass: 'bypass'
    };

    // Get initial values from patch
    for (const [guiParam, cmajorParam] of Object.entries(parameterMapping)) {
      try {
        const endpoint = await this.patch.getEndpoint(cmajorParam);
        if (endpoint && endpoint.value !== undefined) {
          this.compressor.setParameter(guiParam, endpoint.value);
        }
      } catch (e) {
        console.warn(`Could not get initial value for ${cmajorParam}:`, e);
      }
    }

    // Listen for parameter changes from the patch
    // (useful if parameters are automated or changed externally)
    this.patch.addEventListener('parameterChanged', (event) => {
      const guiParam = Object.keys(parameterMapping).find(
        key => parameterMapping[key] === event.endpointID
      );

      if (guiParam) {
        this.compressor.setParameter(guiParam, event.value);
      }
    });
  }

  sendParameterToPatch(param, value) {
    // Map GUI parameters to Cmajor endpoint IDs
    const parameterMapping = {
      inputGain: 'inputGain',
      threshold: 'threshold',
      ratio: 'ratio',
      attack: 'attack',
      release: 'release',
      outputGain: 'outputGain',
      mix: 'mix',
      bypass: 'bypass'
    };

    const cmajorParam = parameterMapping[param];
    if (cmajorParam) {
      try {
        this.patch.setParameterValue(cmajorParam, value);
      } catch (e) {
        console.error(`Failed to set parameter ${cmajorParam}:`, e);
      }
    }
  }

  setupMeterUpdates() {
    // Request meter values from Cmajor at regular intervals
    this.updateInterval = setInterval(async () => {
      try {
        // Get meter values from Cmajor output endpoints
        const inputLevel = await this.getMeterValue('inputLevel');
        const outputLevel = await this.getMeterValue('outputLevel');
        const gainReduction = await this.getMeterValue('gainReduction');

        // Update GUI meters
        this.compressor.updateMeters({
          inputLevel: inputLevel,
          outputLevel: outputLevel,
          gainReduction: gainReduction
        });
      } catch (e) {
        // Silently fail if meters aren't available
      }
    }, 50); // 20Hz update rate
  }

  async getMeterValue(meterName) {
    try {
      const endpoint = await this.patch.getEndpoint(meterName);
      if (endpoint && endpoint.value !== undefined) {
        return endpoint.value;
      }
    } catch (e) {
      // Return default if endpoint doesn't exist
    }
    return -60; // Default dB value
  }

  destroy() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
    if (this.compressor) {
      this.compressor.destroy();
    }
  }
}

// Example usage:
//
// async function setupPlugin() {
//   const patchConnection = await CmajorPatch.load('path/to/compressor.cmajorpatch');
//   const gui = new CmajorCompressorGUI(patchConnection);
// }

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CmajorCompressorGUI;
}
