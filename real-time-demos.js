// Real-time Technology Demonstrations

// WebSocket Demo
let webSocket = null;
let webSocketInterval = null;

function demonstrateWebSocket() {
  const demo = document.getElementById('websocketDemo');
  demo.style.display = 'block';
  demo.scrollIntoView({ behavior: 'smooth' });
}

function connectWebSocket() {
  const statusElement = document.getElementById('wsStatus');
  const logElement = document.getElementById('wsMessageLog');

  try {
    // For demo purposes, we'll simulate WebSocket behavior
    // In a real app, you'd connect to: ws://localhost:8080 or wss://your-server.com

    statusElement.textContent = 'Connecting...';
    statusElement.className = 'connection-status status-connecting';

    addLogEntry(logElement, 'Attempting to connect to WebSocket server...');

    // Simulate connection after delay
    setTimeout(() => {
      // Simulate successful connection
      statusElement.textContent = 'Connected';
      statusElement.className = 'connection-status status-connected';

      addLogEntry(logElement, 'WebSocket connection established!', 'success');
      addLogEntry(logElement, 'Server: Welcome! You are now connected to the real-time stream.');

      // Start sending periodic messages
      webSocketInterval = setInterval(() => {
        const messages = [
          'Server: Real-time data update received',
          'Server: User count: ' + Math.floor(Math.random() * 100),
          'Server: System status: All systems operational',
          'Server: New message from user@example.com',
          'Server: Data sync completed successfully'
        ];

        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        addLogEntry(logElement, randomMessage, 'info');
      }, 3000);

    }, 1500);

  } catch (error) {
    statusElement.textContent = 'Connection Failed';
    statusElement.className = 'connection-status status-disconnected';
    addLogEntry(logElement, `Error: ${error.message}`, 'error');
  }
}

function disconnectWebSocket() {
  const statusElement = document.getElementById('wsStatus');
  const logElement = document.getElementById('wsMessageLog');

  if (webSocketInterval) {
    clearInterval(webSocketInterval);
    webSocketInterval = null;
  }

  statusElement.textContent = 'Disconnected';
  statusElement.className = 'connection-status status-disconnected';

  addLogEntry(logElement, 'WebSocket connection closed', 'warning');
}

function sendWebSocketMessage() {
  const logElement = document.getElementById('wsMessageLog');
  const statusElement = document.getElementById('wsStatus');

  if (statusElement.textContent !== 'Connected') {
    addLogEntry(logElement, 'Error: Not connected to WebSocket server', 'error');
    return;
  }

  const messages = [
    'Client: Hello server!',
    'Client: Requesting latest data',
    'Client: User action performed',
    'Client: Page view tracked'
  ];

  const message = messages[Math.floor(Math.random() * messages.length)];
  addLogEntry(logElement, message, 'client');

  // Simulate server response
  setTimeout(() => {
    addLogEntry(logElement, 'Server: Message received and processed', 'success');
  }, 500);
}

// Server-Sent Events Demo
let eventSource = null;
let sseInterval = null;

function demonstrateSSE() {
  const demo = document.getElementById('sseDemo');
  demo.style.display = 'block';
  demo.scrollIntoView({ behavior: 'smooth' });
}

