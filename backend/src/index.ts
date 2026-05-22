import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import expressPath from 'path';
import { config } from './config';

// Routers
import authRouter from './routers/auth.router';
import usersRouter from './routers/users.router';
import rolesRouter from './routers/roles.router';
import organizationsRouter from './routers/organizations.router';
import sitesRouter from './routers/sites.router';
import departmentsRouter from './routers/departments.router';
import locationsRouter from './routers/locations.router';
import materialsRouter from './routers/materials.router';
import assetsRouter from './routers/assets.router';
import processesRouter from './routers/processes.router';
import deviationsRouter from './routers/deviations.router';
import capasRouter from './routers/capas.router';
import auditsRouter from './routers/audits.router';
import complaintsRouter from './routers/complaints.router';
import changesRouter from './routers/changes.router';
import risksRouter from './routers/risks.router';
import trainingsRouter from './routers/trainings.router';
import sopsRouter from './routers/sops.router';
import bmrTemplatesRouter from './routers/bmr-templates.router';
import bmrExecutionRouter from './routers/bmr-execution.router';
import bprTemplatesRouter from './routers/bpr-templates.router';
import mbrRouter from './routers/mbr.router';
import qualityEventsRouter from './routers/quality-events.router';
import maintenanceRouter from './routers/maintenance.router';
import incidentsRouter from './routers/incidents.router';
import oosOotRouter from './routers/oos-oot.router';
import coursesRouter from './routers/courses.router';
import curriculaRouter from './routers/curricula.router';
import approvalChainsRouter from './routers/approval-chains.router';
import emailSmsRouter from './routers/email-sms.router';
import controlledCopiesRouter from './routers/controlled-copies.router';
import auditTrailRouter from './routers/audit-trail.router';
import dashboardRouter from './routers/dashboard.router';
import uploadsRouter from './routers/uploads.router';
import eSignatureRouter from './routers/e-signature.router';
import telemetryRouter from './routers/telemetry.router';
import reportsRouter from './routers/reports.router';
import aiAnalyticsRouter from './routers/ai-analytics.router';
import escalationRouter from './routers/escalation.router';

const app = express();

// Security & utility middleware
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static uploads directory
app.use('/uploads', express.static(config.uploadsDir));

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'QMS Enterprise REST API Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Auth Routes (both /api/auth and /api/v1/auth)
app.use('/api/auth', authRouter);
app.use('/api/v1/auth', authRouter);

// API v1 Resource Routes
const v1 = express.Router();

v1.use('/users', usersRouter);
v1.use('/roles', rolesRouter);
v1.use('/organizations', organizationsRouter);
v1.use('/sites', sitesRouter);
v1.use('/departments', departmentsRouter);
v1.use('/locations', locationsRouter);
v1.use('/materials', materialsRouter);
v1.use('/assets', assetsRouter);
v1.use('/processes', processesRouter);
v1.use('/deviations', deviationsRouter);
v1.use('/capas', capasRouter);
v1.use('/audits', auditsRouter);
v1.use('/complaints', complaintsRouter);
v1.use('/changes', changesRouter);
v1.use('/', risksRouter); // Handles /risks and /risk-assessments
v1.use('/', trainingsRouter); // Handles /trainings, /training-records, /assessments
v1.use('/sops', sopsRouter);
v1.use('/bmr-templates', bmrTemplatesRouter);
v1.use('/bmr-execution', bmrExecutionRouter);
v1.use('/bpr-templates', bprTemplatesRouter);
v1.use('/mbr', mbrRouter);
v1.use('/quality-events', qualityEventsRouter);
v1.use('/maintenance', maintenanceRouter);
v1.use('/incidents', incidentsRouter);
v1.use('/incident-detail', incidentsRouter);
v1.use('/oos-oot', oosOotRouter);
v1.use('/courses', coursesRouter);
v1.use('/curricula', curriculaRouter);
v1.use('/approval-chains', approvalChainsRouter);
v1.use('/email-sms', emailSmsRouter);
v1.use('/controlled-copies', controlledCopiesRouter);
v1.use('/audit-trail', auditTrailRouter);
v1.use('/dashboard', dashboardRouter);
v1.use('/uploads', uploadsRouter);
v1.use('/e-signature', eSignatureRouter);
v1.use('/telemetry', telemetryRouter);
v1.use('/reports', reportsRouter);
v1.use('/ai', aiAnalyticsRouter);
v1.use('/escalations', escalationRouter);

app.use('/api/v1', v1);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpoint Not Found' });
});

// Error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[Error Handler]', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: config.isDev ? err.message : 'An unexpected error occurred',
  });
});

import { initDb } from './db';

initDb().then(() => {
  app.listen(config.port, () => {
    console.log(`====================================================`);
    console.log(`  🚀 QMS REST API Backend running on port ${config.port}`);
    console.log(`  🔗 Base API URL: http://localhost:${config.port}/api/v1`);
    console.log(`  🏥 Health check:  http://localhost:${config.port}/health`);
    console.log(`====================================================`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
