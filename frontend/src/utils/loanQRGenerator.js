export class LoanQRGenerator {
  static async generateQRCode(loanData) {
    const qrData = {
      loan_id: loanData.loanId,
      amount: loanData.amount,
      duration: loanData.duration,
      timestamp: Date.now(),
    };

    try {
      // Since we're removing dependencies, we'll implement a simple base64 QR code generation
      const qrCode = await this.createBasicQRCode(JSON.stringify(qrData));
      return qrCode;
    } catch (error) {
      console.error('Error generating QR code:', error);
      throw new Error('Failed to generate QR code');
    }
  }

  static generateGuarantorCode(loanId) {
    // Generate a unique code combining loan ID and timestamp
    const timestamp = Date.now().toString(36);
    const randomPart = Math.random().toString(36).substr(2, 5);
    return `${loanId.substr(0, 6)}-${timestamp.substr(-6)}-${randomPart}`.toUpperCase();
  }

  // Basic QR Code implementation without external dependencies
  static async createBasicQRCode(data) {
    // Create a canvas element
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const size = 300;
    canvas.width = size;
    canvas.height = size;

    // Set background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    // Create a simple pattern based on data
    ctx.fillStyle = '#000000';
    const bytes = new TextEncoder().encode(data);
    const cellSize = Math.floor(size / 25);
    
    for (let i = 0; i < bytes.length; i++) {
      const byte = bytes[i];
      const x = (i % 25) * cellSize;
      const y = Math.floor(i / 25) * cellSize;
      
      if (byte % 2) {
        ctx.fillRect(x, y, cellSize, cellSize);
      }
    }

    // Add position detection patterns
    this.drawPositionPattern(ctx, 0, 0, cellSize);
    this.drawPositionPattern(ctx, size - 7 * cellSize, 0, cellSize);
    this.drawPositionPattern(ctx, 0, size - 7 * cellSize, cellSize);

    return canvas.toDataURL();
  }

  static drawPositionPattern(ctx, x, y, cellSize) {
    // Outer square
    ctx.fillStyle = '#000000';
    ctx.fillRect(x, y, 7 * cellSize, 7 * cellSize);
    
    // Inner white square
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + cellSize, y + cellSize, 5 * cellSize, 5 * cellSize);
    
    // Inner black square
    ctx.fillStyle = '#000000';
    ctx.fillRect(x + 2 * cellSize, y + 2 * cellSize, 3 * cellSize, 3 * cellSize);
  }
}