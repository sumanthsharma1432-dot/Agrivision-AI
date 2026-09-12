import { Router, Request, Response } from 'express';

export const docsRouter = Router();

const OPENAPI_SPEC = {
  openapi: '3.0.3',
  info: {
    title: 'AgriVision AI - Agricultural Diagnostic & Microclimate Backend API',
    version: '1.0.0',
    description: `Production-ready backend API service for automated crop disease diagnosis, 30-day microclimate & wind risk analysis, and verified organic/biological treatment retrieval.
    
Designed for immediate integration into existing frontend applications (React, Next.js, React Native, Vue, Angular, Mobile).
All user data (Fields, Scans) is strictly isolated using user scoping.`,
    contact: {
      name: 'AgriVision AI Developer Platform',
      email: 'sumanthsharma1432@gmail.com'
    },
    license: {
      name: 'Proprietary - AgriVision AI Data Architecture'
    }
  },
  servers: [
    {
      url: '/',
      description: 'Current Environment Host'
    }
  ],
  components: {
    securitySchemes: {
      HeaderUserId: {
        type: 'apiKey',
        in: 'header',
        name: 'x-user-id',
        description: 'User ID header for resource scoping (e.g., user_alice_01, user_carlos_02)'
      },
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        description: 'Bearer token where token value is the user ID'
      }
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          message: { type: 'string' }
        },
        required: ['error', 'message']
      },
      HealthResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'ok' },
          service: { type: 'string', example: 'AgriVision AI Backend Data Architecture' },
          timestamp: { type: 'string', format: 'date-time' }
        }
      },
      Crop: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'crop_tomato' },
          crop_name: { type: 'string', example: 'Tomato' },
          scientific_name: { type: 'string', example: 'Solanum lycopersicum' },
          description: { type: 'string' },
          common_diseases_count: { type: 'integer' }
        }
      },
      Disease: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'dis_tomato_late_blight' },
          crop_id: { type: 'string', example: 'crop_tomato' },
          disease_name: { type: 'string', example: 'Late Blight (Phytophthora infestans)' },
          pathogen_type: { type: 'string', enum: ['fungal', 'bacterial', 'viral', 'oomycete'] },
          severity_level: { type: 'string', enum: ['mild', 'moderate', 'severe', 'critical'] },
          symptoms: { type: 'array', items: { type: 'string' } },
          prevention_methods: { type: 'array', items: { type: 'string' } },
          min_temp_celsius: { type: 'number' },
          max_temp_celsius: { type: 'number' },
          min_humidity_pct: { type: 'number' },
          verified_source: { type: 'string' }
        }
      },
      Treatment: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          disease_id: { type: 'string' },
          treatment_name: { type: 'string' },
          treatment_type: { type: 'string', enum: ['organic', 'biological', 'chemical', 'cultural'] },
          ingredients: { type: 'string' },
          preparation: { type: 'string' },
          application_method: { type: 'string' },
          precautions: { type: 'string' },
          source: { type: 'string' }
        }
      },
      Field: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          user_id: { type: 'string' },
          field_name: { type: 'string' },
          crop_id: { type: 'string' },
          latitude: { type: 'number' },
          longitude: { type: 'number' },
          location_name: { type: 'string' },
          created_at: { type: 'string', format: 'date-time' }
        }
      },
      AnalyzeCropScanRequest: {
        type: 'object',
        required: ['field_id', 'crop_image'],
        properties: {
          field_id: { type: 'string', description: 'Registered plot ID belonging to authenticated user' },
          crop_image: { type: 'string', description: 'Base64 image data (data:image/jpeg;base64,...) or public image URL' },
          scan_id: { type: 'string', description: 'Optional client-assigned scan identifier' },
        }
      },
      ScanAnalysisResponse: {
        type: 'object',
        required: ['scan_id', 'field', 'crop', 'disease', 'weather', 'wind', 'risk', 'treatment', 'prevention', 'ai_explanation', 'disclaimer'],
        properties: {
          scan_id: { type: 'string' },
          field: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              latitude: { type: 'number' },
              longitude: { type: 'number' }
            }
          },
          crop: {
            type: 'object',
            properties: {
              name: { type: 'string' }
            }
          },
          disease: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              confidence: { type: 'number' },
              severity: { type: 'string' },
              symptoms: { type: 'array', items: { type: 'string' } }
            }
          },
          weather: {
            type: 'object',
            properties: {
              available: { type: 'boolean' },
              period_days: { type: 'integer' },
              average_temperature: { type: 'number', nullable: true },
              average_humidity: { type: 'number', nullable: true },
              total_rainfall: { type: 'number', nullable: true },
              rainy_days: { type: 'integer', nullable: true }
            }
          },
          wind: {
            type: 'object',
            properties: {
              available: { type: 'boolean' },
              average_speed: { type: 'number', nullable: true },
              dominant_direction: { type: 'string', nullable: true }
            }
          },
          risk: {
            type: 'object',
            properties: {
              level: { type: 'string', enum: ['LOW', 'MODERATE', 'HIGH', 'UNKNOWN'] },
              factors: { type: 'array', items: { type: 'string' } },
              explanation: { type: 'string' }
            }
          },
          treatment: {
            type: 'object',
            properties: {
              available: { type: 'boolean' },
              name: { type: 'string', nullable: true },
              ingredients: { type: 'array', items: { type: 'string' } },
              preparation: { type: 'string', nullable: true },
              application: { type: 'string', nullable: true },
              precautions: { type: 'string', nullable: true },
              source: { type: 'string', nullable: true }
            }
          },
          prevention: { type: 'array', items: { type: 'string' } },
          ai_explanation: { type: 'string' },
          disclaimer: { type: 'string', example: 'This result is AI-assisted and should not replace professional agricultural advice.' }
        }
      }
    }
  },
  security: [
    { HeaderUserId: [] },
    { BearerAuth: [] }
  ],
  paths: {
    '/api/health': {
      get: {
        summary: 'Service Health Check',
        description: 'Verify that the AgriVision backend service is healthy and responsive.',
        security: [],
        responses: {
          200: {
            description: 'Backend operational',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/HealthResponse' } } }
          }
        }
      }
    },
    '/api/agent/analyze-crop-scan': {
      post: {
        summary: 'Run Full Crop Disease & Microclimate Scan Workflow',
        description: 'Primary workflow: Validates field ownership, performs vision diagnostic, queries 30-day weather & wind archive, assesses microclimate risk, retrieves natural treatments, persists record, and synthesizes agronomic explanation with mandatory disclaimer.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/AnalyzeCropScanRequest' }
            }
          }
        },
        responses: {
          200: {
            description: 'Standardized crop scan analysis complete',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ScanAnalysisResponse' } } }
          },
          400: { description: 'Missing required field_id or crop_image' },
          401: { description: 'Unauthorized or invalid user identity' },
          403: { description: 'Forbidden: User does not own the requested field plot' }
        }
      }
    },
    '/api/agent/tools': {
      get: {
        summary: 'List Registered Autonomous Agent Tools',
        description: 'Returns metadata, parameters, and descriptions for all 8 agent tools.',
        responses: {
          200: {
            description: 'Tool registry',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    total_tools: { type: 'integer' },
                    tools: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          name: { type: 'string' },
                          description: { type: 'string' },
                          parameters: { type: 'object' }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/api/agent/environmental-risk': {
      post: {
        summary: 'Standalone Environmental Risk Analysis',
        description: 'Evaluates microclimate favorability without initiating a full scan.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['crop', 'disease', 'weather_data'],
                properties: {
                  crop: { type: 'string' },
                  disease: { type: 'string' },
                  weather_data: { type: 'object' },
                  wind_data: { type: 'object' }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: 'Risk assessment',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    level: { type: 'string', enum: ['LOW', 'MODERATE', 'HIGH', 'UNKNOWN'] },
                    factors: { type: 'array', items: { type: 'string' } },
                    explanation: { type: 'string' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/api/crops': {
      get: {
        summary: 'List Verified Crops',
        description: 'Retrieve the verified botanical catalog of agricultural crops.',
        responses: {
          200: {
            description: 'Array of crops',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Crop' } } } }
          }
        }
      }
    },
    '/api/crops/{id}': {
      get: {
        summary: 'Get Crop Details',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Crop details with common diseases' },
          404: { description: 'Crop not found' }
        }
      }
    },
    '/api/diseases': {
      get: {
        summary: 'List Verified Crop Pathogens',
        parameters: [{ name: 'crop_id', in: 'query', schema: { type: 'string' }, description: 'Filter by crop ID' }],
        responses: {
          200: {
            description: 'List of verified diseases',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Disease' } } } }
          }
        }
      }
    },
    '/api/diseases/{id}': {
      get: {
        summary: 'Get Disease with Verified Treatments',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Disease object including associated organic/biological treatments' },
          404: { description: 'Disease not found' }
        }
      }
    },
    '/api/treatments': {
      get: {
        summary: 'List Verified Treatments',
        parameters: [{ name: 'disease_id', in: 'query', schema: { type: 'string' } }],
        responses: {
          200: {
            description: 'List of treatments',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Treatment' } } } }
          }
        }
      }
    },
    '/api/fields': {
      get: {
        summary: 'List User Fields',
        description: 'Returns only agricultural fields owned by the authenticated user.',
        responses: {
          200: {
            description: 'User plots',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Field' } } } }
          }
        }
      },
      post: {
        summary: 'Register New Field Plot',
        description: 'Creates a field plot scoped strictly to the authenticated user.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['field_name', 'crop_id', 'latitude', 'longitude', 'location_name'],
                properties: {
                  field_name: { type: 'string' },
                  crop_id: { type: 'string' },
                  latitude: { type: 'number' },
                  longitude: { type: 'number' },
                  location_name: { type: 'string' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Field created successfully' },
          400: { description: 'Validation error' }
        }
      }
    },
    '/api/fields/{id}': {
      get: {
        summary: 'Get Field Details',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Field details' },
          403: { description: 'Forbidden: Access denied to other users plots' },
          404: { description: 'Field not found' }
        }
      },
      delete: {
        summary: 'Delete Field Plot',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Field deleted' },
          403: { description: 'Forbidden' },
          404: { description: 'Not found' }
        }
      }
    },
    '/api/scans': {
      get: {
        summary: 'List User Diagnostic Scans',
        description: 'Returns past scans strictly for the authenticated user.',
        responses: {
          200: { description: 'Array of user scans' }
        }
      },
      post: {
        summary: 'Record Direct Scan',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['field_id', 'crop_id', 'disease_id', 'confidence'],
                properties: {
                  field_id: { type: 'string' },
                  crop_id: { type: 'string' },
                  disease_id: { type: 'string' },
                  confidence: { type: 'number' },
                  image_url: { type: 'string' },
                  weather: { type: 'object' },
                  risk: { type: 'object' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Scan created' },
          403: { description: 'User does not own field' }
        }
      }
    },
    '/api/scans/{id}': {
      get: {
        summary: 'Get Specific Scan Record',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Scan details' },
          403: { description: 'Forbidden' },
          404: { description: 'Scan not found' }
        }
      }
    },
    '/api/weather/historical': {
      post: {
        summary: 'Get 30-Day Historical Weather',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['latitude', 'longitude', 'startDate', 'endDate'],
                properties: {
                  latitude: { type: 'number' },
                  longitude: { type: 'number' },
                  startDate: { type: 'string', format: 'date' },
                  endDate: { type: 'string', format: 'date' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Daily temperature, humidity, rainfall summaries' }
        }
      }
    },
    '/api/weather/wind/historical': {
      post: {
        summary: 'Get 30-Day Historical Wind Vector Analysis',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['latitude', 'longitude', 'startDate', 'endDate'],
                properties: {
                  latitude: { type: 'number' },
                  longitude: { type: 'number' },
                  startDate: { type: 'string', format: 'date' },
                  endDate: { type: 'string', format: 'date' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Daily wind speed, gusts, dominant direction' }
        }
      }
    },
    '/api/users/me': {
      get: {
        summary: 'Get Authenticated User Profile',
        responses: {
          200: { description: 'User account details' }
        }
      }
    }
  }
};

docsRouter.get('/openapi.json', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json');
  res.json(OPENAPI_SPEC);
});

docsRouter.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'AgriVision AI Standalone Backend API',
    description: 'Autonomous crop disease detection, 30-day weather & wind risk analysis, and organic treatment engine.',
    openapi_spec: '/api/docs/openapi.json',
    endpoints_count: Object.keys(OPENAPI_SPEC.paths).length,
    base_url: req.protocol + '://' + req.get('host'),
    auth_instruction: 'Provide x-user-id: <user_id> or Authorization: Bearer <user_id> on all protected requests.',
    primary_scan_workflow: 'POST /api/agent/analyze-crop-scan'
  });
});
