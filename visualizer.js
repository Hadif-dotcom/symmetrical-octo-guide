// Live Data Visualization Components
class LiveDataVisualizer {
  constructor() {
    this.charts = new Map();
    this.displays = new Map();
    this.maxDataPoints = 50; // Keep last 50 data points
    this.animationDuration = 750;
    this.currentChart = null;
  }

  createTimeSeriesChart(containerId, options = {}) {
    const element = document.getElementById(containerId);
    if (!element) {
      console.error(`Element ${containerId} not found`);
      return null;
    }

    const display = this.createLiveValueDisplay(element, {
      label: options.label || 'Value',
      unit: options.unit || ''
    });

    this.displays.set(containerId, display);
    return null;
  }

  updateChart(chartId, newValue, timestamp = Date.now(), label = null) {
    const display = this.displays.get(chartId);
    if (!display) return;

    const timeLabel = label || new Date(timestamp).toLocaleTimeString();
    display.pushPoint({ timeLabel, value: newValue });
  }

  createMultiSeriesChart(containerId, series = []) {
    const element = document.getElementById(containerId);
    if (!element) {
      console.error(`Element ${containerId} not found`);
      return null;
    }

    const display = this.createLiveMultiValueDisplay(element, series);
    this.displays.set(containerId, display);
    return null;
  }

  updateMultiSeriesChart(chartId, values, timestamp = Date.now()) {
    const display = this.displays.get(chartId);
    if (!display) return;

    const timeLabel = new Date(timestamp).toLocaleTimeString();
    display.pushPoint({ timeLabel, values });
  }

  createLiveValueDisplay(element, options = {}) {
    const root = document.createElement('div');
    root.style.display = 'grid';
    root.style.gridTemplateRows = 'auto auto 1fr';
    root.style.gap = '10px';
    root.style.height = '100%';

    const header = document.createElement('div');
    header.style.display = 'flex';
    header.style.justifyContent = 'space-between';
    header.style.alignItems = 'baseline';
    header.style.gap = '12px';
    header.innerHTML = `
      <div style="font-weight: bold; color: #2c3e50;">${options.label || 'Value'}</div>
      <div style="font-family: monospace; color: #7f8c8d;" data-live-time>--:--:--</div>
    `;

    const current = document.createElement('div');
    current.style.fontSize = '2em';
    current.style.fontWeight = 'bold';
    current.style.color = '#3498db';
    current.style.fontFamily = 'monospace';
    current.setAttribute('data-live-value', '');
    current.textContent = `--${options.unit || ''}`;

    const list = document.createElement('div');
    list.style.fontFamily = 'monospace';
    list.style.fontSize = '0.9em';
    list.style.overflowY = 'auto';
    list.style.background = '#ffffff';
    list.style.borderRadius = '6px';
    list.style.border = '1px solid rgba(0,0,0,0.08)';
    list.style.padding = '10px';
    list.setAttribute('data-live-log', '');

    root.appendChild(header);
    root.appendChild(current);
    root.appendChild(list);

    if (element.tagName === 'CANVAS') {
      element.replaceWith(root);
    } else {
      element.innerHTML = '';
      element.appendChild(root);
    }

    const points = [];
    const maxPoints = this.maxDataPoints;

    const timeEl = root.querySelector('[data-live-time]');
    const valueEl = root.querySelector('[data-live-value]');
    const logEl = root.querySelector('[data-live-log]');

    const render = () => {
      const latest = points[points.length - 1];
      if (latest && timeEl && valueEl) {
        timeEl.textContent = latest.timeLabel;
        const num = typeof latest.value === 'number' ? latest.value : Number(latest.value);
        valueEl.textContent = Number.isFinite(num)
          ? `${num.toFixed(2)}${options.unit || ''}`
          : `${latest.value}${options.unit || ''}`;
      }

      if (logEl) {
        logEl.innerHTML = points
          .slice(-maxPoints)
          .map(p => `<div><span style="color:#95a5a6;">[${p.timeLabel}]</span> ${p.value}</div>`)
          .join('');
        logEl.scrollTop = logEl.scrollHeight;
      }
    };

    return {
      pushPoint: (p) => {
        points.push(p);
        while (points.length > maxPoints) points.shift();
        render();
      },
      clear: () => {
        points.length = 0;
        render();
      }
    };
  }

