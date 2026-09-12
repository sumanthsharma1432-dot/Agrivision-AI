/**
 * AgriVision AI - AI Agent API Route
 *
 * Exposes:
 * - POST /api/agent/analyze-crop-scan (Combined Single Agent Workflow)
 * - GET  /api/agent/tools (Registry of 8 essential tools)
 * - POST /api/agent/tool/:toolName (Direct tool invocation)
 * - POST /api/agent/environmental-risk (Environmental risk assessment)
 */

import { Response, Router } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import { analyze_crop_scan } from '../services/agent/crop-scan-workflow.ts';
import { analyze_environmental_risk } from '../services/agent/risk-analysis.ts';
import { AGENT_TOOLS, AGENT_TOOLS_LIST } from '../services/agent/tools.ts';

export const agentRouter = Router();

/**
 * POST /api/agent/analyze-crop-scan
 * Main combined workflow executing the 13-step scan analysis pipeline.
 * Returns the standardized ScanAnalysis JSON object.
 */
agentRouter.post('/analyze-crop-scan', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Authenticated user context is required.' });
    }

    const { field_id, crop_image, scan_id } = req.body;

    if (!field_id) {
      return res.status(400).json({
        error: 'Missing required field',
        message: 'field_id is required to run the crop scan analysis workflow.'
      });
    }

    if (!crop_image) {
      return res.status(400).json({
        error: 'Missing required field',
        message: 'crop_image (URL, base64 data URI, or sample key) is required.'
      });
    }

    const analysis = await analyze_crop_scan({
      user_id: req.userId,
      field_id,
      crop_image,
      scan_id
    });

    return res.json(analysis);
  } catch (error: any) {
    console.error('analyze_crop_scan workflow error:', error);

    if (error.message?.includes('Unauthorized') || error.message?.includes('does not own field')) {
      return res.status(403).json({
        error: 'Forbidden',
        message: error.message
      });
    }

    if (error.message?.includes('not found')) {
      return res.status(404).json({
        error: 'Not Found',
        message: error.message
      });
    }

    return res.status(500).json({
      error: 'Workflow Error',
      message: error.message || 'An unexpected error occurred during crop scan analysis.'
    });
  }
});

/**
 * GET /api/agent/tools
 * Retrieves the registry of the 8 essential AI agent tools.
 */
agentRouter.get('/tools', (_req: AuthenticatedRequest, res: Response) => {
  res.json({
    total_tools: AGENT_TOOLS_LIST.length,
    tools: AGENT_TOOLS_LIST.map((t) => ({
      name: t.name,
      description: t.description,
      parameters: t.parameters
    }))
  });
});

/**
 * POST /api/agent/environmental-risk
 * Directly test analyze_environmental_risk(crop, disease, weather_data, wind_data)
 */
agentRouter.post('/environmental-risk', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { crop, disease, weather_data, wind_data } = req.body;

    if (!crop || !disease) {
      return res.status(400).json({
        error: 'Missing Parameters',
        message: 'crop and disease names are required.'
      });
    }

    const result = analyze_environmental_risk(crop, disease, weather_data, wind_data);
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({
      error: 'Calculation Error',
      message: err.message
    });
  }
});

/**
 * POST /api/agent/tool/:toolName
 * Directly execute a specific agent tool by name.
 */
agentRouter.post('/tool/:toolName', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { toolName } = req.params;
    const tool = AGENT_TOOLS[toolName];

    if (!tool) {
      return res.status(404).json({
        error: 'Tool Not Found',
        message: `Agent tool '${toolName}' is not registered. Available tools: ${Object.keys(AGENT_TOOLS).join(', ')}`
      });
    }

    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Authenticated user context is required.' });
    }

    const params = {
      ...req.body,
      user_id: req.userId
    };

    const result = await tool.execute(params);
    return res.json({
      tool: toolName,
      result
    });
  } catch (err: any) {
    console.error(`Error executing tool ${req.params.toolName}:`, err);
    return res.status(500).json({
      error: 'Tool Execution Error',
      tool: req.params.toolName,
      message: err.message
    });
  }
});
