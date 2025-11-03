import http from 'http';
import { URL } from 'url';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory data store (in production, you'd use a real database)
const db = {
  users: [],
  loans: [],
  savings: [],
  wallets: [],
  transactions: [],
  guarantors: [],
  referrals: []
};

// Load data from files on startup
async function loadData() {
  try {
    const dataDir = path.join(__dirname, '../data');
    await fs.mkdir(dataDir, { recursive: true });

    for (const collection of Object.keys(db)) {
      try {
        const data = await fs.readFile(
          path.join(dataDir, `${collection}.json`),
          'utf-8'
        );
        db[collection] = JSON.parse(data);
      } catch (err) {
        if (err.code === 'ENOENT') {
          // File doesn't exist yet, use empty array
          db[collection] = [];
          await saveCollection(collection);
        } else {
          throw err;
        }
      }
    }
  } catch (err) {
    console.error('Error loading data:', err);
  }
}

// Save collection to file
async function saveCollection(collection) {
  try {
    await fs.writeFile(
      path.join(__dirname, '../data', `${collection}.json`),
      JSON.stringify(db[collection], null, 2)
    );
  } catch (err) {
    console.error(`Error saving ${collection}:`, err);
  }
}

// Security utils
const security = {
  hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
    return `${salt}:${hash}`;
  },

  verifyPassword(password, stored) {
    const [salt, hash] = stored.split(':');
    const verify = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
    return hash === verify;
  },

  generateToken() {
    return crypto.randomBytes(32).toString('hex');
  },

  verifyToken(token) {
    const user = db.users.find(u => u.token === token);
    return user || null;
  }
};

// CORS middleware
function corsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
}

// Parse request body
async function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

// Route handlers
const routes = {
  async handleAuth(req, res, urlParts) {
    if (urlParts.pathname === '/api/auth/register' && req.method === 'POST') {
      const body = await parseBody(req);
      const { email, password, firstName, lastName, phone } = body;

      if (!email || !password || !firstName || !lastName || !phone) {
        res.statusCode = 400;
        return { error: 'Missing required fields' };
      }

      if (db.users.some(u => u.email === email)) {
        res.statusCode = 409;
        return { error: 'Email already registered' };
      }

      const user = {
        id: crypto.randomBytes(16).toString('hex'),
        email,
        password: security.hashPassword(password),
        firstName,
        lastName,
        phone,
        createdAt: new Date().toISOString()
      };

      db.users.push(user);
      await saveCollection('users');

      const { password: _, ...userWithoutPassword } = user;
      const token = security.generateToken();
      userWithoutPassword.token = token;

      return userWithoutPassword;
    }

    if (urlParts.pathname === '/api/auth/login' && req.method === 'POST') {
      const body = await parseBody(req);
      const { email, password } = body;

      const user = db.users.find(u => u.email === email);
      if (!user || !security.verifyPassword(password, user.password)) {
        res.statusCode = 401;
        return { error: 'Invalid credentials' };
      }

      const { password: _, ...userWithoutPassword } = user;
      const token = security.generateToken();
      userWithoutPassword.token = token;

      return userWithoutPassword;
    }

    res.statusCode = 404;
    return { error: 'Route not found' };
  },

  async handleLoans(req, res, urlParts, user) {
    if (!user) {
      res.statusCode = 401;
      return { error: 'Unauthorized' };
    }

    if (urlParts.pathname === '/api/loans' && req.method === 'GET') {
      const userLoans = db.loans.filter(loan => loan.userId === user.id);
      return {
        data: userLoans,
        meta: {
          totalCount: userLoans.length
        }
      };
    }

    if (urlParts.pathname === '/api/loans' && req.method === 'POST') {
      const body = await parseBody(req);
      const { amount, purpose, duration } = body;

      if (!amount || !purpose || !duration) {
        res.statusCode = 400;
        return { error: 'Missing required fields' };
      }

      const loan = {
        id: crypto.randomBytes(16).toString('hex'),
        userId: user.id,
        amount: parseFloat(amount),
        purpose,
        duration: parseInt(duration),
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      db.loans.push(loan);
      await saveCollection('loans');

      return loan;
    }

    const loanId = urlParts.pathname.match(/^\/api\/loans\/(.+)$/)?.[1];
    if (loanId && req.method === 'GET') {
      const loan = db.loans.find(l => l.id === loanId && l.userId === user.id);
      if (!loan) {
        res.statusCode = 404;
        return { error: 'Loan not found' };
      }
      return loan;
    }

    res.statusCode = 404;
    return { error: 'Route not found' };
  }
};

// Create and start server
const server = http.createServer(async (req, res) => {
  try {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
      corsHeaders(res);
      res.writeHead(204);
      res.end();
      return;
    }

    corsHeaders(res);
    res.setHeader('Content-Type', 'application/json');

    const urlParts = new URL(req.url, `http://${req.headers.host}`);
    let response;

    // Auth middleware
    let user = null;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      user = security.verifyToken(token);
    }

    // Route handling
    if (urlParts.pathname.startsWith('/api/auth/')) {
      response = await routes.handleAuth(req, res, urlParts);
    } else if (urlParts.pathname.startsWith('/api/loans')) {
      response = await routes.handleLoans(req, res, urlParts, user);
    } else {
      res.statusCode = 404;
      response = { error: 'Route not found' };
    }

    res.end(JSON.stringify(response));
  } catch (err) {
    console.error('Server error:', err);
    res.statusCode = 500;
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
});

const PORT = process.env.PORT || 5000;

// Load data and start server
loadData().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});