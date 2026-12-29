import express, { type Express, type Request, type Response } from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { db } from './prisma/db.ts';
import { processEvidence } from './services/extractionServices.ts';
import { syncCase } from './services/neo4j/syncCase.ts';
import { syncEvidence } from './services/neo4j/syncEvidence.ts';
import { neo4jDriver } from './config/neo4j.ts';
import axios from 'axios';
import { generateResponseOllama } from './utils/generateResponseOllama.ts';
import { graphAnalysis } from './utils/graphAnalysis.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const AI_SERVICE_URL = (process.env.AI_SERVICE_URL || 'http://localhost:8000').replace(/\/+$/, '');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

const app: Express = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));           // JSON bodies capped at 2 MB
app.use('/uploads', express.static(UPLOADS_DIR));  // serve uploaded files

app.use((req, res, next) => {
  console.log(`Request received: ${req.method} ${req.url}`);
  next();
});


app.post('/create-user', async (req: Request, res: Response) => {
  try {
    console.log(req.body);
    const { clerk_id, badge_no, ...rest } = req.body ?? {};

    const user = await db.orm.public.Users.create({
      ...rest,
      clerkId: rest.clerkId ?? clerk_id,
      badgeNo: rest.badgeNo ?? badge_no,
    });
    return res.status(200).json({ message: 'User created successfully', user });
  } catch (error) {
    console.error('Error creating user:', error);
    return res.status(500).json({ message: 'Failed to create user', error: String(error) });
  }
});
app.get('/api/get-user/:userId', async (req: Request, res: Response) => {
  const id = req.params.userId;
  if(Array.isArray(id)) {
    return res.status(400).json({ message: 'User ID should not be an array' });
  }
  try {
    if(!id) {
      return res.status(400).json({ message: 'User ID is required' });
    }
    const user = await db.orm.public.Users.where({ clerkId : id}).first();
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
return res.status(200).json({ message: 'User fetched successfully', user });
  } catch (err) {
    console.error('Error fetching user:', err);
    return res.status(500).json({ message: 'Failed to fetch user', error: String(err) });
  }
}
);

app.post('/api/register-case', async (req: Request, res: Response) => {
  try {
    const { createdBy, createdById, ...caseData } = req.body;
    const clerkId = typeof createdBy === 'string' ? createdBy : undefined;
    const creator =
      typeof createdById === 'number'
        ? await db.orm.public.Users.where({ id: createdById }).first()
        : clerkId
          ? await db.orm.public.Users.where({ clerkId: clerkId }).first()
          : null;

    if (!creator) {
      return res.status(400).json({ message: 'User not found for case creation' });
    }

    const statusMap: Record<string, string> = {
      'UNDER INVESTIGATION': 'IN_PROGRESS',
      'AI PROCESSING': 'IN_PROGRESS',
      'EVIDENCE INGESTION': 'OPEN',
      'READY FOR CHARGE SHEET': 'IN_PROGRESS',
      'CLOSED': 'CLOSED',
      'OPEN': 'OPEN',
    };

    const threatMap: Record<string, string> = {
      'CRITICAL': 'CRITICAL',
      'HIGH': 'HIGH',
      'ELEVATED': 'MEDIUM',
      'ROUTINE': 'LOW',
      'LOW': 'LOW',
      'MEDIUM': 'MEDIUM',
    };

    const now = Temporal.Now.instant();

    const normalizedCase = {
      ...caseData,
      status: statusMap[String(caseData.status ?? 'OPEN').toUpperCase()] ?? 'OPEN',
      threatLevel: threatMap[String(caseData.threatLevel ?? 'MEDIUM').toUpperCase()] ?? 'MEDIUM',
      legalSections: Array.isArray(caseData.legalSections)
        ? caseData.legalSections.join(', ')
        : caseData.legalSections ?? null,
      createdAt: now,
      updatedAt: now,
      id: undefined,
      createdBy: undefined,
      createdById: undefined,
    };

    const newCase = await db.orm.public.Cases.create({
      ...normalizedCase,
      createdById: creator.id,
    });
    await syncCase(newCase);
       
    return res.status(200).json({ message: 'Case registered successfully', case: newCase });
  } catch (err) {
    console.error('Error registering case:', err);
    return res.status(500).json({ message: 'Failed to register case', error: String(err) });
  }
});

app.get('/api/get-cases', async (_req: Request, res: Response) => {
  try {
    const cases = await db.orm.public.Cases.all();
    return res.status(200).json({ cases });
  } catch (err) {
    console.error('Error fetching cases:', err);
    return res.status(500).json({ message: 'Failed to fetch cases', error: String(err) });
  }
});

app.get(`/api/get-case/:case_id`, async (req: Request, res: Response) => {
  const { case_id } = req.params;
  try {
    const caseRecord = await db.orm.public.Cases.where({ id: Number(case_id) }).first();
    if (!caseRecord) {
      return res.status(404).json({ message: 'Case not found' });
    }
    return res.status(200).json({ case: caseRecord });
  } catch (err) {
    console.error('Error fetching case:', err);
    return res.status(500).json({ message: 'Failed to fetch case', error: String(err) });
  }
}

);


app.post('/api/upload-evidence/:case_id', upload.single('evidence_file'), async (req: Request, res: Response) => {
  const caseId = Number(req.params.case_id);
  if (isNaN(caseId)) return res.status(400).json({ message: 'Invalid case ID' });

  try {
    const caseRecord = await db.orm.public.Cases.where({ id: caseId }).first();
    if (!caseRecord) return res.status(404).json({ message: 'Case not found' });

    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const { evidenceType, description } = req.body;
    if (!evidenceType) return res.status(400).json({ message: 'evidenceType is required' });

    // Public URL — served via /uploads static middleware
    const fileUrl = `http://localhost:3001/uploads/${req.file.filename}`;

    const now = Temporal.Now.instant();
    const evidence = await db.orm.public.Evidences.create({
    caseId,
      fileName:        req.file.originalname,
      fileType:        req.file.mimetype,
      fileUrl,
      evidenceType:    evidenceType ?? null,
      description:     description?.trim() || null,
      processingStatus: 'PROCESSING',
      createdAt:       now,
      updatedAt:       now
    });
    console.log(`Processing starting ...`);
    let processingError: unknown;
    try {
      await processEvidence(evidence.id,caseId);
    } catch (err) {
      processingError = err;
    }

    const processedEvidence = await db.orm.public.Evidences.where({ id: evidence.id }).first();
    await syncEvidence(processedEvidence ?? evidence);

    if (processingError) {
      return res.status(500).json({
        message: 'Evidence processing failed',
        error: String(processingError),
        evidence: processedEvidence,
      });
    }
   
    return res.status(200).json({ message: 'Evidence uploaded successfully', evidence: processedEvidence ?? evidence });
  } catch (err) {
    console.error('Error uploading evidence:', err);
    return res.status(500).json({ message: 'Failed to upload evidence', error: String(err) });
  }
});

// GET /api/get-evidence/:case_id
app.get('/api/get-evidence/:case_id', async (req: Request, res: Response) => {
  const caseId = Number(req.params.case_id);
  if (isNaN(caseId)) return res.status(400).json({ message: 'Invalid case ID' });
  try {
    const evidence = await db.orm.public.Evidences.where({ caseId }).all();
    return res.status(200).json({ evidence });
  } catch (err) {
    console.error('Error fetching evidence:', err);
    return res.status(500).json({ message: 'Failed to fetch evidence', error: String(err) });
  }
});