  createLiveMultiValueDisplay(element, series = []) {
    const root = document.createElement('div');
    root.style.display = 'grid';
    root.style.gridTemplateRows = 'auto 1fr';
    root.style.gap = '10px';
    root.style.height = '100%';

    const header = document.createElement('div');
    header.style.display = 'flex';
    header.style.justifyContent = 'space-between';
    header.style.alignItems = 'baseline';
    header.innerHTML = `
      <div style="font-weight: bold; color: #2c3e50;">Live Data</div>
      <div style="font-family: monospace; color: #7f8c8d;" data-live-time>--:--:--</div>
    `;

    const table = document.createElement('div');
    table.style.overflowY = 'auto';
    table.style.background = '#ffffff';
    table.style.borderRadius = '6px';
    table.style.border = '1px solid rgba(0,0,0,0.08)';
    table.style.padding = '10px';
    table.setAttribute('data-live-log', '');

    root.appendChild(header);
    root.appendChild(table);

    if (element.tagName === 'CANVAS') {
      element.replaceWith(root);
    } else {
      element.innerHTML = '';
      element.appendChild(root);
    }

    const points = [];
    const maxPoints = this.maxDataPoints;
    const timeEl = root.querySelector('[data-live-time]');
    const logEl = root.querySelector('[data-live-log]');

    const render = () => {
      const latest = points[points.length - 1];
      if (latest && timeEl) timeEl.textContent = latest.timeLabel;

      if (!logEl) return;
      const headerRow = series.length
        ? `<div style="display:grid; grid-template-columns: 120px repeat(${series.length}, 1fr); gap:10px; font-weight:bold; padding-bottom:6px; border-bottom:1px solid rgba(0,0,0,0.06);">
             <div>Time</div>
             ${series.map(s => `<div>${s.label}</div>`).join('')}
           </div>`
        : '';

      const rows = points.slice(-maxPoints).map(p => {
        const vs = Array.isArray(p.values) ? p.values : [];
        return `<div style="display:grid; grid-template-columns: 120px repeat(${Math.max(series.length, vs.length)}, 1fr); gap:10px; padding:4px 0;">
          <div style="color:#95a5a6; font-family: monospace;">${p.timeLabel}</div>
          ${(series.length ? series : vs.map((_, i) => ({ label: `S${i + 1}` }))).map((_, i) => `<div style="font-family: monospace;">${vs[i] ?? ''}</div>`).join('')}
        </div>`;
      }).join('');

      logEl.innerHTML = `${headerRow}${rows}`;
      logEl.scrollTop = logEl.scrollHeight;
    };

    return {
      pushPoint: (p) => {
        points.push(p);
        while (points.length > maxPoints) points.shift();
        render();
      },
      clear: () => {
        points.length = 0;
        render();
      }
    };
  }

  createGaugeDisplay(containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const gaugeHTML = `
      <div class="gauge-container" style="position: relative; width: 200px; height: 200px; margin: 0 auto;">
        <div class="gauge" style="position: relative; width: 100%; height: 100%; border-radius: 50%; background: conic-gradient(from 0deg, #e74c3c 0deg, #f39c12 90deg, #27ae60 180deg); padding: 20px;">
          <div class="gauge-body" style="position: absolute; top: 20px; left: 20px; right: 20px; bottom: 20px; border-radius: 50%; background: white; display: flex; align-items: center; justify-content: center; flex-direction: column;">
            <div class="gauge-value" style="font-size: 2em; font-weight: bold; color: #2c3e50;">${options.initialValue || 0}</div>
            <div class="gauge-label" style="font-size: 0.9em; color: #7f8c8d;">${options.label || 'Value'}</div>
          </div>
        </div>
      </div>
    `;

    container.innerHTML = gaugeHTML;
  }

  updateGauge(containerId, value, maxValue = 100) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const valueElement = container.querySelector('.gauge-value');
    if (valueElement) {
      valueElement.textContent = typeof value === 'number' ? value.toFixed(1) : value;
    }

