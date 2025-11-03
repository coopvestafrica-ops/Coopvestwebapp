// Dashboard specific functionality
class Dashboard {
    constructor() {
        this.initialized = false;
        this.init();
    }

    async init() {
        if (this.initialized) return;
        
        try {
            await this.loadUserData();
            await this.loadDashboardStats();
            await this.loadRecentTransactions();
            this.setupEventListeners();
            this.initialized = true;
        } catch (error) {
            console.error('Dashboard initialization error:', error);
            showNotification('Failed to load dashboard data', 'error');
        }
    }

    async loadUserData() {
        try {
            const user = await auth.getCurrentUser();
            this.updateUserInfo(user);
        } catch (error) {
            console.error('Error loading user data:', error);
            throw error;
        }
    }

    async loadDashboardStats() {
        try {
            const stats = await apiRequest('/members/stats');
            this.updateDashboardStats(stats);
        } catch (error) {
            console.error('Error loading dashboard stats:', error);
            throw error;
        }
    }

    async loadRecentTransactions() {
        try {
            const transactions = await apiRequest('/transactions?limit=5');
            this.updateTransactionsTable(transactions);
        } catch (error) {
            console.error('Error loading transactions:', error);
            throw error;
        }
    }

    updateUserInfo(user) {
        const userDropdown = document.getElementById('userDropdown');
        if (userDropdown) {
            userDropdown.innerHTML = `
                <button type="button" class="max-w-xs bg-white flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500" id="user-menu-button">
                    <span class="sr-only">Open user menu</span>
                    <span class="inline-flex items-center justify-center h-8 w-8 rounded-full bg-indigo-500">
                        <span class="text-sm font-medium leading-none text-white">${user.name.charAt(0)}</span>
                    </span>
                </button>
                <div class="hidden origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none" id="user-menu-dropdown">
                    <a href="/profile.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Your Profile</a>
                    <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" id="logoutButton">Sign out</a>
                </div>
            `;
            
            this.setupDropdownListener();
        }
    }

    updateDashboardStats(stats) {
        document.getElementById('totalBalance').textContent = formatCurrency(stats.totalSavings);
        document.getElementById('totalSavings').textContent = formatCurrency(stats.totalSavings);
        document.getElementById('activeLoans').textContent = formatCurrency(stats.activeLoanAmount);
    }

    updateTransactionsTable(transactions) {
        const tbody = document.querySelector('#transactionsTable tbody');
        if (!tbody) return;

        tbody.innerHTML = transactions.map(transaction => `
            <tr class="table-row-hover">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${formatDate(transaction.created_at)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${this.formatTransactionType(transaction.type)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm ${
                    transaction.type.includes('withdrawal') || transaction.type.includes('loan_payment')
                        ? 'text-red-600'
                        : 'text-green-600'
                }">
                    ${formatCurrency(transaction.amount)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                    <span class="status-badge ${
                        transaction.status === 'completed' ? 'status-success' :
                        transaction.status === 'pending' ? 'status-warning' :
                        'status-error'
                    }">
                        ${transaction.status}
                    </span>
                </td>
            </tr>
        `).join('');
    }

    formatTransactionType(type) {
        return type
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    setupEventListeners() {
        const logoutButton = document.getElementById('logoutButton');
        if (logoutButton) {
            logoutButton.addEventListener('click', async (e) => {
                e.preventDefault();
                try {
                    await auth.logout();
                    window.location.href = '/login.html';
                } catch (error) {
                    console.error('Logout error:', error);
                    showNotification('Failed to logout', 'error');
                }
            });
        }
    }

    setupDropdownListener() {
        const button = document.getElementById('user-menu-button');
        const dropdown = document.getElementById('user-menu-dropdown');
        
        if (button && dropdown) {
            button.addEventListener('click', () => {
                dropdown.classList.toggle('hidden');
            });

            document.addEventListener('click', (e) => {
                if (!button.contains(e.target) && !dropdown.contains(e.target)) {
                    dropdown.classList.add('hidden');
                }
            });
        }
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const dashboard = new Dashboard();
});