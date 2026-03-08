
// TEACHER REFERENCE - 100% COMPLETE IMPLEMENTATION
// Features: Adaptive intervals, battery awareness, network optimization, backoff strategies
class UniversalPollingManager {
  constructor() {
    this.activePollers = new Map();
    this.pollingStrategies = {
      'pokemon': { defaultInterval: 30000, adaptiveRange: [10000, 60000] },
      'starwars': { defaultInterval: 120000, adaptiveRange: [60000, 300000] },
      'iss': { defaultInterval: 10000, adaptiveRange: [5000, 30000] },
      'sports': { defaultInterval: 5000, adaptiveRange: [2000, 15000] },
      'crypto': { defaultInterval: 15000, adaptiveRange: [5000, 60000] }
    };
    this.globalState = {
      isVisible: true,
      isOnline: navigator.onLine,
      batteryLevel: 1,
      performanceMode: 'normal'
    };

    this.setupGlobalHandlers();
  }

  createPoller(id, fetchFunction, options = {}) {
    const strategy = this.pollingStrategies[options.dataType] || this.pollingStrategies['pokemon'];

    const poller = {
      id: id,
      fetchFunction: fetchFunction,
      dataType: options.dataType || 'generic',
      interval: options.interval || strategy.defaultInterval,
      onData: options.onData || (() => {}),
      onError: options.onError || console.error,
      priority: options.priority || 'medium',

      // State tracking
      isActive: false,
      timeoutId: null,
      lastUpdate: null,
      lastDataHash: null,
      errorCount: 0,
      successCount: 0,

      // Adaptive behavior
      adaptiveInterval: options.interval || strategy.defaultInterval,
      adaptiveRange: strategy.adaptiveRange,
      changeDetection: options.changeDetection !== false,

      // Performance tracking
      averageResponseTime: 0,
      lastResponseTime: 0
    };

    this.activePollers.set(id, poller);
    console.log(`📡 Created ${poller.dataType} poller: ${id}`);

    return poller;
  }

  startPolling(id) {
    const poller = this.activePollers.get(id);
    if (!poller) {
      console.error(`Poller ${id} not found`);
      return;
    }

    if (poller.isActive) {
      console.log(`Poller ${id} already active`);
      return;
    }

    poller.isActive = true;
    console.log(`▶️ Started ${poller.dataType} polling: ${id}`);

    // Initial fetch
    this.executePoll(poller);
  }

  stopPolling(id) {
    const poller = this.activePollers.get(id);
    if (!poller) return;

    poller.isActive = false;
    if (poller.timeoutId) {
      clearTimeout(poller.timeoutId);
      poller.timeoutId = null;
    }

    console.log(`⏸️ Stopped ${poller.dataType} polling: ${id}`);
  }

  async executePoll(poller) {
    if (!poller.isActive) return;

    // Skip polling based on global state
    if (!this.shouldPoll(poller)) {
      this.scheduleNextPoll(poller, this.getSkipDelay(poller));
      return;
    }

    const startTime = Date.now();

    try {
      console.log(`🔄 Polling ${poller.dataType}: ${poller.id}`);
      this.updatePollingIndicator(poller.id, 'fetching');

      const data = await poller.fetchFunction();
      const responseTime = Date.now() - startTime;

      // Update performance metrics
      this.updatePerformanceMetrics(poller, responseTime, true);

      // Check if data has changed
      const hasChanged = this.detectDataChange(poller, data);

      if (hasChanged || !poller.changeDetection) {
        poller.lastUpdate = Date.now();
        poller.onData(data, {
          hasChanged,
          responseTime,
          pollCount: poller.successCount
        });
      }

      // Adapt polling frequency based on change patterns
      this.adaptPollingFrequency(poller, hasChanged);

      this.updatePollingIndicator(poller.id, 'success');

    } catch (error) {
      console.error(`❌ Poll failed for ${poller.dataType} ${poller.id}:`, error);

      this.updatePerformanceMetrics(poller, Date.now() - startTime, false);
      poller.onError(error);

      // Exponential backoff for errors
      this.handlePollingError(poller);

      this.updatePollingIndicator(poller.id, 'error');
    }

    this.scheduleNextPoll(poller);
  }

  shouldPoll(poller) {
    // Don't poll when tab is hidden (except high priority)
    if (!this.globalState.isVisible && poller.priority !== 'high') {
      return false;
    }

    // Don't poll when offline
    if (!this.globalState.isOnline) {
      return false;
    }

    // Reduce polling on low battery
    if (this.globalState.batteryLevel < 0.2 && poller.priority === 'low') {
      return false;
    }

    return true;
  }

  detectDataChange(poller, newData) {
    if (!poller.changeDetection) return true;

    const newHash = this.hashData(newData);
    const hasChanged = poller.lastDataHash !== newHash;

    poller.lastDataHash = newHash;
    return hasChanged;
  }

  hashData(data) {
    return JSON.stringify(data).split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
  }

  adaptPollingFrequency(poller, hasChanged) {
    const [minInterval, maxInterval] = poller.adaptiveRange;

    if (hasChanged) {
      // Data is changing, poll more frequently
      poller.adaptiveInterval = Math.max(
        poller.adaptiveInterval * 0.8,
        minInterval
      );
    } else {
      // Data is stable, poll less frequently
      poller.adaptiveInterval = Math.min(
        poller.adaptiveInterval * 1.1,
        maxInterval
      );
    }

    console.log(`📊 Adapted ${poller.id} interval to ${poller.adaptiveInterval}ms`);
  }

