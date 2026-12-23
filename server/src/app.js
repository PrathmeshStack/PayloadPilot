import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import dns from 'node:dns/promises';
import net from 'node:net';
import ipaddr from 'ipaddr.js';
import axios from 'axios';

import {
  User,
  Project,
  Payload,
  SavedSchema,
  Comparison,
  APIHistory,
  Validation
} from './models/index.js';

import {
  schemaOf,
  validate,
  compare,
  inspect,
  toTypes,
  analyze
} from './core.js';

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'
}));

app.use(express.json({ limit: '1mb' }));

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: 'draft-8',
  legacyHeaders: false
}));

const wrap = fn => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const auth = (req, res, next) => {
  try {
    const header = req.headers.authorization || '';

    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Authentication required'
      });
    }

    const token = header.slice(7);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded.sub;

    next();
  } catch {
    return res.status(401).json({
      message: 'Invalid or expired authentication token'
    });
  }
};

const createToken = user => jwt.sign(
  { sub: user.id },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

const httpError = (message, status = 400) =>
  Object.assign(new Error(message), { status });

// --------------------------------------------------
// HEALTH
// --------------------------------------------------

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    application: 'PayloadPilot',
    database: mongoose.connection.readyState === 1
      ? 'connected'
      : 'disconnected'
  });
});

// --------------------------------------------------
// AUTHENTICATION
// --------------------------------------------------

app.post('/api/auth/register', wrap(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = req.body.password;

  if (
    !name ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    typeof password !== 'string' ||
    password.length < 8
  ) {
    throw httpError(
      'Valid name, email and password (8+ characters) required',
      400
    );
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw httpError(
      'An account with this email already exists',
      409
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email,
    password: hashedPassword
  });

  res.status(201).json({
    token: createToken(user),
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
}));

app.post('/api/auth/login', wrap(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = req.body.password;

  if (!email || typeof password !== 'string') {
    throw httpError('Email and password are required', 400);
  }

  const user = await User.findOne({ email }).select('+password');

  if (
    !user ||
    !user.password ||
    !await bcrypt.compare(password, user.password)
  ) {
    throw httpError('Invalid email or password', 401);
  }

  res.json({
    token: createToken(user),
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
}));

// All routes below this point require authentication.
app.use('/api', auth);

// --------------------------------------------------
// CURRENT USER
// --------------------------------------------------

app.get('/api/auth/me', wrap(async (req, res) => {
  const user = await User.findById(req.user);

  if (!user) {
    throw httpError('User not found', 404);
  }

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
}));

// --------------------------------------------------
// GENERIC CRUD ROUTES
// --------------------------------------------------

function crud(path, Model, fields) {
  app.get(`/api/${path}`, wrap(async (req, res) => {
    const records = await Model.find({
      userId: req.user
    })
      .sort({ updatedAt: -1 })
      .limit(100);

    res.json({ data: records });
  }));

  app.post(`/api/${path}`, wrap(async (req, res) => {
    const values = {};

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        values[field] = req.body[field];
      }
    }

    const record = await Model.create({
      userId: req.user,
      ...values
    });

    res.status(201).json({
      data: record
    });
  }));

  app.put(`/api/${path}/:id`, wrap(async (req, res) => {
    const values = {};

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        values[field] = req.body[field];
      }
    }

    const record = await Model.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user
      },
      values,
      {
        new: true,
        runValidators: true
      }
    );

    if (!record) {
      throw httpError('Record not found', 404);
    }

    res.json({ data: record });
  }));

  app.delete(`/api/${path}/:id`, wrap(async (req, res) => {
    const record = await Model.findOneAndDelete({
      _id: req.params.id,
      userId: req.user
    });

    if (!record) {
      throw httpError('Record not found', 404);
    }

    res.json({ success: true });
  }));
}

crud('projects', Project, [
  'name',
  'description'
]);

crud('payloads', Payload, [
  'name',
  'description',
  'content',
  'tags',
  'projectId'
]);

crud('schemas', SavedSchema, [
  'name',
  'schemaContent'
]);

