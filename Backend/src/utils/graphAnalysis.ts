import axios from "axios";
import { neo4jDriver } from "../config/neo4j.ts";

const AI_SERVICE_URL = (process.env.AI_SERVICE_URL || "http://localhost:8000").replace(/\/+$/, "");

export async function graphAnalysis(question: string, caseId: number) {
    const session = neo4jDriver.session();
    try {
        const response = await axios.post(
            `${AI_SERVICE_URL}/extract-ner/re`,
            { text: question, extractedText: question },
            { timeout: 120000 }
        );

        const extractedData = response.data?.extracted_entities_relations;
        console.log('Extracted Entities and Relationships:', extractedData);
        const entities = Array.isArray(extractedData?.entities) ? extractedData.entities : [];
        const matchingEntities = [];

        for (const entity of entities) {
            const entityText = String(entity?.text ?? "").trim();
            const entityType = String(entity?.type ?? "").trim();
            if (!entityText || !entityType) continue;

            const result = await session.run(`
                MATCH (c:Case {caseId: $caseId})-[:HAS_EVIDENCE]->(:Evidence)-[:MENTIONS]->(e:Entity)
                WHERE toLower(trim(e.text)) = toLower(trim($entityText))
                AND e.type = $entityType
                RETURN DISTINCT
                    e.entityId AS entityId,
                    e.text AS text,
                    e.type AS type,
                    e.confidence AS confidence`,
                {
                    caseId,
                    entityText: entityText.toLowerCase(),
                    entityType
                }
            );
            if (result.records.length > 0) {
                const record = result.records[0];
                matchingEntities.push({
                    entityId: record.get('entityId'),
                    text: record.get('text'),
                    type: record.get('type'),
                    confidence: record.get('confidence')
                });
            }
        }

        const relationships_involved = [];
        for (const entity of matchingEntities) {
            const result = await session.run(`
            MATCH (c:Case {caseId: $caseId})-[:HAS_EVIDENCE]->(ev:Evidence)
            WITH collect(ev.evidenceId) AS caseEvidenceIds
            MATCH (e:Entity)
            WHERE e.entityId IN $entityIds

            OPTIONAL MATCH (e)-[r]-(connected:Entity)
            WHERE r.evidenceId IN caseEvidenceIds

            RETURN
                e.entityId AS entityId,
                e.text AS entity,
                type(r) AS relationship,
                properties(r) AS relationshipProperties,
                connected.entityId AS connectedEntityId,
                connected.text AS connectedEntity,
                connected.type AS connectedEntityType`, {
                caseId,
                entityIds: [entity.entityId]
            });
            const relations = result.records.map(record => {
                return {
                    entityId: record.get('entityId'),
                    entity: record.get('entity'),
                    relationship: record.get('relationship'),
                    relationshipProperties: record.get('relationshipProperties'),
                    connectedEntityId: record.get('connectedEntityId'),
                    connectedEntity: record.get('connectedEntity'),
                    connectedEntityType: record.get('connectedEntityType')
                };
            });
            relationships_involved.push(...relations);
        }
        return relationships_involved;
    } catch (err) {
        console.error('Error during graph analysis:', err);
        throw err;
    } finally {
        await session.close();
    }
}