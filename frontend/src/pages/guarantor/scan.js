import React, { useState } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';

// Dynamically import QR Scanner component to avoid SSR issues
const QrReader = dynamic(() => import('react-qr-reader'), {
  ssr: false
});

const GuarantorScanScreen = () => {
  const router = useRouter();
  const [error, setError] = useState(null);
  const [scanning, setScanning] = useState(true);
  const [manualCode, setManualCode] = useState('');

  const handleScan = (data) => {
    if (data) {
      setScanning(false);
      router.push(`/guarantor/loan?code=${encodeURIComponent(data)}`);
    }
  };

  const handleError = (err) => {
    console.error('QR Scan Error:', err);
    setError('Failed to initialize camera. Please try manual entry.');
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualCode.trim()) {
      router.push(`/guarantor/loan?code=${encodeURIComponent(manualCode.trim())}`);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Scan Guarantor Code</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <div className="card p-4">
            <h2 className="text-lg font-semibold mb-4">Scan QR Code</h2>
            
            {scanning && (
              <div className="relative">
                <QrReader
                  delay={300}
                  onError={handleError}
                  onScan={handleScan}
                  style={{ width: '100%' }}
                  className="rounded overflow-hidden"
                />
                <div className="absolute inset-0 border-2 border-primary rounded"></div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
          </div>

          <div className="card p-4 mt-6">
            <h2 className="text-lg font-semibold mb-4">Enter Code Manually</h2>
            
            <form onSubmit={handleManualSubmit}>
              <div className="mb-4">
                <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-2">
                  Guarantor Code
                </label>
                <input
                  type="text"
                  id="code"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Enter the code provided by the borrower"
                  className="form-input w-full"
                />
              </div>

              <button
                type="submit"
                disabled={!manualCode.trim()}
                className="btn btn-primary w-full"
              >
                Submit Code
              </button>
            </form>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Instructions</h2>
          
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
                  1
                </div>
              </div>
              <div className="ml-4">
                <h3 className="font-medium">Scan QR Code</h3>
                <p className="text-gray-600">
                  Point your camera at the QR code provided by the borrower
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
                  2
                </div>
              </div>
              <div className="ml-4">
                <h3 className="font-medium">Review Loan Details</h3>
                <p className="text-gray-600">
                  Check the loan amount, terms, and your responsibilities as a guarantor
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
                  3
                </div>
              </div>
              <div className="ml-4">
                <h3 className="font-medium">Confirm Guarantee</h3>
                <p className="text-gray-600">
                  If you agree to the terms, confirm your guarantee to support the loan
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded">
            <h3 className="font-medium text-yellow-800 mb-2">Important Notice</h3>
            <p className="text-yellow-700 text-sm">
              As a guarantor, you'll be liable to repay a portion of the loan if the borrower defaults.
              Make sure you understand and accept this responsibility before proceeding.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuarantorScanScreen;