import React from 'react';
import { formatCurrency } from '../../utils/currency';
import { LoanGuarantor } from '../../models/LoanGuarantor';

const GuarantorStatusCard = ({ guarantor, onRefresh, onRequestReplacement }) => {
  // Get status icon based on guarantor status
  const getStatusIcon = () => {
    switch (guarantor.status) {
      case LoanGuarantor.STATUS.APPROVED:
        return <i className="fas fa-check-circle text-green-500"></i>;
      case LoanGuarantor.STATUS.REVOKED:
        return <i className="fas fa-times-circle text-red-500"></i>;
      case LoanGuarantor.STATUS.DEFAULTED:
        return <i className="fas fa-exclamation-triangle text-red-500"></i>;
      default:
        return <i className="fas fa-clock text-yellow-500"></i>;
    }
  };

  return (
    <div className="card p-4 mb-4">
      <div className="flex justify-between items-start">
        <div>
          <h4 className="font-medium text-lg">{guarantor.fullName}</h4>
          <p className="text-gray-600 text-sm">ID: {guarantor.membershipId}</p>
        </div>
        
        <div className="flex items-center">
          {getStatusIcon()}
          <span className={`ml-2 text-sm font-medium ${
            guarantor.isApproved() ? 'text-green-600' :
            guarantor.isRevoked() ? 'text-red-600' :
            guarantor.isDefaulted() ? 'text-red-600' :
            'text-yellow-600'
          }`}>
            {guarantor.getStatusText()}
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-500">Guaranteed Amount</p>
          <p className="font-medium">{formatCurrency(guarantor.guaranteedAmount)}</p>
        </div>
        
        <div>
          <p className="text-sm text-gray-500">Guaranteed Date</p>
          <p className="font-medium">{guarantor.getTimeSinceGuaranteed()}</p>
        </div>

        {guarantor.metrics && (
          <>
            <div>
              <p className="text-sm text-gray-500">Risk Score</p>
              <div className="flex items-center">
                <div className="w-24 h-2 bg-gray-200 rounded overflow-hidden">
                  <div
                    className={`h-full ${
                      guarantor.metrics.riskScore <= 0.3 ? 'bg-green-500' :
                      guarantor.metrics.riskScore <= 0.7 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${guarantor.metrics.riskScore * 100}%` }}
                  ></div>
                </div>
                <span className="ml-2 text-sm">
                  {Math.round(guarantor.metrics.riskScore * 100)}%
                </span>
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-500">Active Guarantees</p>
              <p className="font-medium">{guarantor.metrics.activeGuarantees || 0}</p>
            </div>
          </>
        )}
      </div>

      {guarantor.isPending() && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
          <p className="text-sm text-yellow-700">
            Waiting for guarantor to approve the request.
          </p>
        </div>
      )}

      {guarantor.isDefaulted() && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
          <p className="text-sm text-red-700">
            This guarantor has defaulted on their guarantee obligation.
          </p>
        </div>
      )}

      <div className="mt-4 flex justify-end space-x-3">
        <button
          onClick={onRefresh}
          className="btn btn-outline-secondary btn-sm"
          title="Refresh guarantor status"
        >
          <i className="fas fa-sync-alt mr-1"></i>
          Refresh
        </button>

        {(guarantor.isPending() || guarantor.isRevoked()) && (
          <button
            onClick={() => onRequestReplacement(guarantor)}
            className="btn btn-outline-danger btn-sm"
            title="Request guarantor replacement"
          >
            <i className="fas fa-user-times mr-1"></i>
            Replace
          </button>
        )}
      </div>
    </div>
  );
};

export default GuarantorStatusCard;