import React, { useEffect, useState } from 'react';
import { GuarantorEligibilityResult } from '../../models/GuarantorEligibilityResult';

const EligibilityCriteriaIcon = ({ ismet }) => (
  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${
    ismet ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
  }`}>
    {ismet ? (
      <i className="fas fa-check text-sm"></i>
    ) : (
      <i className="fas fa-times text-sm"></i>
    )}
  </span>
);

const GuarantorEligibilityCard = ({ 
  service, 
  memberId, 
  onEligibilityChange 
}) => {
  const [eligibility, setEligibility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkEligibility();
  }, [memberId]);

  const checkEligibility = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await service.checkEligibility(memberId);
      setEligibility(result);
      if (onEligibilityChange) {
        onEligibilityChange(result);
      }
    } catch (err) {
      setError(err.message || 'Failed to check eligibility');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card p-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-4 border-red-200 bg-red-50">
        <p className="text-red-600">{error}</p>
        <button 
          onClick={checkEligibility}
          className="mt-2 text-red-600 hover:text-red-800 text-sm font-medium"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!eligibility) return null;

  return (
    <div className={`card p-4 ${
      eligibility.isEligible ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
    }`}>
      <div className="flex items-center mb-4">
        <EligibilityCriteriaIcon ismet={eligibility.isEligible} />
        <h3 className={`ml-2 font-medium ${
          eligibility.isEligible ? 'text-green-700' : 'text-red-700'
        }`}>
          {eligibility.getEligibilityMessage()}
        </h3>
      </div>

      <div className="space-y-3">
        <div className="flex items-center">
          <EligibilityCriteriaIcon ismet={eligibility.hasValidMembership()} />
          <span className="ml-2">Valid Membership</span>
        </div>
        
        <div className="flex items-center">
          <EligibilityCriteriaIcon ismet={eligibility.meetsMinimumSavings()} />
          <span className="ml-2">Minimum Savings Requirement</span>
        </div>
        
        <div className="flex items-center">
          <EligibilityCriteriaIcon ismet={!eligibility.hasActiveLoans()} />
          <span className="ml-2">No Active Loans</span>
        </div>
        
        <div className="flex items-center">
          <EligibilityCriteriaIcon ismet={!eligibility.exceedsGuaranteeLimit()} />
          <span className="ml-2">Within Guarantee Limit</span>
        </div>
      </div>

      {eligibility.reasons.length > 0 && !eligibility.isEligible && (
        <div className="mt-4 p-3 bg-white rounded border border-red-200">
          <h4 className="text-sm font-medium text-red-700 mb-2">Why you're not eligible:</h4>
          <ul className="list-disc pl-5 space-y-1">
            {eligibility.reasons.map((reason, index) => (
              <li key={index} className="text-sm text-red-600">{reason}</li>
            ))}
          </ul>
        </div>
      )}

      <button 
        onClick={checkEligibility} 
        className="mt-4 text-sm font-medium text-gray-600 hover:text-gray-800"
      >
        Refresh Status
      </button>
    </div>
  );
};

export default GuarantorEligibilityCard;