// --------------------------------------------------
// SCHEMA GENERATION
// --------------------------------------------------

app.post('/api/schemas/generate', wrap(async (req, res) => {
  if (req.body.sample === undefined) {
    throw httpError('Sample JSON is required');
  }

  const result = schemaOf(req.body.sample);

  res.json({
    data: result
  });
}));

// --------------------------------------------------
// SCHEMA VALIDATION
// --------------------------------------------------

app.post('/api/schemas/validate', wrap(async (req, res) => {
  if (
    req.body.payload === undefined ||
    req.body.schema === undefined
  ) {
    throw httpError('Payload and schema are required');
  }

  const result = validate(
    req.body.payload,
    req.body.schema
  );

  await Validation.create({
    userId: req.user,
    errorCount: result.errors.length
  });

  res.json({
    data: result
  });
}));

// --------------------------------------------------
// PAYLOAD COMPARISON
// --------------------------------------------------

app.post('/api/compare', wrap(async (req, res) => {
  if (
    req.body.left === undefined ||
    req.body.right === undefined
  ) {
    throw httpError('Both payloads are required');
  }

  const result = compare(
    req.body.left,
    req.body.right
  );

  const record = await Comparison.create({
    userId: req.user,
    originalPayload: req.body.left,
    comparedPayload: req.body.right,
    ...result
  });

  res.json({
    data: {
      ...result,
      id: record.id
    }
  });
}));

app.get('/api/comparisons', wrap(async (req, res) => {
  const records = await Comparison.find({
    userId: req.user
  })
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({
    data: records
  });
}));

// --------------------------------------------------
// PAYLOAD INTELLIGENCE
// --------------------------------------------------

app.post('/api/intelligence/analyze', wrap(async (req, res) => {
  const { samples } = req.body;

  if (!Array.isArray(samples) || samples.length === 0) {
    throw httpError('Provide a non-empty samples array');
  }

  const result = analyze(samples);

  res.json({
    data: {
      issues: result
    }
  });
}));

// --------------------------------------------------
// TYPE GENERATOR
// --------------------------------------------------

app.post('/api/types/generate', wrap(async (req, res) => {
  if (req.body.sample === undefined) {
    throw httpError('Sample JSON is required');
  }

  const code = await toTypes(
    req.body.sample,
    req.body.rootName || 'Root'
  );

  res.json({
    data: {
      code
    }
  });
}));

// --------------------------------------------------
// ANALYTICS DASHBOARD
// --------------------------------------------------

app.get('/api/analytics/dashboard', wrap(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user);

  const [
    totalPayloads,
    totalComparisons,
    validationStats,
    totalRequests,
    recentPayloads,
    recentRequests
  ] = await Promise.all([
    Payload.countDocuments({ userId }),

    Comparison.countDocuments({ userId }),

    Validation.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: null,
          total: { $sum: '$errorCount' }
        }
      }
    ]),

    APIHistory.countDocuments({ userId }),

    Payload.find(
      { userId },
      { name: 1, description: 1, createdAt: 1 }
    )
      .sort({ createdAt: -1 })
      .limit(5),

    APIHistory.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5)
  ]);

  res.json({
    data: {
      stats: {
        totalPayloads,
        totalComparisons,
        validationErrors: validationStats[0]?.total || 0,
        apiRequests: totalRequests
      },
      recentPayloads,
      recentRequests
    }
  });
}));

app.get('/api/analytics/payloads', wrap(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user);

  const records = await Payload.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$createdAt'
          }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  res.json({
    data: records
  });
}));

// --------------------------------------------------
// SAFE URL VALIDATION FOR API TESTER
// --------------------------------------------------

