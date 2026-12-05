
import { Router } from 'express';
import { z } from 'zod';
import db from '../db.js';
import { requireAuth, requireRole } from '../middleware.js';
import { audit } from '../audit.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

// Security lab is disabled in production.
router.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      message: 'Security lab is disabled in production.'
    });
  }
  next();
});

// SQL demonstration: execute only a safe, parameterized query.
router.post('/sql-demo', async (req, res, next) => {
  try {
    const parsed = z.object({
      search: z.string().max(150).default('')
    }).safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: 'Search must be 150 characters or fewer.'
      });
    }

    const search = parsed.data.search;

    const [rows] = await db.execute(
      `SELECT id, name, department, salary
       FROM attack_demo_employees
       WHERE name LIKE ?
       LIMIT 20`,
      [`%${search}%`]
    );

    const suspicious = /('|--|;|\/\*|\bOR\b|\bUNION\b)/i.test(search);

    await audit(req, {
      userId: req.user.id,
      eventType: 'sql_lab_test',
      outcome: suspicious ? 'warning' : 'success',
      details: {
        table: 'attack_demo_employees',
        parameterizedQueryUsed: true,
        suspiciousPatternDetected: suspicious,
        inputLength: search.length
      }
    });

    res.json({
      results: rows,
      suspiciousPatternDetected: suspicious,
      querySafety: 'Parameterized query',
      message: suspicious
        ? 'Potential SQL injection pattern detected. The input was handled safely.'
        : 'Search completed using a parameterized query.'
    });
  } catch (error) {
    next(error);
  }
});

// SQL injection attack simulation — safely handles suspicious input.
router.post('/sql-attack-simulation', async (req, res, next) => {
  try {
    const parsed = z.object({
      payload: z.string().max(150).default('')
    }).safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: 'Payload must be 150 characters or fewer.'
      });
    }

    const payload = parsed.data.payload;

    const suspicious =
      /('|--|;|\/\*|\bOR\b|\bUNION\b)/i.test(payload);

    // Always use a parameterized query. Never execute the payload as SQL.
    const [rows] = await db.execute(
      `SELECT id, name, department, salary
       FROM attack_demo_employees
       WHERE name LIKE ?
       LIMIT 20`,
      [`%${payload}%`]
    );

    await audit(req, {
      userId: req.user.id,
      eventType: 'sql_attack_simulation',
      outcome: suspicious ? 'warning' : 'success',
      details: {
        simulationOnly: true,
        parameterizedQueryUsed: true,
        suspiciousPatternDetected: suspicious,
        inputLength: payload.length
      }
    });

    return res.json({
      simulation: true,
      suspiciousPatternDetected: suspicious,
      querySafety: 'Parameterized query',
      results: rows,
      message: suspicious
        ? 'Suspicious SQL-like input detected. The input was handled safely.'
        : 'Input processed using a parameterized query.'
    });
  } catch (error) {
    next(error);
  }
});

// XSS demonstration: detect patterns without executing scripts.
router.post('/xss-demo', async (req, res, next) => {
  try {
    const parsed = z.object({
      input: z.string().max(1000)
    }).safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: 'Input must not exceed 1000 characters.'
      });
    }

    const input = parsed.data.input;

    const suspicious =
      /<\s*script\b|javascript\s*:|onerror\s*=|onload\s*=|<\s*iframe\b/i
        .test(input);

    await audit(req, {
      userId: req.user.id,
      eventType: 'xss_lab_test',
      outcome: suspicious ? 'warning' : 'success',
      details: {
        suspiciousPatternDetected: suspicious,
        inputLength: input.length
      }
    });

    res.json({
      detected: suspicious,
      message: suspicious
        ? 'Potential XSS pattern detected.'
        : 'No configured XSS pattern detected.',
      previewText: input,
      safeRendering: true
    });
  } catch (error) {
    next(error);
  }
});

// Generate synthetic brute-force events without attempting real logins.
router.post('/brute-force-demo', async (req, res, next) => {
  try {
    const parsed = z.object({
      attempts: z.number().int().min(3).max(10).default(5)
    }).safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: 'Attempts must be an integer between 3 and 10.'
      });
    }

    const attempts = parsed.data.attempts;

    for (let i = 1; i <= attempts; i++) {
      await audit(req, {
        userId: req.user.id,
        eventType: 'bruteforce_simulation',
        outcome: 'failure',
        details: {
          simulated: true,
          attempt: i,
          totalAttempts: attempts
        }
      });
    }

    res.json({
      message: 'Brute-force simulation completed.',
      simulatedAttempts: attempts,
      realLoginAttempts: 0
    });
  } catch (error) {
    next(error);
  }
});

export default router;