    // Update gauge color based on value percentage
    const percentage = Math.min((parseFloat(value) / maxValue) * 100, 100);
    const gauge = container.querySelector('.gauge');
    if (gauge) {
      let color;
      if (percentage < 30) color = '#e74c3c'; // Red
      else if (percentage < 70) color = '#f39c12'; // Orange
      else color = '#27ae60'; // Green

      gauge.style.background = `conic-gradient(from 0deg, ${color} 0deg, ${color} ${percentage * 3.6}deg, #ecf0f1 ${percentage * 3.6}deg)`;
    }
  }

  createLiveMap(containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const mapHTML = `
      <div class="live-map" style="position: relative; width: 100%; height: 300px; background: linear-gradient(180deg, #3498db 0%, #2980b9 50%, #27ae60 100%); border-radius: 8px; overflow: hidden;">
        <div class="map-grid" style="position: relative; width: 100%; height: 100%;">
          <div class="iss-marker" id="iss-marker" style="position: absolute; font-size: 24px; z-index: 10; transition: all 0.5s ease;">🛰️</div>
          <div class="grid-lines" style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background-image: linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px); background-size: 30px 30px;"></div>
        </div>
        <div class="map-coords" style="position: absolute; bottom: 10px; left: 10px; background: rgba(0,0,0,0.7); color: white; padding: 8px 12px; border-radius: 4px; font-family: monospace;">
          <span>Lat: <span id="map-lat">0</span>°</span> |
          <span>Lng: <span id="map-lng">0</span>°</span>
        </div>
      </div>
    `;

    container.innerHTML = mapHTML;
  }

  updateMapPosition(containerId, latitude, longitude) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const marker = container.querySelector('#iss-marker');
    const latSpan = container.querySelector('#map-lat');
    const lngSpan = container.querySelector('#map-lng');

    if (marker && latSpan && lngSpan) {
      // Convert lat/lng to map coordinates
      const x = ((longitude + 180) / 360) * 100;
      const y = ((90 - latitude) / 180) * 100;

      marker.style.left = `${x}%`;
      marker.style.top = `${y}%`;

      latSpan.textContent = latitude.toFixed(4);
      lngSpan.textContent = longitude.toFixed(4);
    }
  }

  createDataCard(containerId, title, data) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const cardId = containerId.replace(/^card-/, '');

    const cardHTML = `
      <div class="data-card" style="background: #f8f9fa; border-radius: 8px; padding: 20px; border-left: 4px solid #3498db;">
        <h3 style="margin-top: 0; color: #2c3e50;">${title}<span class="polling-indicator" id="polling-${cardId}">⏸️</span></h3>
        <div class="data-content" id="data-content-card-${cardId}">
          ${this.formatDataContent(data)}
        </div>
      </div>
    `;

    container.innerHTML = cardHTML;
  }

  updateDataCard(containerId, data) {
    const cardId = containerId.replace(/^card-/, '');
    const contentElement = document.getElementById(`data-content-card-${cardId}`);
    if (contentElement) {
      contentElement.innerHTML = this.formatDataContent(data);
    }
  }

  formatDataContent(data) {
    if (!data) return '<p>No data available</p>';

    if (Array.isArray(data)) {
      return data.map(item => `<div class="data-item">${JSON.stringify(item, null, 2)}</div>`).join('');
    }

    if (typeof data === 'object') {
      return Object.entries(data).map(([key, value]) =>
        `<div class="data-row"><strong>${key}:</strong> ${value}</div>`
      ).join('');
    }

    return `<div class="data-value">${data}</div>`;
  }

  clearChart(chartId) {
    const chart = this.charts.get(chartId);
    if (chart) {
      chart.data.labels = [];
      chart.data.datasets.forEach(dataset => {
        dataset.data = [];
      });
      chart.update();
    }

    const display = this.displays.get(chartId);
    if (display) {
      display.clear();
    }
  }

  destroyChart(chartId) {
    const chart = this.charts.get(chartId);
    if (chart) {
      chart.destroy();
      this.charts.delete(chartId);
    }

    if (this.displays.has(chartId)) {
      this.displays.delete(chartId);
    }
  }
}

// Global visualizer instance
const visualizer = new LiveDataVisualizer();