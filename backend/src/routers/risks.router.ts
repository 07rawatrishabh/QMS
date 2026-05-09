import { Router, Request, Response } from 'express';
import { crudRouter } from './crud.factory';
import db from '../db';
import { authenticate } from '../middleware/auth';

const risksRouter = crudRouter({
  table: 'risks',
  module: 'Risk',
  searchCols: ['risks.risk_number', 'risks.title', 'risks.category'],
  filterCols: ['status', 'risk_level', 'category', 'organization_id'],
});

const raRouter = crudRouter({
  table: 'risk_assessments',
  module: 'RiskAssessment',
  searchCols: ['risk_assessments.assessment_number', 'risk_assessments.title'],
  filterCols: ['status', 'organization_id'],
});

// Combined router — /risks and /risk-assessments share this file
const router = Router();
router.use('/risk-assessments', raRouter);
router.use('/risks', risksRouter);

export { risksRouter, raRouter };
export default router;