function connectSSE() {
  const statusElement = document.getElementById('sseStatus');
  const logElement = document.getElementById('sseMessageLog');

  try {
    statusElement.textContent = 'Connecting...';
    statusElement.className = 'connection-status status-connecting';

    addLogEntry(logElement, 'Establishing Server-Sent Events connection...');

    // Simulate SSE connection
    setTimeout(() => {
      statusElement.textContent = 'Connected';
      statusElement.className = 'connection-status status-connected';

      addLogEntry(logElement, 'SSE connection established!', 'success');
      addLogEntry(logElement, 'Listening for server events...');

      // Start receiving events
      sseInterval = setInterval(() => {
        const events = [
          { type: 'message', data: 'Real-time notification received' },
          { type: 'update', data: 'Data updated: New records available' },
          { type: 'alert', data: 'System alert: Maintenance scheduled' },
          { type: 'heartbeat', data: 'Server ping: ' + Date.now() },
          { type: 'user_action', data: 'New user registered' }
        ];

        const randomEvent = events[Math.floor(Math.random() * events.length)];
        addLogEntry(logElement, `Event [${randomEvent.type}]: ${randomEvent.data}`, 'info');
      }, 2500);

    }, 1000);

  } catch (error) {
    statusElement.textContent = 'Connection Failed';
    statusElement.className = 'connection-status status-disconnected';
    addLogEntry(logElement, `Error: ${error.message}`, 'error');
  }
}

function disconnectSSE() {
  const statusElement = document.getElementById('sseStatus');
  const logElement = document.getElementById('sseMessageLog');

  if (sseInterval) {
    clearInterval(sseInterval);
    sseInterval = null;
  }

  statusElement.textContent = 'Disconnected';
  statusElement.className = 'connection-status status-disconnected';

  addLogEntry(logElement, 'SSE connection closed', 'warning');
}

// Utility function to add log entries
function addLogEntry(logElement, message, type = 'info') {
  const timestamp = new Date().toLocaleTimeString();
  const entry = document.createElement('div');
  entry.className = 'log-entry';

  let color = '#ecf0f1';
  switch (type) {
    case 'success': color = '#27ae60'; break;
    case 'error': color = '#e74c3c'; break;
    case 'warning': color = '#f39c12'; break;
    case 'client': color = '#3498db'; break;
  }

  entry.innerHTML = `
    <span class="log-timestamp">[${timestamp}]</span>
    <span style="color: ${color}">${message}</span>
  `;

  logElement.appendChild(entry);
  logElement.scrollTop = logElement.scrollHeight;

  // Keep only last 20 entries
  while (logElement.children.length > 20) {
    logElement.removeChild(logElement.firstChild);
  }
}

// Long Polling Demo
let longPollController = null;

async function demonstrateLongPolling() {
  dashboard.showNotification('Starting Long Polling demo...', 'info');

  longPollController = new AbortController();

  try {
    while (!longPollController.signal.aborted) {
      console.log('🔄 Long polling request...');

      // Simulate long polling request
      await new Promise(resolve => {
        setTimeout(() => {
          if (!longPollController.signal.aborted) {
            dashboard.showNotification('Long poll response received', 'success', 2000);
            resolve();
          }
        }, 5000 + Math.random() * 5000); // 5-10 second "long poll"
      });

      // Small delay before next poll
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  } catch (error) {
    if (!longPollController.signal.aborted) {
      console.error('Long polling error:', error);
    }
  }
}

function stopLongPolling() {
  if (longPollController) {
    longPollController.abort();
    longPollController = null;
    dashboard.showNotification('Long polling stopped', 'warning');
  }
}

// Real-time comparison demo
function demonstrateRealTimeComparison() {
  dashboard.showNotification('Starting real-time technology comparison...', 'info');

  // Create comparison chart
  const comparisonData = {
    'Polling (15s)': { latency: 7500, bandwidth: 'Medium', complexity: 'Low' },
    'Long Polling': { latency: 2000, bandwidth: 'Low', complexity: 'Medium' },
    'WebSockets': { latency: 50, bandwidth: 'Low', complexity: 'High' },
    'Server-Sent Events': { latency: 100, bandwidth: 'Low', complexity: 'Medium' }
  };

  console.table(comparisonData);

  Object.entries(comparisonData).forEach(([tech, metrics], index) => {
    setTimeout(() => {
      dashboard.showNotification(
        `${tech}: Latency ${metrics.latency}ms, Bandwidth ${metrics.bandwidth}`,
        'info',
        3000
      );
    }, index * 1000);
  });
}