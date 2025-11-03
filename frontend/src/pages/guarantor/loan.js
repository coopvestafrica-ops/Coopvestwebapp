import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import GuarantorService from '../../services/guarantorService';
import GuarantorEligibilityCard from '../../components/guarantor/GuarantorEligibilityCard';
import { formatCurrency } from '../../utils/currency';

const GuarantorLoanScreen = () => {
  const router = useRouter();
  const { code } = router.query;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loanDetails, setLoanDetails] = useState(null);
  const [hasAgreed, setHasAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [eligibilityResult, setEligibilityResult] = useState(null);

  const guarantorService = GuarantorService.getInstance();

  useEffect(() => {
    if (code) {
      validateCode(code);
    }
  }, [code]);

  const validateCode = async (guarantorCode) => {
    try {
      setLoading(true);
      setError(null);
      const result = await guarantorService.validateGuarantorCode(guarantorCode);
      if (result.isValid) {
        setLoanDetails(result.loanDetails);
      } else {
        setError(result.message || 'Invalid guarantee code');
      }
    } catch (err) {
      setError(err.message || 'Failed to validate guarantee code');
    } finally {
      setLoading(false);
    }
  };

  const handleEligibilityChange = (result) => {
    setEligibilityResult(result);
  };

  const handleConfirmGuarantee = async () => {
    if (!hasAgreed || !loanDetails || !eligibilityResult?.isEligible) return;

    try {
      setIsSubmitting(true);
      await guarantorService.confirmGuarantee(loanDetails.id);
      router.push('/dashboard?tab=guarantees');
    } catch (err) {
      setError(err.message || 'Failed to confirm guarantee');
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <div className="bg-red-50 border border-red-200 rounded p-4">
          <h2 className="text-red-700 text-lg font-medium mb-2">Error</h2>
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="mt-4 text-red-600 hover:text-red-800 font-medium"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!loanDetails) return null;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Loan Guarantee Request</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <div className="card p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Loan Details</h2>
            
            <div className="space-y-4">
              <div>
                <p className="text-gray-600">Amount</p>
                <p className="text-xl font-bold">{formatCurrency(loanDetails.amount)}</p>
              </div>

              <div>
                <p className="text-gray-600">Tenure</p>
                <p className="font-medium">{loanDetails.tenureMonths} months</p>
              </div>

              <div>
                <p className="text-gray-600">Purpose</p>
                <p className="font-medium">{loanDetails.purpose}</p>
              </div>

              <div>
                <p className="text-gray-600">Monthly Repayment</p>
                <p className="font-medium">{formatCurrency(loanDetails.monthlyRepayment)}</p>
              </div>

              <div>
                <p className="text-gray-600">Guarantors</p>
                <p className="font-medium">{loanDetails.currentGuarantors}/3 Confirmed</p>
              </div>
            </div>
          </div>

          <GuarantorEligibilityCard
            service={guarantorService}
            memberId={loanDetails.memberId}
            onEligibilityChange={handleEligibilityChange}
          />
        </div>

        <div>
          <div className="card p-6 bg-red-50 border-red-200 mb-6">
            <h3 className="text-lg font-semibold text-red-700 mb-4">
              Important Information
            </h3>
            
            <div className="space-y-4 text-red-700">
              <p className="flex items-start">
                <i className="fas fa-exclamation-triangle mt-1 mr-2"></i>
                <span>
                  If the borrower defaults, you will be liable to repay up to{' '}
                  <strong>{formatCurrency(loanDetails.guaranteeAmount)}</strong>
                </span>
              </p>

              <p className="flex items-start">
                <i className="fas fa-exclamation-triangle mt-1 mr-2"></i>
                <span>
                  The amount will be automatically deducted from your account if the borrower defaults
                </span>
              </p>

              <p className="flex items-start">
                <i className="fas fa-exclamation-triangle mt-1 mr-2"></i>
                <span>
                  This guarantee cannot be revoked once the loan is approved
                </span>
              </p>
            </div>
          </div>

          <div className="card p-6">
            <div className="mb-4">
              <label className="flex items-start cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={hasAgreed}
                  onChange={(e) => setHasAgreed(e.target.checked)}
                />
                <span className="ml-2 text-sm">
                  I understand and agree to the terms of being a guarantor for this loan
                </span>
              </label>
            </div>

            <button
              onClick={handleConfirmGuarantee}
              disabled={!hasAgreed || !eligibilityResult?.isEligible || isSubmitting}
              className={`w-full btn ${
                hasAgreed && eligibilityResult?.isEligible
                  ? 'btn-primary'
                  : 'btn-disabled'
              }`}
            >
              {isSubmitting ? 'Confirming...' : 'Confirm Guarantee'}
            </button>

            <button
              onClick={() => router.push('/dashboard')}
              className="w-full mt-3 btn btn-outline"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuarantorLoanScreen;