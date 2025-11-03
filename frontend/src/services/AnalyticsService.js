import axios from 'axios';

class AnalyticsService {
  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL;
    this.axios = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  // Financial Overview
  async getFinancialOverview(userId, period = 'month') {
    try {
      const response = await this.axios.get(`/analytics/financial-overview`, {
        params: { userId, period }
      });
      return {
        totalBalance: response.data.totalBalance,
        totalSavings: response.data.totalSavings,
        totalInvestments: response.data.totalInvestments,
        totalContributions: response.data.totalContributions,
        changePercentages: response.data.changePercentages,
        pendingTransactions: response.data.pendingTransactions
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Transaction Analytics
  async getTransactionAnalytics(userId, params = {}) {
    try {
      const response = await this.axios.get(`/analytics/transactions`, {
        params: {
          userId,
          startDate: params.startDate,
          endDate: params.endDate,
          groupBy: params.groupBy || 'day'
        }
      });
      return {
        transactionVolume: response.data.volume,
        transactionValue: response.data.value,
        categoryBreakdown: response.data.categories,
        trends: response.data.trends
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Investment Performance
  async getInvestmentPerformance(userId, params = {}) {
    try {
      const response = await this.axios.get(`/analytics/investments`, {
        params: {
          userId,
          period: params.period || 'month',
          productType: params.productType
        }
      });
      return {
        totalInvested: response.data.totalInvested,
        currentValue: response.data.currentValue,
        returns: response.data.returns,
        roi: response.data.roi,
        productPerformance: response.data.productPerformance,
        historicalReturns: response.data.historicalReturns
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Savings Analytics
  async getSavingsAnalytics(userId, params = {}) {
    try {
      const response = await this.axios.get(`/analytics/savings`, {
        params: {
          userId,
          period: params.period || 'month'
        }
      });
      return {
        totalSaved: response.data.totalSaved,
        savingsGrowth: response.data.growth,
        goalProgress: response.data.goalProgress,
        savingsTrends: response.data.trends,
        projections: response.data.projections
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Contribution Analytics
  async getContributionAnalytics(userId, params = {}) {
    try {
      const response = await this.axios.get(`/analytics/contributions`, {
        params: {
          userId,
          period: params.period || 'month'
        }
      });
      return {
        totalContributions: response.data.total,
        contributionHistory: response.data.history,
        complianceRate: response.data.complianceRate,
        nextContribution: response.data.nextContribution
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Custom Reports
  async generateCustomReport(params = {}) {
    try {
      const response = await this.axios.post('/analytics/custom-report', params);
      return {
        reportId: response.data.reportId,
        reportUrl: response.data.reportUrl,
        metrics: response.data.metrics,
        charts: response.data.charts
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Data Export
  async exportData(params = {}) {
    try {
      const response = await this.axios.post('/analytics/export', params, {
        responseType: 'blob'
      });
      return {
        data: response.data,
        filename: \`analytics_export_\${new Date().toISOString()}\${params.format || '.xlsx'}\`
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Insights Generation
  async generateInsights(userId) {
    try {
      const response = await this.axios.get(`/analytics/insights`, {
        params: { userId }
      });
      return {
        savingsInsights: response.data.savings,
        investmentInsights: response.data.investments,
        spendingInsights: response.data.spending,
        recommendations: response.data.recommendations
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Performance Metrics
  async getPerformanceMetrics(userId, params = {}) {
    try {
      const response = await this.axios.get(`/analytics/performance`, {
        params: {
          userId,
          metrics: params.metrics,
          period: params.period
        }
      });
      return {
        metrics: response.data.metrics,
        benchmarks: response.data.benchmarks,
        trends: response.data.trends
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Error Handling
  _handleError(error) {
    if (error.response) {
      const { status, data } = error.response;
      return new Error(data.message || \`Analytics error: \${status}\`);
    } else if (error.request) {
      return new Error('No response from analytics server');
    } else {
      return new Error(error.message);
    }
  }
}

export const analyticsService = new AnalyticsService();