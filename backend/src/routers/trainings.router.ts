import { Router, Request, Response } from 'express';
import db, { logAuditTrail } from '../db';
import { authenticate } from '../middleware/auth';
import { crudRouter } from './crud.factory';

const router = Router();

// Training Records sub-router
const recordsRouter = crudRouter({
  table: 'training_records',
  module: 'TrainingRecord',
  searchCols: ['training_records.user_name'],
  filterCols: ['training_id', 'result'],
  softDelete: false,
});

// Assessments sub-router
const assessmentsRouter = crudRouter({
  table: 'assessments',
  module: 'Assessment',
  searchCols: ['assessments.title'],
  filterCols: ['status', 'training_id', 'organization_id'],
});

// Trainings CRUD
const trainingsRouter = crudRouter({
  table: 'trainings',
  module: 'Training',
  joins: 'LEFT JOIN departments d ON trainings.department_id = d.id',
  extraSelect: ', d.name as department_name',
  searchCols: ['trainings.training_number', 'trainings.title', 'trainings.trainer'],
  filterCols: ['status', 'type', 'organization_id', 'site_id', 'department_id'],
});

router.use('/training-records', recordsRouter);
router.use('/assessments', assessmentsRouter);
router.use('/trainings', trainingsRouter);

export { recordsRouter, assessmentsRouter, trainingsRouter };
export default router;
