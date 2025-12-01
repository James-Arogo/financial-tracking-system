/**
 * Dashboard synchronization system
 * Polls for data changes and refreshes dashboards automatically
 */

class DashboardSync {
    constructor(options = {}) {
        this.pollInterval = options.pollInterval || 5000; // 5 seconds (faster updates)
        this.lastSync = parseInt(localStorage.getItem('lastSync')) || 0;
        this.isPolling = false;
        this.isRefreshing = false;
        this.consecutiveErrors = 0;
        this.maxConsecutiveErrors = 10;
        this.lastChanges = {};
        this.debugMode = localStorage.getItem('syncDebug') === 'true';
        
        // Track entities that changed
        this.changedEntities = new Set();
        
        // Use BroadcastChannel for cross-window sync (if available)
        if (window.BroadcastChannel) {
            try {
                this.broadcastChannel = new BroadcastChannel('dashboard-sync');
                this.broadcastChannel.onmessage = (event) => {
                    if (event.data.type === 'data-changed') {
                        console.log('Received sync notification from another window:', event.data.changes);
                        this.lastSync = 0; // Force refresh on next check
                        this.checkUpdates();
                    }
                };
            } catch (e) {
                console.warn('BroadcastChannel not available:', e);
            }
        }
    }

    /**
     * Start polling for updates
     */
    start() {
        if (this.isPolling) {
            console.log('Sync already polling');
            return;
        }
        this.isPolling = true;
        console.log('Dashboard sync started');
        
        // Check immediately on startup
        this.checkUpdates();
        
        // Then check periodically
        this.intervalId = setInterval(() => this.checkUpdates(), this.pollInterval);
    }

    /**
     * Stop polling
     */
    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.isPolling = false;
            console.log('Dashboard sync stopped');
        }
    }

    /**
     * Check if data has been updated on the server
     */
    async checkUpdates() {
        if (this.isRefreshing) return; // Avoid overlapping refresh calls
        
        try {
            const response = await fetch(
                `/api/sync-check?lastSync=${this.lastSync}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const data = await response.json();
            this.consecutiveErrors = 0; // Reset error counter on success

            if (data.hasUpdates) {
                console.log('Updates detected, refreshing dashboard...', {
                    serverTime: data.timestamp,
                    clientTime: this.lastSync,
                    changes: data.changes
                });
                
                // Update lastSync before refresh to avoid duplicate calls
                this.lastSync = data.timestamp;
                localStorage.setItem('lastSync', data.timestamp.toString());
                
                // Store change details for refresh function
                this.lastChanges = data.changes || {};
                
                // Reload data
                await this.refresh();
            }
        } catch (error) {
            console.error('Sync check error:', error);
            this.consecutiveErrors++;
            
            // Stop polling if too many errors
            if (this.consecutiveErrors >= this.maxConsecutiveErrors) {
                console.warn('Too many sync errors, stopping polling');
                this.stop();
            }
        }
    }

    /**
     * Refresh dashboard data by calling the global refresh function
     */
    async refresh() {
        if (this.isRefreshing) return;
        
        this.isRefreshing = true;
        const startTime = Date.now();
        try {
            // Call the dashboard-specific refresh function if available
            if (window.refreshDashboardData && typeof window.refreshDashboardData === 'function') {
                console.log('Calling refreshDashboardData with changes:', this.lastChanges);
                
                // Pass changes to refresh function if it accepts parameters
                const refreshResult = await window.refreshDashboardData(this.lastChanges);
                
                const duration = Date.now() - startTime;
                console.log(`Dashboard refresh completed in ${duration}ms`);
                this.notify('✓ Dashboard updated', 'success');
                
                // Broadcast change to other dashboard windows
                if (this.broadcastChannel) {
                    try {
                        this.broadcastChannel.postMessage({
                            type: 'data-changed',
                            changes: this.lastChanges,
                            timestamp: this.lastSync
                        });
                    } catch (e) {
                        console.warn('Failed to broadcast sync:', e);
                    }
                }
            } else {
                console.warn('refreshDashboardData function not found');
            }
        } catch (error) {
            console.error('Refresh error:', error);
            this.notify('⚠ Failed to refresh data', 'error');
        } finally {
            this.isRefreshing = false;
        }
    }

    /**
     * Manually trigger a sync (useful when user performs action)
     */
    async triggerSync(entityType = 'projects') {
        try {
            const response = await fetch('/api/sync-trigger', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ entityType })
            });
            
            if (response.ok) {
                console.log(`Sync triggered for ${entityType}`);
                // Check for updates immediately
                await this.checkUpdates();
            }
        } catch (error) {
            console.error('Error triggering sync:', error);
        }
    }

    /**
     * Show a notification to the user
     */
    notify(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `sync-notification sync-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Auto-remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }
}

// Auto-start when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Small delay to ensure other scripts have loaded
    setTimeout(() => {
        if (!window.dashboardSync) {
            window.dashboardSync = new DashboardSync();
            window.dashboardSync.start();
        }
    }, 500);
});

// Stop on page unload
window.addEventListener('beforeunload', () => {
    window.dashboardSync?.stop();
});
