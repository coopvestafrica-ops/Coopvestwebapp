class AnalyticsUtils {
  // Format currency amounts
  static formatCurrency(amount, currency = 'NGN') {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency
    }).format(amount);
  }

  // Format percentage values
  static formatPercentage(value, decimals = 2) {
    return \`\${value.toFixed(decimals)}%\`;
  }

  // Format date ranges for charts
  static formatDateRange(dates, format = 'day') {
    return dates.map(date => {
      const d = new Date(date);
      switch (format) {
        case 'month':
          return d.toLocaleString('default', { month: 'short' });
        case 'year':
          return d.getFullYear().toString();
        case 'week':
          return \`Week \${this.getWeekNumber(d)}\`;
        default:
          return d.toLocaleDateString();
      }
    });
  }

  // Get week number for date
  static getWeekNumber(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    const yearStart = new Date(d.getFullYear(), 0, 1);
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  }

  // Calculate growth rate
  static calculateGrowthRate(current, previous) {
    if (!previous) return 0;
    return ((current - previous) / previous) * 100;
  }

  // Format chart data for various chart types
  static formatChartData(data, type) {
    switch (type) {
      case 'line':
        return {
          labels: data.labels,
          datasets: [{
            data: data.values,
            fill: false,
            borderColor: 'rgb(75, 192, 192)',
            tension: 0.1
          }]
        };

      case 'bar':
        return {
          labels: data.labels,
          datasets: [{
            data: data.values,
            backgroundColor: 'rgba(54, 162, 235, 0.5)',
            borderColor: 'rgb(54, 162, 235)',
            borderWidth: 1
          }]
        };

      case 'pie':
        return {
          labels: data.labels,
          datasets: [{
            data: data.values,
            backgroundColor: [
              'rgba(255, 99, 132, 0.5)',
              'rgba(54, 162, 235, 0.5)',
              'rgba(255, 206, 86, 0.5)',
              'rgba(75, 192, 192, 0.5)',
              'rgba(153, 102, 255, 0.5)'
            ],
            borderColor: [
              'rgba(255, 99, 132, 1)',
              'rgba(54, 162, 235, 1)',
              'rgba(255, 206, 86, 1)',
              'rgba(75, 192, 192, 1)',
              'rgba(153, 102, 255, 1)'
            ],
            borderWidth: 1
          }]
        };

      case 'doughnut':
        return {
          labels: data.labels,
          datasets: [{
            data: data.values,
            backgroundColor: [
              'rgba(255, 99, 132, 0.5)',
              'rgba(54, 162, 235, 0.5)',
              'rgba(255, 206, 86, 0.5)',
              'rgba(75, 192, 192, 0.5)',
              'rgba(153, 102, 255, 0.5)'
            ],
            borderColor: [
              'rgba(255, 99, 132, 1)',
              'rgba(54, 162, 235, 1)',
              'rgba(255, 206, 86, 1)',
              'rgba(75, 192, 192, 1)',
              'rgba(153, 102, 255, 1)'
            ],
            borderWidth: 1
          }]
        };

      default:
        return data;
    }
  }

  // Generate chart options
  static getChartOptions(type, customOptions = {}) {
    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        },
        tooltip: {
          mode: 'index',
          intersect: false
        }
      }
    };

    switch (type) {
      case 'line':
        return {
          ...baseOptions,
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function(value) {
                  return AnalyticsUtils.formatCurrency(value);
                }
              }
            }
          },
          ...customOptions
        };

      case 'bar':
        return {
          ...baseOptions,
          scales: {
            y: {
              beginAtZero: true
            }
          },
          ...customOptions
        };

      case 'pie':
      case 'doughnut':
        return {
          ...baseOptions,
          cutout: type === 'doughnut' ? '70%' : 0,
          ...customOptions
        };

      default:
        return {
          ...baseOptions,
          ...customOptions
        };
    }
  }

  // Calculate moving average
  static calculateMovingAverage(data, period = 7) {
    return data.map((value, index, array) => {
      const start = Math.max(0, index - period + 1);
      const values = array.slice(start, index + 1);
      return values.reduce((sum, num) => sum + num, 0) / values.length;
    });
  }

  // Generate color scale for heat maps
  static generateColorScale(value, min, max) {
    const percentage = (value - min) / (max - min);
    const hue = ((1 - percentage) * 120).toString(10);
    return \`hsl(\${hue}, 70%, 50%)\`;
  }

  // Format duration
  static formatDuration(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return \`\${days}d\`;
    if (hours > 0) return \`\${hours}h\`;
    if (minutes > 0) return \`\${minutes}m\`;
    return \`\${seconds}s\`;
  }

  // Calculate compound interest
  static calculateCompoundInterest(principal, rate, time, frequency = 12) {
    return principal * Math.pow(1 + (rate / 100) / frequency, frequency * time);
  }

  // Generate trend indicators
  static getTrendIndicator(current, previous) {
    const percentage = this.calculateGrowthRate(current, previous);
    return {
      direction: percentage > 0 ? 'up' : percentage < 0 ? 'down' : 'neutral',
      percentage: Math.abs(percentage),
      color: percentage > 0 ? '#52c41a' : percentage < 0 ? '#f5222d' : '#faad14'
    };
  }
}

export default AnalyticsUtils;