import { Router, Request, Response } from 'express';
import db, { logAuditTrail } from '../db';
import { authenticate } from '../middleware/auth';

const router = Router();

// Simulated SCADA Equipment Assets
const SENSORS = [
  { id: 'AST-001', name: 'Tablet Compression Machine', parameter: 'Compression Force', min: 10, max: 25, uom: 'kN', normalMax: 22.0 },
  { id: 'AST-002', name: 'HPLC System', parameter: 'Column Pressure', min: 100, max: 220, uom: 'bar', normalMax: 200.0 },
  { id: 'AST-003', name: 'Cold Storage Room #1', parameter: 'Storage Temperature', min: 1.0, max: 10.0, uom: '°C', normalMax: 8.0 },
  { id: 'AST-004', name: 'Fluid Bed Dryer', parameter: 'Air Flow Velocity', min: 1.5, max: 4.5, uom: 'm/s', normalMax: 4.0 },
];

/**
 * SSE Live Equipment Telemetry Stream
 * GET /api/v1/telemetry/stream
 */
router.get('/stream', (req: Request, res: Response): void => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  const sendEvent = (event: string, data: any) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  sendEvent('connected', { message: 'Real-Time SCADA/IoT Telemetry Stream Active', timestamp: new Date().toISOString() });

  const interval = setInterval(() => {
    const sensor = SENSORS[Math.floor(Math.random() * SENSORS.length)];
    // Generate random value (with 15% probability of threshold breach)
    const isBreachTrigger = Math.random() < 0.15;
    let value: number;
    if (isBreachTrigger) {
      value = +(sensor.normalMax + Math.random() * 3.5).toFixed(2);
    } else {
      value = +(sensor.min + Math.random() * (sensor.normalMax - sensor.min)).toFixed(2);
    }

    const isBreach = value > sensor.normalMax;
    const status = isBreach ? 'BREACH_CRITICAL' : 'NORMAL';

    // Store in telemetry_logs
    try {
      db.prepare(`
        INSERT INTO telemetry_logs (asset_id, asset_name, parameter, value, uom, status, is_breach)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(sensor.id, sensor.name, sensor.parameter, value, uomToString(sensor.uom), status, isBreach ? 1 : 0);
    } catch (err) {
      console.error('[Telemetry Log Error]', err);
    }

    let autoDeviation = null;

    // Auto-generate Deviation if threshold breach occurred
    if (isBreach) {
      const devNum = `DEV-SCADA-${Date.now().toString().slice(-5)}`;
      const title = `SCADA Auto-Trigger: ${sensor.name} ${sensor.parameter} Excursion`;
      const description = `Automated telemetry breach detected on asset ${sensor.id} (${sensor.name}). Measured ${sensor.parameter} was ${value} ${sensor.uom} exceeding max limit of ${sensor.normalMax} ${sensor.uom}.`;
      
      try {
        const result = db.prepare(`
          INSERT INTO deviations (organization_id, site_id, deviation_number, title, description, severity, status, reported_by_name)
          VALUES (1, 1, ?, ?, ?, 'Critical', 'Open', 'SCADA IoT Telemetry Sentinel')
        `).run(devNum, title, description);

        autoDeviation = {
          id: result.lastInsertRowid,
          deviation_number: devNum,
          title,
          severity: 'Critical'
        };

        logAuditTrail(null, 'scada.sentinel@qms.com', 'AUTO_DEVIATION_CREATED', 'Deviations', result.lastInsertRowid, {
          trigger_source: 'SCADA_IOT_SENSOR',
          asset_id: sensor.id,
          measured_value: value,
          limit: sensor.normalMax
        });
      } catch (e) {
        console.error('[Auto Deviation Creation Error]', e);
      }
    }

    sendEvent('telemetry', {
      asset_id: sensor.id,
      asset_name: sensor.name,
      parameter: sensor.parameter,
      value,
      uom: sensor.uom,
      status,
      is_breach: isBreach,
      timestamp: new Date().toISOString(),
      auto_deviation: autoDeviation
    });
  }, 2500);

  req.on('close', () => {
    clearInterval(interval);
  });
});

function uomToString(uom: string) {
  return uom;
}

/**
 * GET /api/v1/telemetry/logs
 */
router.get('/logs', authenticate, (_req: Request, res: Response): void => {
  const logs = db.prepare(`
    SELECT * FROM telemetry_logs ORDER BY id DESC LIMIT 50
  `).all();
  res.json({ total: logs.length, items: logs });
});

export default router;
