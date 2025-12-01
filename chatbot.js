/**
 * AI Chatbot for Financial Tracking System
 * Provides intelligent assistance using system data
 */

class DashboardChatbot {
    constructor(options = {}) {
        this.apiBase = options.apiBase || '/api';
        this.isOpen = false;
        this.messages = [];
        this.isLoading = false;
        this.systemData = {
            projects: [],
            transactions: [],
            stats: {}
        };
        this.init();
    }

    /**
     * Initialize the chatbot
     */
    init() {
        this.createChatbotUI();
        this.attachEventListeners();
        this.loadSystemData();
    }

    /**
     * Create the chatbot UI
     */
    createChatbotUI() {
        const chatbotHTML = `
            <div id="chatbot-container" class="chatbot-container">
                <!-- Chatbot Widget -->
                <div id="chatbot-widget" class="chatbot-widget">
                    <div class="chatbot-header">
                        <div class="chatbot-header-left">
                            <button id="chatbot-icon-btn" class="chatbot-icon-btn" title="Chatbot Info">
                                <i class="fas fa-robot"></i>
                            </button>
                            <h3>Financial Assistant</h3>
                        </div>
                        <div class="chatbot-controls">
                            <button id="chatbot-minimize" class="chatbot-btn-icon" title="Minimize">
                                <i class="fas fa-minus"></i>
                            </button>
                            <button id="chatbot-close" class="chatbot-btn-icon" title="Close">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Suggested Questions Section -->
                    <div id="chatbot-suggestions" class="chatbot-suggestions hidden">
                        <div class="suggestions-header">
                            <h4>💡 Suggested Questions</h4>
                            <button id="close-suggestions" class="close-suggestions-btn">×</button>
                        </div>
                        <div class="suggestions-grid" id="suggestionsGrid">
                            <!-- Populated dynamically -->
                        </div>
                    </div>

                    <div id="chatbot-messages" class="chatbot-messages">
                         <div class="chatbot-message chatbot-bot-message">
                             <div class="message-content">
                                 <p>👋 Welcome! I'm your AI Financial Assistant. I can help you with:</p>
                                 <ul class="quick-tips">
                                     <li>📊 Complete project status and detailed budget analysis</li>
                                     <li>💰 Financial summaries, trends, and forecasts</li>
                                     <li>📈 Performance insights, KPIs, and recommendations</li>
                                     <li>💳 Transaction analysis and spending patterns</li>
                                     <li>🎯 Risk assessment and project recommendations</li>
                                     <li>⚠️ Budget tracking and financial health monitoring</li>
                                     <li>📉 Comparative analysis and benchmarking</li>
                                     <li>🔮 Predictive insights and trend analysis</li>
                                     <li>❓ Answer any questions about your financial data</li>
                                 </ul>
                                 <p style="font-size: 0.9rem; color: #999; margin-top: 10px;">Click the 💡 icon to see suggested questions or just type yours!</p>
                             </div>
                         </div>
                     </div>

                    <div class="chatbot-input-area">
                        <button id="chatbot-suggestions-toggle" class="chatbot-btn-icon" title="Suggestions">
                            <i class="fas fa-lightbulb"></i>
                        </button>
                        <input 
                            id="chatbot-input" 
                            type="text" 
                            class="chatbot-input" 
                            placeholder="Ask about projects, budgets, transactions, trends..." 
                            autocomplete="off"
                        >
                        <button id="chatbot-send" class="chatbot-btn-send">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                    </div>
                </div>

                <!-- Chatbot Toggle Button -->
                <button id="chatbot-toggle" class="chatbot-toggle-btn" title="Open Financial Assistant">
                    <i class="fas fa-comments"></i>
                    <span class="chatbot-badge">AI</span>
                </button>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', chatbotHTML);
        this.addChatbotStyles();
    }

    /**
     * Add chatbot styles to the page
     */
    addChatbotStyles() {
        const style = document.createElement('style');
        style.textContent = `
            /* Chatbot Container */
            .chatbot-container {
                position: fixed;
                bottom: 0;
                right: 0;
                z-index: 9998;
                font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                pointer-events: none;
            }

            .chatbot-container > * {
                pointer-events: auto;
            }

            /* Chatbot Toggle Button */
            .chatbot-toggle-btn {
                width: 70px;
                height: 70px;
                border-radius: 50%;
                background: linear-gradient(135deg, #006600 0%, #009900 100%);
                color: white;
                border: 3px solid white;
                cursor: pointer;
                box-shadow: 0 6px 24px rgba(0, 102, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2);
                font-size: 1.8rem;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s ease;
                position: fixed;
                z-index: 9998;
                bottom: 25px;
                right: 25px;
            }

            .chatbot-toggle-btn:hover {
                transform: scale(1.15);
                box-shadow: 0 8px 32px rgba(0, 102, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.3);
            }

            .chatbot-toggle-btn:active {
                transform: scale(0.95);
            }

            .chatbot-toggle-btn.hidden {
                display: none;
            }

            .chatbot-badge {
                position: absolute;
                top: -8px;
                right: -8px;
                background: #BB0000;
                color: white;
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 0.75rem;
                font-weight: 900;
                animation: pulse-badge 1.5s infinite;
                box-shadow: 0 2px 8px rgba(187, 0, 0, 0.4);
            }

            @keyframes pulse-badge {
                0%, 100% { 
                    opacity: 1;
                    transform: scale(1);
                }
                50% { 
                    opacity: 0.7;
                    transform: scale(1.1);
                }
            }

            /* Chatbot Widget */
            .chatbot-widget {
                position: fixed;
                width: 420px;
                height: 650px;
                background: white;
                border-radius: 16px;
                box-shadow: 0 12px 48px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(0, 0, 0, 0.05);
                display: flex;
                flex-direction: column;
                animation: slideUp 0.4s ease;
                bottom: 100px;
                right: 20px;
                z-index: 9999;
            }

            .chatbot-widget.hidden {
                display: none;
            }

            @keyframes slideUp {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            /* Chatbot Header */
            .chatbot-header {
                background: linear-gradient(135deg, #006600 0%, #009900 100%);
                color: white;
                padding: 16px;
                border-radius: 12px 12px 0 0;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 2px solid rgba(0, 0, 0, 0.1);
            }

            .chatbot-header-left {
                display: flex;
                align-items: center;
                gap: 12px;
                flex: 1;
            }

            .chatbot-icon-btn {
                background: rgba(255, 255, 255, 0.3);
                border: none;
                color: white;
                width: 40px;
                height: 40px;
                border-radius: 8px;
                cursor: pointer;
                font-size: 1.2rem;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
            }

            .chatbot-icon-btn:hover {
                background: rgba(255, 255, 255, 0.4);
                transform: scale(1.1);
            }

            .chatbot-header h3 {
                margin: 0;
                font-size: 1.1rem;
                font-weight: 700;
            }

            .chatbot-controls {
                display: flex;
                gap: 8px;
            }

            .chatbot-btn-icon {
                background: rgba(255, 255, 255, 0.2);
                border: none;
                color: white;
                width: 32px;
                height: 32px;
                border-radius: 6px;
                cursor: pointer;
                font-size: 0.9rem;
                transition: all 0.2s ease;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .chatbot-btn-icon:hover {
                background: rgba(255, 255, 255, 0.3);
            }

            /* Messages Area */
            .chatbot-messages {
                flex: 1;
                overflow-y: auto;
                padding: 16px;
                display: flex;
                flex-direction: column;
                gap: 12px;
                background: #f9fafb;
            }

            .chatbot-messages::-webkit-scrollbar {
                width: 6px;
            }

            .chatbot-messages::-webkit-scrollbar-track {
                background: #e0e0e0;
                border-radius: 3px;
            }

            .chatbot-messages::-webkit-scrollbar-thumb {
                background: #006600;
                border-radius: 3px;
            }

            .chatbot-message {
                display: flex;
                margin-bottom: 8px;
                animation: fadeIn 0.3s ease;
            }

            @keyframes fadeIn {
                from {
                    opacity: 0;
                    transform: translateY(10px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            .chatbot-user-message {
                justify-content: flex-end;
            }

            .chatbot-bot-message {
                justify-content: flex-start;
            }

            .message-content {
                background: white;
                padding: 12px 14px;
                border-radius: 12px;
                max-width: 85%;
                word-wrap: break-word;
                box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            }

            .chatbot-user-message .message-content {
                background: #006600;
                color: white;
                border-radius: 12px 4px 12px 12px;
            }

            .chatbot-bot-message .message-content {
                background: white;
                color: #1a1a2e;
                border: 1px solid #e0e0e0;
                border-radius: 4px 12px 12px 12px;
            }

            .message-content p {
                margin: 0 0 8px 0;
                font-size: 0.95rem;
                line-height: 1.4;
            }

            .message-content p:last-child {
                margin-bottom: 0;
            }

            .message-content ul {
                margin: 8px 0 0 0;
                padding-left: 20px;
                font-size: 0.9rem;
            }

            .message-content li {
                margin: 4px 0;
                line-height: 1.4;
            }

            .message-content strong {
                color: #006600;
            }

            .chatbot-user-message .message-content strong {
                color: #fff;
            }

            /* Quick Tips */
            .quick-tips {
                list-style: none;
                padding: 0 !important;
                margin: 8px 0 0 0 !important;
            }

            .quick-tips li {
                margin: 4px 0 !important;
                padding-left: 0 !important;
            }

            /* Data Cards in Chat */
            .data-card {
                background: #f0f7f0;
                border-left: 4px solid #006600;
                padding: 10px;
                margin: 8px 0;
                border-radius: 4px;
                font-size: 0.9rem;
            }

            .data-card-title {
                font-weight: 700;
                color: #006600;
                margin-bottom: 4px;
            }

            .data-card-content {
                color: #333;
            }

            /* Loading Indicator */
            .chatbot-loading {
                display: flex;
                gap: 4px;
                align-items: center;
                padding: 8px 0;
            }

            .chatbot-loading span {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: #006600;
                animation: bounce 1.4s infinite;
            }

            .chatbot-loading span:nth-child(2) {
                animation-delay: 0.2s;
            }

            .chatbot-loading span:nth-child(3) {
                animation-delay: 0.4s;
            }

            @keyframes bounce {
                0%, 80%, 100% { opacity: 0.3; }
                40% { opacity: 1; }
            }

            /* Suggested Questions */
            .chatbot-suggestions {
                border-bottom: 1px solid #e0e0e0;
                padding: 12px;
                background: #f9fafb;
                max-height: 250px;
                overflow-y: auto;
            }

            .chatbot-suggestions.hidden {
                display: none;
            }

            .suggestions-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 10px;
            }

            .suggestions-header h4 {
                margin: 0;
                font-size: 0.9rem;
                color: #333;
                font-weight: 600;
            }

            .close-suggestions-btn {
                background: none;
                border: none;
                font-size: 1.2rem;
                cursor: pointer;
                color: #666;
                padding: 0;
                width: 20px;
                height: 20px;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .close-suggestions-btn:hover {
                color: #000;
            }

            .suggestions-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 6px;
            }

            .suggestion-btn {
                background: white;
                border: 1px solid #ddd;
                border-radius: 6px;
                padding: 8px;
                font-size: 0.8rem;
                cursor: pointer;
                transition: all 0.2s ease;
                text-align: center;
                color: #333;
                font-weight: 500;
            }

            .suggestion-btn:hover {
                background: #006600;
                color: white;
                border-color: #006600;
                transform: translateY(-2px);
                box-shadow: 0 2px 8px rgba(0, 102, 0, 0.2);
            }

            /* Input Area */
            .chatbot-input-area {
                display: flex;
                gap: 8px;
                padding: 12px;
                border-top: 1px solid #e0e0e0;
                background: white;
                border-radius: 0 0 12px 12px;
                align-items: center;
            }

            .chatbot-input {
                flex: 1;
                border: 1px solid #ddd;
                border-radius: 6px;
                padding: 10px 12px;
                font-size: 0.9rem;
                font-family: inherit;
                outline: none;
                transition: border-color 0.2s ease;
            }

            .chatbot-input:focus {
                border-color: #006600;
            }

            .chatbot-input::placeholder {
                color: #999;
            }

            .chatbot-btn-send {
                background: linear-gradient(135deg, #006600 0%, #009900 100%);
                color: white;
                border: none;
                border-radius: 6px;
                width: 40px;
                height: 40px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
                font-size: 1rem;
            }

            .chatbot-btn-send:hover {
                transform: scale(1.05);
                box-shadow: 0 2px 8px rgba(0, 102, 0, 0.3);
            }

            .chatbot-btn-send:active {
                transform: scale(0.98);
            }

            .chatbot-btn-send:disabled {
                opacity: 0.5;
                cursor: not-allowed;
            }

            /* Responsive Design */
            @media (max-width: 768px) {
                .chatbot-widget {
                    width: 90vw;
                    max-width: 400px;
                    height: 70vh;
                    max-height: 500px;
                }

                .chatbot-container {
                    bottom: 10px;
                    right: 10px;
                }

                .chatbot-toggle-btn {
                    width: 50px;
                    height: 50px;
                    font-size: 1.2rem;
                }
            }

            /* Error Message */
            .error-message {
                background: #fee;
                color: #c33;
                padding: 10px;
                border-radius: 6px;
                margin: 8px 0;
                font-size: 0.9rem;
                border-left: 4px solid #c33;
            }

            /* Success Message */
            .success-message {
                background: #efe;
                color: #060;
                padding: 10px;
                border-radius: 6px;
                margin: 8px 0;
                font-size: 0.9rem;
                border-left: 4px solid #060;
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        const toggleBtn = document.getElementById('chatbot-toggle');
        const closeBtn = document.getElementById('chatbot-close');
        const minimizeBtn = document.getElementById('chatbot-minimize');
        const sendBtn = document.getElementById('chatbot-send');
        const input = document.getElementById('chatbot-input');
        const iconBtn = document.getElementById('chatbot-icon-btn');
        const suggestionsToggle = document.getElementById('chatbot-suggestions-toggle');
        const closeSuggestionsBtn = document.getElementById('close-suggestions');

        toggleBtn.addEventListener('click', () => this.toggle());
        closeBtn.addEventListener('click', () => this.close());
        minimizeBtn.addEventListener('click', () => this.minimize());
        sendBtn.addEventListener('click', () => this.sendMessage());
        iconBtn.addEventListener('click', () => this.showChatbotInfo());
        suggestionsToggle.addEventListener('click', () => this.toggleSuggestions());
        closeSuggestionsBtn.addEventListener('click', () => this.hideSuggestions());
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Allow clicking suggestion questions
        document.addEventListener('click', (e) => {
            if (e.target.closest('.suggestion-btn')) {
                const question = e.target.closest('.suggestion-btn').textContent;
                document.getElementById('chatbot-input').value = question;
                this.sendMessage();
            }
        });
    }

    /**
     * Toggle chatbot visibility
     */
    toggle() {
        const widget = document.getElementById('chatbot-widget');
        const toggleBtn = document.getElementById('chatbot-toggle');

        if (widget.classList.contains('hidden')) {
            widget.classList.remove('hidden');
            this.isOpen = true;
            document.getElementById('chatbot-input').focus();
        } else {
            widget.classList.add('hidden');
            this.isOpen = false;
        }
    }

    /**
     * Close chatbot
     */
    close() {
        const widget = document.getElementById('chatbot-widget');
        const toggleBtn = document.getElementById('chatbot-toggle');
        widget.classList.add('hidden');
        this.isOpen = false;
    }

    /**
     * Minimize chatbot
     */
    minimize() {
        const widget = document.getElementById('chatbot-widget');
        widget.classList.toggle('hidden');
        this.isOpen = !this.isOpen;
    }

    /**
     * Load system data for context-aware responses
     */
    async loadSystemData() {
        try {
            const [projectsRes, transRes] = await Promise.all([
                fetch(`${this.apiBase}/projects`),
                fetch(`${this.apiBase}/transactions`)
            ]);

            if (projectsRes.ok) {
                this.systemData.projects = await projectsRes.json();
            }
            if (transRes.ok) {
                this.systemData.transactions = await transRes.json();
            }

            // Calculate stats
            this.systemData.stats = this.calculateStats();
            
            // Load suggested questions
            this.loadSuggestedQuestions();
            
            console.log('Chatbot data loaded:', this.systemData);
        } catch (error) {
            console.error('Error loading chatbot data:', error);
        }
    }

    /**
     * Load suggested questions based on system data
     */
    loadSuggestedQuestions() {
        const suggestions = [
            '📊 Show me all projects',
            '💰 What\'s our total budget?',
            '📈 Project completion rate',
            '💳 Transaction summary',
            '🎯 Budget breakdown by type',
            '📋 Active projects only',
            '⚠️ High-value projects',
            '📊 Financial trends',
            '💡 System recommendations',
            '🔍 Spending analysis',
            '📉 Budget vs. spending',
            '🎯 Project timeline analysis',
            '💼 Portfolio overview',
            '🔮 Financial forecast',
            '⚡ Quick insights',
            '🏆 Top performers'
        ];

        const grid = document.getElementById('suggestionsGrid');
        grid.innerHTML = suggestions.map(q => `
            <button class="suggestion-btn" title="${q}">
                ${q}
            </button>
        `).join('');
    }

    /**
     * Show chatbot information
     */
    showChatbotInfo() {
        this.addMessage(
            '🤖 **About Your Financial Assistant**\n\n' +
            'I\'m an AI-powered assistant with access to:\n' +
            '- **' + (this.systemData.projects?.length || 0) + ' Projects** with detailed budgets and timelines\n' +
            '- **' + (this.systemData.transactions?.length || 0) + ' Transactions** with spending patterns\n' +
            '- **Real-time Analytics** for financial insights\n' +
            '- **Predictive Models** for risk assessment\n\n' +
            'I can help with:\n' +
            '✓ Budget analysis and forecasting\n' +
            '✓ Project performance tracking\n' +
            '✓ Transaction and spending analysis\n' +
            '✓ Risk assessment and recommendations\n' +
            '✓ Financial trends and patterns\n\n' +
            'Click the 💡 icon for suggested questions!',
            'bot'
        );
    }

    /**
     * Toggle suggestions panel
     */
    toggleSuggestions() {
        const suggestionsPanel = document.getElementById('chatbot-suggestions');
        if (suggestionsPanel.classList.contains('hidden')) {
            suggestionsPanel.classList.remove('hidden');
        } else {
            suggestionsPanel.classList.add('hidden');
        }
    }

    /**
     * Hide suggestions panel
     */
    hideSuggestions() {
        document.getElementById('chatbot-suggestions').classList.add('hidden');
    }

    /**
     * Calculate statistics from system data
     */
    calculateStats() {
        const projects = this.systemData.projects;
        if (projects.length === 0) {
            return { totalProjects: 0, totalBudget: 0 };
        }

        return {
            totalProjects: projects.length,
            totalBudget: projects.reduce((sum, p) => sum + (p.budget || 0), 0),
            activeProjects: projects.filter(p => p.status === 'active').length,
            pendingProjects: projects.filter(p => p.status === 'pending').length,
            completedProjects: projects.filter(p => p.status === 'completed').length,
            averageBudget: projects.reduce((sum, p) => sum + (p.budget || 0), 0) / projects.length
        };
    }

    /**
     * Send a message
     */
    async sendMessage() {
        const input = document.getElementById('chatbot-input');
        const message = input.value.trim();

        if (!message) return;

        // Add user message to chat
        this.addMessage(message, 'user');
        input.value = '';

        // Show loading indicator
        this.showLoading();

        try {
            // Get bot response
            const response = await fetch(`${this.apiBase}/chatbot/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message,
                    context: {
                        projects: this.systemData.projects,
                        stats: this.systemData.stats
                    }
                })
            });

            this.removeLoading();

            if (response.ok) {
                const data = await response.json();
                this.addMessage(data.reply, 'bot');
            } else {
                this.addMessage('Sorry, I encountered an error processing your request. Please try again.', 'bot', 'error');
            }
        } catch (error) {
            this.removeLoading();
            console.error('Chatbot error:', error);
            this.addMessage('I encountered a connection error. Please check your internet and try again.', 'bot', 'error');
        }
    }

    /**
     * Add a message to the chat
     */
    addMessage(text, sender = 'user', type = 'normal') {
        const messagesDiv = document.getElementById('chatbot-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `chatbot-message chatbot-${sender}-message`;

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';

        if (type === 'error') {
            contentDiv.innerHTML = `<div class="error-message">${this.escapeHtml(text)}</div>`;
        } else if (type === 'success') {
            contentDiv.innerHTML = `<div class="success-message">${this.escapeHtml(text)}</div>`;
        } else {
            // Parse and format bot responses
            contentDiv.innerHTML = this.formatBotResponse(text);
        }

        messageDiv.appendChild(contentDiv);
        messagesDiv.appendChild(messageDiv);

        // Auto-scroll to latest message
        setTimeout(() => {
            messagesDiv.scrollTop = messagesDiv.scrollHeight;
        }, 0);
    }

    /**
     * Show loading indicator
     */
    showLoading() {
        const messagesDiv = document.getElementById('chatbot-messages');
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'chatbot-message chatbot-bot-message';
        loadingDiv.id = 'chatbot-loading-indicator';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.innerHTML = '<div class="chatbot-loading"><span></span><span></span><span></span></div>';

        loadingDiv.appendChild(contentDiv);
        messagesDiv.appendChild(loadingDiv);

        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    /**
     * Remove loading indicator
     */
    removeLoading() {
        const loadingIndicator = document.getElementById('chatbot-loading-indicator');
        if (loadingIndicator) {
            loadingIndicator.remove();
        }
    }

    /**
     * Format bot response with markdown-like syntax
     */
    formatBotResponse(text) {
        // Escape HTML
        let html = this.escapeHtml(text);

        // Convert **bold** to <strong>
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        // Convert *italic* to <em>
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

        // Convert [link](url) to <a href="url">link</a>
        html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>');

        // Convert line breaks
        html = html.replace(/\n/g, '<br>');

        // Wrap in paragraph
        return `<p>${html}</p>`;
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    /**
     * Refresh system data
     */
    async refresh() {
        await this.loadSystemData();
    }
}

// Initialize chatbot when page loads
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (!window.dashboardChatbot) {
            window.dashboardChatbot = new DashboardChatbot();
        }
    }, 1000);
});
