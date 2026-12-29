import { db } from "../prisma/db.ts";
import fs from 'fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDFParse } from "pdf-parse";
import axios from "axios";
import { syncEntity } from "./neo4j/syncEntity.ts";
import { syncRelationship } from "./neo4j/syncRelation.ts";
import { syncEntityMention } from "./neo4j/syncEntityMention.ts";
import { generateEmbeddings } from "../utils/generateEmbeddings.ts";

const __dir = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.resolve(__dir, '..', '..', 'uploads');
const AI_SERVICE_URL = (process.env.AI_SERVICE_URL || 'http://ai-service:8000').replace(/\/+$/, '');

function urlToLocalPath(fileUrl: string): string {
    const value = (fileUrl || '').trim();
    if (!value) return '';

    const normalizedValue = value.replace(/\\/g, '/');

    if (/^https?:\/\//i.test(normalizedValue)) {
        try {
            const url = new URL(normalizedValue);
            const pathname = decodeURIComponent(url.pathname || '');
            const uploadsMarker = '/uploads/';
            const uploadsIndex = pathname.indexOf(uploadsMarker);
            if (uploadsIndex >= 0) {
                return path.resolve(UPLOADS_DIR, pathname.slice(uploadsIndex + uploadsMarker.length));
            }

            const fallbackPath = pathname.replace(/^\/+/, '');
            if (fallbackPath && !fallbackPath.startsWith('http')) {
                return path.resolve(UPLOADS_DIR, fallbackPath);
            }
        } catch {
            // fall through to the direct local path logic below
        }
    }

    if (normalizedValue.includes('/uploads/')) {
        const relativePath = normalizedValue.split('/uploads/')[1]?.split('?')[0] ?? '';
        if (relativePath) {
            return path.resolve(UPLOADS_DIR, relativePath);
        }
    }

    if (normalizedValue.startsWith('/uploads/')) {
        return path.resolve(UPLOADS_DIR, normalizedValue.replace(/^\/+/, '').replace(/^uploads\//i, ''));
    }

    if (normalizedValue.startsWith('uploads/')) {
        return path.resolve(UPLOADS_DIR, normalizedValue.replace(/^uploads[\\/]+/i, ''));
    }

    if (path.isAbsolute(value)) {
        return path.normalize(value);
    }

    return path.resolve(UPLOADS_DIR, value);
}

async function saveExtractedDocument(evidenceId: number, extractedText: string) {
    await db.orm.public.Evidences.where({ id: evidenceId }).update({
        processingStatus: 'PROCESSED',
        updatedAt: Temporal.Now.instant(),
    });

    await db.orm.public.ExtractedDocuments.create({
        evidenceId,
        extractedText,
        createdAt: Temporal.Now.instant(),
        updatedAt: Temporal.Now.instant(),
    });

}

type FinancialCSVRecord = Record<string, string>;

export async function processEvidence(evidence_id: number, case_id : number) {
    try {
        const evidence = await db.orm.public.Evidences.where({ id: evidence_id }).first();
        if (!evidence?.fileUrl) {
            console.error(`No fileUrl for evidence ID ${evidence_id}`);
            return;
        }

        const localPath = urlToLocalPath(evidence.fileUrl);
        if (!localPath) {
            console.error(`Could not resolve file path for evidence ID ${evidence_id}`);
            return;
        }

        console.log(`[extraction] localPath = ${localPath}`);

        const extension = path.extname(localPath).toLowerCase();
        const fileType = (evidence.fileType || extension || '').toLowerCase();
        let extractedText = '';

        switch (true) {
            case fileType.includes('pdf') || extension === '.pdf':
                extractedText = await extractPDFText(localPath);
                break;
            case fileType.includes('csv') || extension === '.csv':
                {
                    const records = await extractCSVText(localPath);
                    if (records.length === 0) {
                        throw new Error('CSV extraction returned no records');
                    }

                    extractedText = JSON.stringify(records, null, 2);
                    await saveFinancialCSVRecords(records, evidence.id);
                    await saveExtractedDocument(evidence.id, extractedText);
                
                    console.log(`[extraction] Saved financial CSV records for evidence ID ${evidence.id}`);
                    return extractedText;
                }
            case fileType.includes('text/plain') || fileType.includes('plain') || extension === '.txt':
                extractedText = await extractPlainText(localPath);
                break;
            case fileType.includes('jpeg') || fileType.includes('png') || extension === '.jpeg' || extension === '.jpg' || extension === '.png':
             extractedText='';
                break;
            default:
                console.warn(`Unsupported file type: ${evidence.fileType} (resolved extension: ${extension})`);
                return;
        }
         if (extractedText.length === 0) {
            console.warn(`[extraction] No text extracted for evidence ID ${evidence_id}`);
            return;
        }

        await modelExtraction(evidence.id, extractedText,case_id);

        console.log(`[extraction] done, chars: ${extractedText.length}`);
        return extractedText;
    } catch (err) {
        console.error(`Error processing evidence with ID ${evidence_id}:`, err);
        await db.orm.public.Evidences.where({ id: evidence_id }).update({
            processingStatus: 'ERROR',
            updatedAt: Temporal.Now.instant(),
        });
        throw err;
    }
}

async function extractPDFText(localPath: string): Promise<string> {
    const parse = new PDFParse({ url: localPath });
    const result = await parse.getText();
    return result.text;
}

async function extractCSVText(localPath: string): Promise<FinancialCSVRecord[]> {
    const filePath = path.resolve(localPath);
    const response = await axios.post<{ records: FinancialCSVRecord[]; error?: string }>(
        `${AI_SERVICE_URL}/extract-csv`,
        { path: filePath },
        { timeout: 60000 }
    );

    if (response.data.error) {
        throw new Error(`CSV extraction failed: ${response.data.error}`);
    }

    if (!Array.isArray(response.data.records)) {
        throw new Error('CSV extraction service returned an invalid response');
    }

    return response.data.records;
}

async function saveFinancialCSVRecords(records: FinancialCSVRecord[], evidenceId: number) {
    const entityCache = new Map<string, any>();
    const ownershipRelations = new Set<string>();
    let savedTransfers = 0;

    const getOrCreateEntity = async (type: string, value: string) => {
        const text = value.trim();
        if (!text) return null;

        const normalizedText = text.toLowerCase();
        const cacheKey = `${type}:${normalizedText}`;
        let entity = entityCache.get(cacheKey);

        if (!entity) {
            entity = await db.orm.public.Entity.where({ _type : type, normalizedText }).first();
            if (!entity) {
                entity = await db.orm.public.Entity.create({
                    text,
                    _type : type,
                    confidence: null,
                    normalizedText,
                    createdAt: Temporal.Now.instant(),
                    updatedAt: Temporal.Now.instant(),
                });
            }

            entityCache.set(cacheKey, entity);
            await syncEntity(entity);
        }

        return entity;
    };

    const createMention = async (entity: any) => {
        const mention = await db.orm.public.EntityMention.create({
            entityId: entity.id,
            evidenceId,
            text: entity.text,
            createdAt: Temporal.Now.instant(),
        });
        await syncEntityMention(mention);
    };

    const createRelationship = async (
        sourceEntityId: number,
        targetEntityId: number,
        type: string,
        metadata: Record<string, string | null>
    ) => {
        const relationship = await db.orm.public.Relationship.create({
            sourceEntityId,
            targetEntityId,
            _type : type,
            evidenceId,
            confidence: null,
            metadata,
            createdAt: Temporal.Now.instant(),
            updatedAt: Temporal.Now.instant(),
        });
        await syncRelationship(relationship);
    };

    for (const [index, record] of records.entries()) {
        const fields = new Map(
            Object.entries(record).map(([key, value]) => [
                key.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
                String(value ?? '').trim(),
            ])
        );
        const field = (...names: string[]) => names.map(name => fields.get(name)).find(Boolean) ?? '';

        const sourceAccountNumber = field('from_account', 'from_account_number', 'source_account', 'sender_account', 'debit_account');
        const targetAccountNumber = field('to_account', 'to_account_number', 'target_account', 'receiver_account', 'credit_account');

        if (!sourceAccountNumber || !targetAccountNumber) {
            console.warn(`[extraction] Skipping financial CSV row ${index + 1}: source or destination account is missing`);
            continue;
        }

        const sourceAccount = await getOrCreateEntity('bank_account', sourceAccountNumber);
        const targetAccount = await getOrCreateEntity('bank_account', targetAccountNumber);
        if (!sourceAccount || !targetAccount) continue;

        const sourceHolderName = field('from_account_holder', 'source_account_holder', 'sender_name', 'from_name');
        const targetHolderName = field('to_account_holder', 'target_account_holder', 'receiver_name', 'to_name');
        const sourceHolder = sourceHolderName
            ? await getOrCreateEntity('account_holder', sourceHolderName)
            : null;
        const targetHolder = targetHolderName
            ? await getOrCreateEntity('account_holder', targetHolderName)
            : null;

        const rowEntities = [sourceAccount, targetAccount, sourceHolder, targetHolder]
            .filter((entity): entity is NonNullable<typeof entity> => entity !== null);
        for (const entity of new Map(rowEntities.map(entity => [entity.id, entity])).values()) {
            await createMention(entity);
        }

        for (const [holder, account] of [[sourceHolder, sourceAccount], [targetHolder, targetAccount]] as const) {
            if (!holder) continue;
            const ownershipKey = `${holder.id}:${account.id}`;
            if (ownershipRelations.has(ownershipKey)) continue;
            ownershipRelations.add(ownershipKey);
            await createRelationship(holder.id, account.id, 'OWNS_ACCOUNT', {
                source: 'financial_csv',
            });
        }

        const transactionMetadata = {
            source: 'financial_csv',
            transactionId: field('transaction_id', 'transaction_reference', 'reference_id', 'txn_id') || null,
            transactionDate: field('transaction_datetime', 'transaction_date', 'date', 'timestamp') || null,
            amount: field('amount', 'transaction_amount', 'value') || null,
            currency: field('currency') || null,
            channel: field('channel', 'payment_method', 'mode') || null,
            status: field('status', 'transaction_status') || null,
            referenceNote: field('reference_note', 'description', 'narration', 'remarks') || null,
        };

        await createRelationship(
            sourceAccount.id,
            targetAccount.id,
            'ACCOUNT_TRANSFERRED_TO',
            transactionMetadata
        );
        savedTransfers += 1;
    }

    if (savedTransfers === 0) {
        throw new Error('No financial CSV rows contained both source and destination accounts');
    }

    console.log(`[extraction] Saved ${savedTransfers} financial transfers for evidence ID ${evidenceId}`);
}

async function extractPlainText(localPath: string): Promise<string> {
    return fs.readFileSync(localPath, 'utf-8');
}

function splitTextIntoBatches(text: string, maxChars: number): string[] {
    const batches: string[] = [];
    let batch = '';

    for (const line of text.split(/\r?\n/)) {
        if (batch && batch.length + line.length + 1 > maxChars) {
            batches.push(batch);
            batch = '';
        }

        batch = batch ? `${batch}\n${line}` : line;
    }

    if (batch) {
        batches.push(batch);
    }

    return batches;
}

type Entity = {
    id: number;
    type: string;
    text: string; 
    confidence: number;
    normalizedText: string;
    createdAt: Date;
    updatedAt: Date;

}

export async function modelExtraction(evidence_id: number, extractedText: string,case_id : number,batchCsvRows = false) {
    const evidence = await db.orm.public.Evidences.where({ id: evidence_id }).first();
    if (!evidence?.fileUrl) {
        console.error(`No fileUrl for evidence ID ${evidence_id}`);
        return;
    }

    const batches = batchCsvRows ? splitTextIntoBatches(extractedText, 4000) : [extractedText];
    const entityRegistry = new Map<string, any>();

    for (const [index, batch] of batches.entries()) {
        console.log(`[extraction] Processing batch ${index + 1}/${batches.length}`);
        const response = await axios.post(
            `${AI_SERVICE_URL}/extract-ner/re`,
            { text: batch, extractedText: batch },
            { timeout: 120000 }
        );

        if (response.status !== 200 || !response.data) {
            throw new Error(`AI extraction failed with status ${response.status}`);
        }

        const extraction = response.data.extracted_entities_relations;
        if (!extraction || !Array.isArray(extraction.entities) || !Array.isArray(extraction.relations)) {
            throw new Error('AI response does not contain extracted_entities_relations');
        }

        await saveEntitiesandRelationships(
            extraction.entities,
            extraction.relations,
            evidence.id,
            entityRegistry
        );
    }

    await saveExtractedDocument(evidence.id, extractedText);
    await generateEmbeddings(extractedText, evidence_id, case_id);
    console.log(`[extraction] Evidence ${evidence_id} successfully processed and saved.`);
}

async function saveEntitiesandRelationships(
    entities: any[],
    relations: any[],
    evidenceId: number,
    entityRegistry = new Map<string, any>()
) {
    // AI entity IDs (e1, e2, ...) -> PostgreSQL entity IDs
    const entityMap = new Map<string, number>();

    for (const entityData of entities) {
        const { text, type, confidence, id, start, end } = entityData;

        const entityText = String(text ?? "").trim();
        const entityType = String(type ?? "").trim();
        const normalizedText = entityText.toLowerCase();

        if (!entityText || !entityType || !id) {
            console.warn("Skipping invalid entity:", entityData);
            continue;
        }

        try {
            const registryKey = `${entityType}:${normalizedText}`;

            // Reuse an entity already resolved in this processing run.
            let entity = entityRegistry.get(registryKey);

            // Otherwise, look for a canonical entity in PostgreSQL.
            if (!entity) {
                entity = await db.orm.public.Entity
                    .where({ normalizedText, _type: entityType })
                    .first();
            }

            // Create the entity only when it does not exist.
            if (!entity) {
                entity = await db.orm.public.Entity.create({
                    text: entityText,
                    _type: entityType,
                    confidence,
                    normalizedText,
                    createdAt: Temporal.Now.instant(),
                    updatedAt: Temporal.Now.instant(),
                });
            }

            // Cache it for other mentions in this run.
            entityRegistry.set(registryKey, entity);
            await syncEntity(entity);

            // IMPORTANT: map the AI ID, not the entity text.
            entityMap.set(String(id), entity.id);

            // Each occurrence gets its own mention.
            const mention = await db.orm.public.EntityMention.create({
                entityId: entity.id,
                evidenceId,
                text: entityText,
                startOffset: start,
                endOffset: end,
                confidence,
                createdAt: Temporal.Now.instant(),
            });

            await syncEntityMention(mention);

        } catch (err) {
            console.error(
                `Error processing entity "${entityText}" (ID: ${id}):`,
                err
            );
        }
    }

    for (const rel of relations) {
        const sourceId = entityMap.get(String(rel.head));
        const targetId = entityMap.get(String(rel.tail));

        if (sourceId === undefined || targetId === undefined) {
            console.warn(
                "Skipping relationship due to missing entity mapping:",
                rel
            );
            continue;
        }

        try {
            let relationship = await db.orm.public.Relationship.where({
                sourceEntityId: sourceId,
                targetEntityId: targetId,
                _type: rel.type,
                evidenceId,
            }).first();
            if (!relationship) {
                relationship = await db.orm.public.Relationship.create({
                    sourceEntityId: sourceId,
                    targetEntityId: targetId,
                    _type: rel.type,
                    evidenceId,
                    confidence: rel.confidence ?? null,
                    metadata: {
                        derived: rel.derived ?? false,
                    },
                    createdAt: Temporal.Now.instant(),
                    updatedAt: Temporal.Now.instant(),
                });
            }
            await syncRelationship(relationship);

        } catch (err) {
            console.error("Error saving relationship:", rel, err);
        }
    }

    console.log(
        `Processed ${entities.length} entities and ` +
        `${relations.length} relationships for evidence ${evidenceId}`
    );
}
