import { Router } from 'express';
import multer from 'multer';
import {
  getDocuments,
  postDocument,
  postImportPdf,
  postImportUrl,
} from '../controllers/document-controller.js';

export const documentRouter = Router();
const upload = multer({ storage: multer.memoryStorage() });

documentRouter.get('/', getDocuments);
documentRouter.post('/', postDocument);
documentRouter.post('/import-url', postImportUrl);
documentRouter.post('/import-pdf', upload.single('file'), postImportPdf);
