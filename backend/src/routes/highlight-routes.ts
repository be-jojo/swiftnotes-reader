import { Router } from 'express';
import { getHighlights, postHighlight } from '../controllers/highlight-controller.js';

export const highlightRouter = Router();

highlightRouter.get('/:documentId', getHighlights);
highlightRouter.post('/', postHighlight);
