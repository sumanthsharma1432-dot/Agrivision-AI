import { Router, Response } from 'express';
import { db } from '../db/database.ts';
import { SQL_DDL_SCHEMA } from '../db/schema.ts';
import { AuthenticatedRequest, isAdmin, requireAdmin } from '../middleware/auth.ts';

export const schemaRouter = Router();

const ENTITIES_METADATA = [
  {
    name: 'USER',
    description: 'System accounts representing farmers, agronomists, and field technicians.',
    table: 'users',
    fields: [
      { name: 'id', type: 'VARCHAR(64)', primaryKey: true, description: 'Unique user identifier' },
      { name: 'name', type: 'VARCHAR(255)', nullable: false, description: 'Full user or farm entity name' },
      { name: 'phone_number', type: 'VARCHAR(32)', nullable: false, description: 'Contact phone number for SMS alerts' },
      { name: 'created_at', type: 'TIMESTAMP', defaultValue: 'CURRENT_TIMESTAMP', description: 'Account registration timestamp' }
    ],
    relations: [
      { type: 'hasMany', target: 'FIELD', foreignKey: 'user_id', onDelete: 'CASCADE' },
      { type: 'hasMany', target: 'SCAN', foreignKey: 'user_id', onDelete: 'CASCADE' }
    ],
    accessControl: 'Authenticated identity boundary. Users can only access their own resources.'
  },
  {
    name: 'FIELD',
    description: 'Geographic agricultural plots owned by a specific user planted with a primary crop.',
    table: 'fields',
    fields: [
      { name: 'id', type: 'VARCHAR(64)', primaryKey: true, description: 'Unique field plot identifier' },
      { name: 'user_id', type: 'VARCHAR(64)', foreignKey: 'users.id', description: 'Owner user ID (Enforces isolation)' },
      { name: 'field_name', type: 'VARCHAR(255)', nullable: false, description: 'Farmer designated field name' },
      { name: 'crop_id', type: 'VARCHAR(64)', foreignKey: 'crops.id', description: 'Planted crop reference ID' },
      { name: 'latitude', type: 'DECIMAL(10, 7)', nullable: false, description: 'GPS decimal latitude coordinate' },
      { name: 'longitude', type: 'DECIMAL(10, 7)', nullable: false, description: 'GPS decimal longitude coordinate' },
      { name: 'location_name', type: 'VARCHAR(255)', nullable: false, description: 'Human readable locality description' },
      { name: 'created_at', type: 'TIMESTAMP', defaultValue: 'CURRENT_TIMESTAMP', description: 'Plot registration timestamp' }
    ],
    relations: [
      { type: 'belongsTo', target: 'USER', foreignKey: 'user_id' },
      { type: 'belongsTo', target: 'CROP', foreignKey: 'crop_id' },
      { type: 'hasMany', target: 'SCAN', foreignKey: 'field_id', onDelete: 'CASCADE' }
    ],
    accessControl: 'Strictly isolated. Only the owning user may list, view, or modify.'
  },
  {
    name: 'CROP',
    description: 'Master taxonomic catalog of verified crop species with scientific classification.',
    table: 'crops',
    fields: [
      { name: 'id', type: 'VARCHAR(64)', primaryKey: true, description: 'Unique crop identifier' },
      { name: 'crop_name', type: 'VARCHAR(128)', unique: true, description: 'Common agricultural crop name' },
      { name: 'scientific_name', type: 'VARCHAR(255)', nullable: false, description: 'Botanical Latin binomial nomenclature' },
      { name: 'description', type: 'TEXT', nullable: false, description: 'Agronomic characterization and growth needs' }
    ],
    relations: [
      { type: 'hasMany', target: 'FIELD', foreignKey: 'crop_id' },
      { type: 'hasMany', target: 'DISEASE', foreignKey: 'crop_id', onDelete: 'CASCADE' },
      { type: 'hasMany', target: 'SCAN', foreignKey: 'crop_id' }
    ],
    accessControl: 'Public catalog. Read-only access for all authenticated users.'
  },
  {
    name: 'DISEASE',
    description: 'Pathological catalog of verified agricultural infections with authoritative citations.',
    table: 'diseases',
    fields: [
      { name: 'id', type: 'VARCHAR(64)', primaryKey: true, description: 'Unique disease identifier' },
      { name: 'crop_id', type: 'VARCHAR(64)', foreignKey: 'crops.id', description: 'Target host crop ID' },
      { name: 'disease_name', type: 'VARCHAR(255)', nullable: false, description: 'Pathological and common disease name' },
      { name: 'description', type: 'TEXT', nullable: false, description: 'Etiology and causal pathogen information' },
      { name: 'symptoms', type: 'TEXT', nullable: false, description: 'Specific foliar and structural pathology indicators' },
      { name: 'severity', type: 'VARCHAR(32)', check: "low|moderate|high|critical", description: 'Pathogenicity and epidemic potential' },
      { name: 'prevention', type: 'TEXT', nullable: false, description: 'Integrated pest management (IPM) preventative tactics' },
      { name: 'source', type: 'TEXT', nullable: false, description: 'Authoritative agronomic research citation (e.g., FAO, USDA)' }
    ],
    relations: [
      { type: 'belongsTo', target: 'CROP', foreignKey: 'crop_id' },
      { type: 'hasMany', target: 'TREATMENT', foreignKey: 'disease_id', onDelete: 'CASCADE' },
      { type: 'hasMany', target: 'SCAN', foreignKey: 'disease_id' }
    ],
    accessControl: 'Public reference database. Read-only access backed by scientific literature.'
  },
  {
    name: 'TREATMENT',
    description: 'Evidence-based curative and protective intervention protocols.',
    table: 'treatments',
    fields: [
      { name: 'id', type: 'VARCHAR(64)', primaryKey: true, description: 'Unique treatment prescription ID' },
      { name: 'disease_id', type: 'VARCHAR(64)', foreignKey: 'diseases.id', description: 'Target disease ID' },
      { name: 'treatment_name', type: 'VARCHAR(255)', nullable: false, description: 'Prescription or protocol title' },
      { name: 'treatment_type', type: 'VARCHAR(32)', check: "cultural|biological|chemical|organic", description: 'Intervention classification' },
      { name: 'ingredients', type: 'TEXT', nullable: false, description: 'Active chemical compounds or biological agents' },
      { name: 'preparation', type: 'TEXT', nullable: false, description: 'Mixing ratios, carrier volume, dilution math' },
      { name: 'application_method', type: 'TEXT', nullable: false, description: 'Equipment, timing, canopy target instructions' },
      { name: 'precautions', type: 'TEXT', nullable: false, description: 'Pre-harvest intervals (PHI), REI, toxicity warnings' },
      { name: 'source', type: 'TEXT', nullable: false, description: 'Agricultural university or regulatory guideline citation' }
    ],
    relations: [
      { type: 'belongsTo', target: 'DISEASE', foreignKey: 'disease_id' }
    ],
    accessControl: 'Public reference database. Accessible to all users for treatment guidance.'
  },
  {
    name: 'SCAN',
    description: 'AI vision diagnostic event capturing crop foliage images, predicted disease, and confidence.',
    table: 'scans',
    fields: [
      { name: 'id', type: 'VARCHAR(64)', primaryKey: true, description: 'Diagnostic event identifier' },
      { name: 'user_id', type: 'VARCHAR(64)', foreignKey: 'users.id', description: 'Owner user ID (Enforces isolation)' },
      { name: 'field_id', type: 'VARCHAR(64)', foreignKey: 'fields.id', description: 'Scanned field plot reference' },
      { name: 'image_url', type: 'TEXT', nullable: false, description: 'Foliage sample image URI' },
      { name: 'crop_id', type: 'VARCHAR(64)', foreignKey: 'crops.id', description: 'Associated crop taxonomy ID' },
      { name: 'disease_id', type: 'VARCHAR(64)', foreignKey: 'diseases.id', nullable: true, description: 'Identified disease (null if healthy)' },
      { name: 'confidence', type: 'DECIMAL(5, 4)', check: '0.0 - 1.0', description: 'AI visual classifier certainty score' },
      { name: 'scan_date', type: 'TIMESTAMP', defaultValue: 'CURRENT_TIMESTAMP', description: 'Timestamp when image was captured' },
      { name: 'status', type: 'VARCHAR(32)', check: "pending|completed|failed|flagged", description: 'Processing pipeline lifecycle stage' }
    ],
    relations: [
      { type: 'belongsTo', target: 'USER', foreignKey: 'user_id' },
      { type: 'belongsTo', target: 'FIELD', foreignKey: 'field_id' },
      { type: 'belongsTo', target: 'CROP', foreignKey: 'crop_id' },
      { type: 'belongsTo', target: 'DISEASE', foreignKey: 'disease_id' },
      { type: 'hasOne', target: 'WEATHER_ANALYSIS', foreignKey: 'scan_id', onDelete: 'CASCADE' },
      { type: 'hasOne', target: 'SCAN_RISK', foreignKey: 'scan_id', onDelete: 'CASCADE' }
    ],
    accessControl: 'Strictly isolated. Farmers only view scans performed on their own fields.'
  },
  {
    name: 'WEATHER_ANALYSIS',
    description: 'Microclimatic environmental telemetry correlated with the scan diagnostic window.',
    table: 'weather_analyses',
    fields: [
      { name: 'id', type: 'VARCHAR(64)', primaryKey: true, description: 'Environmental telemetry report ID' },
      { name: 'scan_id', type: 'VARCHAR(64)', foreignKey: 'scans.id', unique: true, description: 'Associated diagnostic scan ID' },
      { name: 'start_date', type: 'DATE', nullable: false, description: 'Weather monitoring window start' },
      { name: 'end_date', type: 'DATE', nullable: false, description: 'Weather monitoring window end' },
      { name: 'average_temperature', type: 'DECIMAL(5, 2)', description: 'Average temperature in degrees Celsius (°C)' },
      { name: 'average_humidity', type: 'DECIMAL(5, 2)', description: 'Relative humidity percentage (%)' },
      { name: 'total_rainfall', type: 'DECIMAL(6, 2)', description: 'Cumulative precipitation in millimeters (mm)' },
      { name: 'rainy_days', type: 'INT', description: 'Count of precipitative events during window' },
      { name: 'average_wind_speed', type: 'DECIMAL(5, 2)', description: 'Sustained average wind velocity in km/h' },
      { name: 'max_wind_speed', type: 'DECIMAL(5, 2)', description: 'Peak maximum wind velocity recorded in km/h where available' },
      { name: 'dominant_wind_direction', type: 'VARCHAR(8)', description: 'Dominant 8-point compass vector (N, NE, E, SE, S, SW, W, NW)' },
      { name: 'wind_analysis', type: 'JSONB', description: 'Structured historical wind assessment (Supporting environmental factor; strictly non-causal)' },
      { name: 'analysis_summary', type: 'TEXT', description: 'Agronomic synthesis of microclimate pathogen favorability' }
    ],
    relations: [
      { type: 'belongsTo', target: 'SCAN', foreignKey: 'scan_id' }
    ],
    accessControl: 'Inherited from parent SCAN entity. Accessible only to the owning user.'
  },
  {
    name: 'SCAN_RISK',
    description: 'Synthesized risk calculation fusing visual confidence, pathogen severity, and microclimate.',
    table: 'scan_risks',
    fields: [
      { name: 'id', type: 'VARCHAR(64)', primaryKey: true, description: 'Synthesized risk evaluation ID' },
      { name: 'scan_id', type: 'VARCHAR(64)', foreignKey: 'scans.id', unique: true, description: 'Associated diagnostic scan ID' },
      { name: 'risk_level', type: 'VARCHAR(32)', check: "low|medium|high|severe", description: 'Overall agricultural threat category' },
      { name: 'risk_factors', type: 'JSONB / ARRAY', description: 'Categorical drivers triggering the risk level' },
      { name: 'explanation', type: 'TEXT', description: 'Detailed agronomic rationale and urgency directives' }
    ],
    relations: [
      { type: 'belongsTo', target: 'SCAN', foreignKey: 'scan_id' }
    ],
    accessControl: 'Inherited from parent SCAN entity. Accessible only to the owning user.'
  }
];

// GET /api/schema - Complete architecture definition, DDL, relations, and stats
schemaRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  const stats = db.getArchitectureStats();

  const response = {
    appName: 'AgriVision AI',
    version: '1.0.0',
    description: 'Agricultural AI backend data architecture with strict user-scoping and verified facts',
    entities: ENTITIES_METADATA,
    sqlDdl: SQL_DDL_SCHEMA,
    stats
  } as Record<string, unknown>;

  if (isAdmin(req)) {
    response.rawRecords = db.getRawEntities();
  }

  res.json(response);
});

// POST /api/schema/reset - Reset database to pristine verified seed data
schemaRouter.post('/reset', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
  db.seed();
  res.json({
    success: true,
    message: 'Database successfully re-seeded with verified agricultural facts and sample records.',
    stats: db.getArchitectureStats()
  });
});