  updatePerformanceMetrics(poller, responseTime, success) {
    if (success) {
      poller.successCount++;
      poller.lastResponseTime = responseTime;
      poller.averageResponseTime =
        (poller.averageResponseTime * (poller.successCount - 1) + responseTime) / poller.successCount;
      poller.errorCount = 0; // Reset error count on success
    } else {
      poller.errorCount++;
    }
  }

  handlePollingError(poller) {
    // Exponential backoff for errors
    const backoffMultiplier = Math.min(Math.pow(2, poller.errorCount), 8);
    poller.adaptiveInterval = poller.interval * backoffMultiplier;

    // Stop polling after too many consecutive errors
    if (poller.errorCount >= 5) {
      console.error(`🛑 Stopping ${poller.id} due to repeated failures`);
      this.stopPolling(poller.id);
    }
  }

  scheduleNextPoll(poller, customDelay = null) {
    if (!poller.isActive) return;

    const delay = customDelay || this.calculateDelay(poller);

    poller.timeoutId = setTimeout(() => {
      this.executePoll(poller);
    }, delay);

    console.log(`⏰ Next poll for ${poller.id} in ${delay}ms`);
  }

  calculateDelay(poller) {
    let delay = poller.adaptiveInterval;

    // Adjust based on global state
    if (!this.globalState.isVisible) {
      delay *= 3; // Poll 3x less when hidden
    }

    if (this.globalState.batteryLevel < 0.3) {
      delay *= 2; // Poll 2x less on low battery
    }

    if (this.globalState.performanceMode === 'eco') {
      delay *= 2;
    } else if (this.globalState.performanceMode === 'performance') {
      delay *= 0.5;
    }

    return Math.max(delay, 1000); // Minimum 1 second
  }

  getSkipDelay(poller) {
    // Longer delay when skipping polls
    return Math.max(poller.adaptiveInterval * 2, 10000);
  }

  updatePollingIndicator(pollerId, status) {
    const indicator = document.getElementById(`polling-${pollerId}`);
    if (indicator) {
      const statusIcons = {
        'fetching': '🔄',
        'success': '✅',
        'error': '❌',
        'skipped': '⏭️'
      };

      indicator.textContent = `${statusIcons[status]} ${new Date().toLocaleTimeString()}`;
      indicator.className = `polling-indicator ${status}`;
    }
  }

  setupGlobalHandlers() {
    // Page visibility handling
    document.addEventListener('visibilitychange', () => {
      this.globalState.isVisible = !document.hidden;
      console.log(`👁️ Page visibility: ${this.globalState.isVisible ? 'visible' : 'hidden'}`);

      if (this.globalState.isVisible) {
        this.resumeAllPolling();
      }
    });

    // Online/offline handling
    window.addEventListener('online', () => {
      this.globalState.isOnline = true;
      console.log('🌐 Back online - resuming polling');
      if (typeof dashboard !== 'undefined' && dashboard.showNotification) {
        dashboard.showNotification('Back online — resuming updates.', 'success', 3000);
      }
      this.resumeAllPolling();
    });

    window.addEventListener('offline', () => {
      this.globalState.isOnline = false;
      console.log('📵 Gone offline - pausing polling');
      if (typeof dashboard !== 'undefined' && dashboard.showNotification) {
        dashboard.showNotification('Offline — polling paused until connection returns.', 'warning', 4000);
      }
    });

    // Battery handling (if available)
    this.setupBatteryHandling();
  }

  async setupBatteryHandling() {
    try {
      if ('getBattery' in navigator) {
        const battery = await navigator.getBattery();
        this.globalState.batteryLevel = battery.level;

        battery.addEventListener('levelchange', () => {
          this.globalState.batteryLevel = battery.level;
          console.log(`🔋 Battery level: ${Math.round(battery.level * 100)}%`);
        });
      }
    } catch (error) {
      console.log('Battery API not available');
    }
  }

  resumeAllPolling() {
    this.activePollers.forEach((poller) => {
      if (poller.isActive) {
        console.log(`🔄 Resuming ${poller.id}`);
        this.executePoll(poller);
      }
    });
  }

  getPollingStats() {
    const stats = {
      totalPollers: this.activePollers.size,
      activePollers: 0,
      pollerDetails: []
    };

    this.activePollers.forEach((poller) => {
      if (poller.isActive) stats.activePollers++;

      stats.pollerDetails.push({
        id: poller.id,
        dataType: poller.dataType,
        active: poller.isActive,
        interval: Math.round(poller.adaptiveInterval),
        successCount: poller.successCount,
        errorCount: poller.errorCount,
        avgResponseTime: Math.round(poller.averageResponseTime),
        lastUpdate: poller.lastUpdate ? new Date(poller.lastUpdate).toLocaleTimeString() : 'Never'
      });
    });

    return stats;
  }

  setPerformanceMode(mode) {
    this.globalState.performanceMode = mode;
    console.log(`⚡ Performance mode: ${mode}`);

    // Adjust all active pollers
    this.activePollers.forEach((poller) => {
      if (poller.isActive) {
        // Force recalculation of timing
        clearTimeout(poller.timeoutId);
        this.scheduleNextPoll(poller);
      }
    });
  }
}

// Global polling manager instance
const pollingManager = new UniversalPollingManager();

// Ensure availability for inline HTML handlers (onclick) and debugging
window.pollingManager = pollingManager;