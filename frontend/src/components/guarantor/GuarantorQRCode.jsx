import React from 'react';
import QRCode from 'qrcode.react';

const GuarantorQRCode = ({ loanId, shareUrl, onDownload }) => {
  const handleDownload = () => {
    const canvas = document.getElementById('guarantor-qr-code');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `loan-${loanId}-guarantor-qr.png`;
      link.href = url;
      link.click();

      if (onDownload) {
        onDownload();
      }
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Loan Guarantee Request',
          text: 'Please scan this QR code to guarantee my loan',
          url: shareUrl
        });
      } else {
        // Fallback to clipboard
        await navigator.clipboard.writeText(shareUrl);
        alert('Share link copied to clipboard!');
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  return (
    <div className="card p-6">
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold mb-2">Scan to Guarantee</h3>
        <p className="text-gray-600">
          Have your guarantors scan this QR code to approve the loan
        </p>
      </div>

      <div className="flex justify-center mb-6">
        <div className="p-4 bg-white rounded-lg shadow-sm">
          <QRCode
            id="guarantor-qr-code"
            value={shareUrl}
            size={200}
            level="H"
            includeMargin={true}
            renderAs="canvas"
          />
        </div>
      </div>

      <div className="flex justify-center space-x-4">
        <button
          onClick={handleDownload}
          className="btn btn-outline-primary"
          title="Download QR Code"
        >
          <i className="fas fa-download mr-2"></i>
          Download
        </button>
        
        <button
          onClick={handleShare}
          className="btn btn-primary"
          title="Share QR Code"
        >
          <i className="fas fa-share-alt mr-2"></i>
          Share
        </button>
      </div>

      <div className="mt-4 text-center">
        <p className="text-sm text-gray-500">
          Or share this code: <span className="font-mono font-medium">{loanId}</span>
        </p>
      </div>
    </div>
  );
};

export default GuarantorQRCode;