import React, { useState, useEffect } from 'react';
import GuarantorService from '../../services/guarantorService';
import GuarantorStatusCard from '../../components/guarantor/GuarantorStatusCard';
import { formatCurrency } from '../../utils/currency';

const GuaranteeStats = ({ stats }) => {
  const items = [
    {
      label: 'Active Guarantees',
      value: stats.activeGuarantees,
      color: 'blue'
    },
    {
      label: 'Total Guaranteed',
      value: formatCurrency(stats.totalGuaranteedAmount),
      color: 'green'
    },
    {
      label: 'Available Limit',
      value: formatCurrency(stats.availableLimit),
      color: 'purple'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {items.map((item) => (
        <div key={item.label} className="card p-4">
          <p className={`text-${item.color}-600 text-sm font-medium`}>
            {item.label}
          </p>
          <p className="text-2xl font-bold mt-1">{item.value}</p>
        </div>
      ))}
    </div>
  );
};

const MyGuaranteesScreen = () => {
  const [guarantees, setGuarantees] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: 'active',
    page: 1,
    limit: 10
  });

  const guarantorService = GuarantorService.getInstance();

  const loadGuarantees = async () => {
    try {
      setLoading(true);
      const [guaranteesData, statsData] = await Promise.all([
        guarantorService.getMyGuarantees(filters),
        guarantorService.getGuaranteeStats()
      ]);
      setGuarantees(guaranteesData.guarantees);
      setStats(statsData);
    } catch (err) {
      setError(err.message || 'Failed to load guarantees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGuarantees();
  }, [filters]);

  const handleStatusFilterChange = (status) => {
    setFilters(prev => ({ ...prev, status, page: 1 }));
  };

  const handleRefreshGuarantor = async (guarantorId) => {
    try {
      await loadGuarantees();
    } catch (err) {
      console.error('Error refreshing guarantor:', err);
    }
  };

  const handleRequestReplacement = async (guarantor) => {
    if (!confirm('Are you sure you want to request a replacement for this guarantor?')) {
      return;
    }

    try {
      await guarantorService.requestReplacement(
        guarantor.loanId,
        guarantor.id,
        'Replacement requested by borrower'
      );
      await loadGuarantees();
    } catch (err) {
      alert(err.message || 'Failed to request replacement');
    }
  };

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <div className="bg-red-50 border border-red-200 rounded p-4">
          <p className="text-red-600">{error}</p>
          <button
            onClick={loadGuarantees}
            className="mt-2 text-red-600 hover:text-red-800 font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">My Guarantees</h1>

      {stats && <GuaranteeStats stats={stats} />}

      <div className="mb-6">
        <div className="flex space-x-4">
          {['all', 'active', 'pending', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => handleStatusFilterChange(status)}
              className={`px-4 py-2 rounded-full ${
                filters.status === status
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card p-4 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : guarantees.length === 0 ? (
        <div className="card p-6 text-center">
          <p className="text-gray-500">No guarantees found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {guarantees.map((guarantor) => (
            <GuarantorStatusCard
              key={guarantor.id}
              guarantor={guarantor}
              onRefresh={() => handleRefreshGuarantor(guarantor.id)}
              onRequestReplacement={handleRequestReplacement}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyGuaranteesScreen;