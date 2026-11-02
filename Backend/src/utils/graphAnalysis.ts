import axios from "axios";
import { neo4jDriver } from "../config/neo4j.ts";

export async function graphAnalysis(question: string, caseId: number) {
    try {
       const response = await axios.post(
                  'http://localhost:8000/extract-ner/re',
                  { text: question, extractedText: question },
                  { timeout: 120000 }
        );
        
        const extractedData = response.data.extracted_entities_relations;
        console.log('Extracted Entities and Relationships:', extractedData);
        const matchingEntities = [];
        const session= neo4jDriver.session();
        for (const entity of extractedData.entities) {
            const result = await session.run(`
                MATCH (e:Entity)
                WHERE toLower(trim(e.text)) = toLower(trim($entityText))
                AND e.type = $entityType
                RETURN
                    e.entityId AS entityId,
                    e.text AS text,
                    e.type AS type,
                    e.confidence AS confidence`,
                {
                    entityText: entity.text.toLowerCase().trim(),
                    entityType: entity.type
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
            MATCH (e:Entity)
            WHERE e.entityId IN $entityIds
            
            OPTIONAL MATCH (e)-[r]-(connected:Entity)
            
            RETURN
                e.entityId AS entityId,
                e.text AS entity,
                type(r) AS relationship,
                properties(r) AS relationshipProperties,
                connected.entityId AS connectedEntityId,
                connected.text AS connectedEntity,
                connected.type AS connectedEntityType`, {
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
}
}