app.get('/api/graph-analysis/:case_id/graph', async (req: Request, res: Response) => {
  const caseId = Number(req.params.case_id);
  if (isNaN(caseId)) {
    return res.status(400).json({ message: 'Invalid case ID' });
  }

  const session = neo4jDriver.session();
 console.log(`Fetching graph analysis for case ${caseId} ...`);
  try {
    
    const result = await session.run(
      `
        MATCH (c:Case {caseId: $caseId})-[:HAS_EVIDENCE]->(e:Evidence)
        MATCH (e)-[m:MENTIONS]->(en:Entity)
        OPTIONAL MATCH (en)-[r]->(en2:Entity)
        WHERE r.evidenceId = e.evidenceId
      
        RETURN
          en.entityId AS sourceId,
          en.type AS sourceType,
          en.text AS sourceText,
      
          r.relationshipId AS relationshipId,
          r.confidence AS relationshipConfidence,
          type(r) AS relationshipType,
          r.metadataJson AS relationshipMetadata,
      
          en2.entityId AS targetId,
          en2.type AS targetType,
          en2.text AS targetText,
      
          e.evidenceId AS evidenceId,
          e.fileName AS evidenceFileName,
          e.fileType AS evidenceFileType
        `,
      { caseId }
    );
  console.log(`Graph analysis fetched for case ${caseId}. Records count: ${result.records.length}`);
    


    const nodes = new Map<string, { data: Record<string, unknown> }>();
    const edgeGroups = new Map<string, {
      source: string;
      target: string;
      label: string;
      transactions: Map<string, {
        id: string;
        confidence: number | null;
        metadata: Record<string, unknown> | null;
        evidenceIds: Set<number>;
        evidenceFileNames: Set<string>;
      }>;
    }>();

    for (const record of result.records) {
      const sourceId = String(record.get('sourceId'));
      const targetId = record.get('targetId');

      nodes.set(sourceId, {
        data: {
          id: sourceId,
          label: record.get('sourceText') ?? sourceId,
          type: record.get('sourceType') ?? 'UNKNOWN',
          evidenceId: record.get('evidenceId') ?? null,
          evidenceFileName: record.get('evidenceFileName') ?? null,
          evidenceFileType: record.get('evidenceFileType') ?? null,
        },
      });

      if (targetId !== null) {
        const targetKey = String(targetId);
        const relationshipType = String(record.get('relationshipType') ?? 'RELATED');
        nodes.set(targetKey, {
          data: {
            id: targetKey,
            label: record.get('targetText') ?? targetKey,
            type: record.get('targetType') ?? 'UNKNOWN',
            evidenceId: record.get('evidenceId') ?? null,
            evidenceFileName: record.get('evidenceFileName') ?? null,
            evidenceFileType: record.get('evidenceFileType') ?? null,
          },
        });

        const groupId = `${sourceId}:${targetKey}:${relationshipType}`;
        let edgeGroup = edgeGroups.get(groupId);
        if (!edgeGroup) {
          edgeGroup = {
            source: sourceId,
            target: targetKey,
            label: relationshipType,
            transactions: new Map(),
          };
          edgeGroups.set(groupId, edgeGroup);
        }

        const rawMetadata = record.get('relationshipMetadata');
        let metadata: Record<string, unknown> | null = null;
        if (typeof rawMetadata === 'string') {
          try {
            metadata = JSON.parse(rawMetadata);
          } catch {
            metadata = null;
          }
        }

        const evidenceId = record.get('evidenceId');
        const transactionId = metadata?.transactionId;
        const transactionKey = transactionId != null
          ? `transaction:${String(transactionId)}`
          : `relationship:${String(record.get('relationshipId') ?? `${evidenceId}:${groupId}`)}`;
        let transaction = edgeGroup.transactions.get(transactionKey);
        if (!transaction) {
          transaction = {
            id: String(transactionId ?? record.get('relationshipId') ?? transactionKey),
            confidence: record.get('relationshipConfidence') ?? null,
            metadata,
            evidenceIds: new Set(),
            evidenceFileNames: new Set(),
          };
          edgeGroup.transactions.set(transactionKey, transaction);
        }
        if (typeof evidenceId === 'number') transaction.evidenceIds.add(evidenceId);
        const evidenceFileName = record.get('evidenceFileName');
        if (typeof evidenceFileName === 'string') transaction.evidenceFileNames.add(evidenceFileName);
      }
    }

    const edges = [...edgeGroups.entries()].map(([id, edgeGroup]) => {
      const transactions = [...edgeGroup.transactions.values()].map(transaction => ({
        id: transaction.id,
        confidence: transaction.confidence,
        metadata: transaction.metadata,
        evidenceIds: [...transaction.evidenceIds],
        evidenceFileNames: [...transaction.evidenceFileNames],
      }));
      const evidenceIds = [...new Set(transactions.flatMap(transaction => transaction.evidenceIds))];

      return {
        data: {
          id,
          source: edgeGroup.source,
          target: edgeGroup.target,
          label: edgeGroup.label,
          relationshipCount: transactions.length,
          transactions,
          evidenceIds,
        },
      };
    });

  console.log(`Graph analysis processed for case ${caseId}. Nodes: ${nodes.size}, Edges: ${edges.length}`);
    return res.status(200).json({
      nodes: [...nodes.values()],
      edges,
    });
  } catch (error) {
    console.error(`Error fetching graph analysis for case ${caseId}:`, error);
    return res.status(500).json({ message: 'Failed to fetch graph analysis', error: String(error) });
  } finally {
    await session.close();
  }
});



