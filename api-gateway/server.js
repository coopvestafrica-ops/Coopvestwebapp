const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
require('dotenv').config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
    windowMs: process.env.RATE_LIMIT_WINDOW_MS || 900000, // 15 minutes
    max: process.env.RATE_LIMIT_MAX_REQUESTS || 100
});
app.use(limiter);

// Proxy configuration
const memberServiceProxy = createProxyMiddleware({
    target: process.env.MEMBER_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
        '^/api/members': '/api/v1'
    }
});

const loanServiceProxy = createProxyMiddleware({
    target: process.env.LOAN_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
        '^/api/loans': '/api/v1/loans'
    }
});

const reportServiceProxy = createProxyMiddleware({
    target: process.env.REPORT_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
        '^/api/reports': '/api/v1/reports'
    }
});

// Routes
app.use('/api/members', memberServiceProxy);
app.use('/api/loans', loanServiceProxy);
app.use('/api/reports', reportServiceProxy);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'healthy', message: 'API Gateway is running' });
});

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        status: 'error',
        message: 'Something broke!'
    });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`API Gateway is running on port ${PORT}`);
});