async function safeUrl(raw) {
  let url;

  try {
    url = new URL(raw);
  } catch {
    throw httpError('Invalid URL');
  }

  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    throw httpError(
      'Only credential-free HTTP(S) URLs are allowed'
    );
  }

  const hostname = url.hostname
    .replace(/^\[|\]$/g, '')
    .toLowerCase();

  if (
    hostname === 'localhost' ||
    hostname === 'metadata.google.internal' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.localhost')
  ) {
    throw httpError('Local destinations are blocked');
  }

  let addresses;

  if (net.isIP(hostname)) {
    addresses = [{ address: hostname }];
  } else {
    addresses = await dns.lookup(hostname, {
      all: true,
      verbatim: true
    }).catch(() => []);
  }

  if (!addresses.length) {
    throw httpError('Could not resolve destination hostname');
  }

  for (const item of addresses) {
    let parsed;

    try {
      parsed = ipaddr.parse(item.address);
    } catch {
      throw httpError('Invalid destination IP address');
    }

    if (parsed.range() !== 'unicast') {
      throw httpError('Private or reserved destinations are blocked');
    }
  }

  return url;
}

// --------------------------------------------------
// API TESTER
// --------------------------------------------------

app.post('/api/api-tester/execute', wrap(async (req, res) => {
  let {
    url,
    method = 'GET',
    headers = {},
    params = {},
    body
  } = req.body;

  if (!url) {
    throw httpError('Request URL is required');
  }

  method = String(method).toUpperCase();

  if (!['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    throw httpError('Unsupported HTTP method');
  }

  if (
    !headers ||
    typeof headers !== 'object' ||
    Array.isArray(headers) ||
    !params ||
    typeof params !== 'object' ||
    Array.isArray(params)
  ) {
    throw httpError('Headers and parameters must be objects');
  }

  let target = await safeUrl(url);

  const started = Date.now();
  let result = null;

  for (let attempt = 0; attempt < 4; attempt++) {
    // Validate again before every outbound request.
    await safeUrl(target.href);

    const safeHeaders = {};

    for (const [key, value] of Object.entries(headers)) {
      if (
        typeof value === 'string' &&
        !/^(host|cookie|authorization|proxy-authorization|connection|content-length)$/i.test(key)
      ) {
        safeHeaders[key] = value.slice(0, 1500);
      }
    }

    const response = await axios({
      url: target.href,
      method,
      headers: safeHeaders,
      params,
      data: body,
      timeout: 10000,
      maxRedirects: 0,
      maxContentLength: 1024 * 1024,
      maxBodyLength: 1024 * 1024,
      proxy: false,
      responseType: 'text',
      transformResponse: [data => data],
      validateStatus: () => true
    }).catch(error => {
      throw Object.assign(
        new Error(
          error.code === 'ECONNABORTED'
            ? 'Request timed out'
            : 'Outbound request failed'
        ),
        { status: 502 }
      );
    });

    const redirectCodes = [301, 302, 303, 307, 308];

    if (
      redirectCodes.includes(response.status) &&
      response.headers.location
    ) {
      if (attempt === 3) {
        throw httpError('Too many redirects');
      }

      target = new URL(response.headers.location, target);

      if (response.status === 303) {
        method = 'GET';
        body = undefined;
      }

      continue;
    }

    let responseData = response.data;

    try {
      responseData = JSON.parse(responseData);
    } catch {
      // Keep plain text response.
    }

    result = {
      status: response.status,
      headers: response.headers,
      time: Date.now() - started,
      data: responseData,
      raw: typeof response.data === 'string'
        ? response.data.slice(0, 100000)
        : response.data
    };

    break;
  }

  await APIHistory.create({
    userId: req.user,
    method,
    url: target.href,
    statusCode: result?.status,
    responseTime: result?.time,
    success: (result?.status || 500) < 400
  });

  res.json({
    data: result
  });
}));

// --------------------------------------------------
// API TESTER HISTORY
// --------------------------------------------------

app.get('/api/api-tester/history', wrap(async (req, res) => {
  const records = await APIHistory.find({
    userId: req.user
  })
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({
    data: records
  });
}));

// --------------------------------------------------
// 404 HANDLER
// --------------------------------------------------

app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// --------------------------------------------------
// GLOBAL ERROR HANDLER
// --------------------------------------------------

app.use((error, req, res, next) => {
  console.error(error);

  const status = error.status || 500;

  res.status(status).json({
    message: status >= 500
      ? 'Internal server error'
      : error.message
  });
});

export default app;