app.post(`/ask-question`, async (req: Request, res: Response) => {
  const caseId = Number(req.body?.caseId);
  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';

  if (Number.isNaN(caseId) || !question) {
    return res.status(400).json({ error: 'Valid caseId and question are required' });
  }

  try {
    const extractedEntitiesAndRelationships = await graphAnalysis(question, caseId);
    const response = await axios.post(`${AI_SERVICE_URL}/embed-text`, {
      extractedText: question
    });
    const queryEmbedding = Array.isArray(response.data) ? response.data[0]?.embedding : undefined;
    if (!Array.isArray(queryEmbedding) || queryEmbedding.length === 0) {
      throw new Error('Embedding service returned an empty or invalid embedding');
    }
    const vector = `[${queryEmbedding.join(",")}]`;
    
    const query = db.raw.sql`
    SELECT
      id,
      case_id,
      evidence_id,
      chunk_index,
      content,
      embedding <=> ${vector}::vector AS distance,
      1 - (embedding <=> ${vector}::vector) AS similarity
    FROM public.evidence_chunks
    WHERE case_id = ${caseId}
    ORDER BY embedding <=> ${vector}::vector
    LIMIT 5
  `
    .returnsRow({
      id: "pg/int8number@1",
      case_id: "pg/int4@1",
      evidence_id: "pg/int4@1",
      chunk_index: "pg/int4@1",
      content: "pg/text@1",
      distance: "pg/float8@1",
      similarity: "pg/float8@1",
    })
    .build();

    const results = await db.query(query);
    const answer = await generateResponseOllama(question, results, extractedEntitiesAndRelationships);
    return res.status(200).send({ "Response": answer });
  } catch (err) {
    console.error('Error handling /ask-question:', err);
    return res.status(500).json({ error: 'unable to query', details: err instanceof Error ? err.message : String(err) });
  }
})
const DEFAULT_PORT = Number(process.env.PORT || 3001);

async function listenOnPort(port: number): Promise<import('node:http').Server> {
  return await new Promise((resolve, reject) => {
    const server = app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
      resolve(server);
    });

    server.on('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'EADDRINUSE') {
        const nextPort = port + 1;
        console.warn(`Port ${port} is busy; retrying on ${nextPort}`);
        server.close(() => resolve(listenOnPort(nextPort)));
        return;
      }

      reject(error);
    });
  });
}

async function startServer() {
  try {
    await db.connect({ url: process.env['DATABASE_URL']! });
    await listenOnPort(DEFAULT_PORT);
  } catch (error) {
    console.error('Database connection failed during startup:', error);
    process.exit(1);
  }
}

startServer();
