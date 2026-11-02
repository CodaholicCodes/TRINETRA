import { neo4jDriver } from "../../config/neo4j.ts";

const ALLOWED_RELATIONSHIPS = new Set([
    "VISITED",
    "CALLED",
    "MET",
    "MET_WITH",
    "KNOWS",
    "OWNS",
    "OWNS_ACCOUNT",
    "WORKS_WITH",
    "WORKS_FOR",
    "MEMBER_OF",
    "LOCATED_AT",
    "TRANSFERRED_TO",
    "ACCOUNT_TRANSFERRED_TO",
    "TRANSFERRED_AMOUNT",
    "USED_UPI",
    "INVOLVED_IN",
    "COMMUNICATED_WITH",
    "ASSOCIATED_WITH",
    "TRANSACTION_WITH",
    "RELATED_TO"
]);

export async function syncRelationship(
    relationship: any
) {
    const type = String(relationship._type).toUpperCase();

    if (!ALLOWED_RELATIONSHIPS.has(type)) {
        console.warn(`Unsupported relationship: ${type}`);
        return;
    }

    const session = neo4jDriver.session();

    try {

        const query = `
            MATCH (source:Entity {entityId: $sourceId})
            MATCH (target:Entity {entityId: $targetId})

            MERGE (source)-[r:${type} {relationshipId: $relationshipId}]->(target)

            SET
                r.evidenceId = $evidenceId,
                r.confidence = $confidence,
                r.metadataJson = $metadataJson

            RETURN source, r, target
        `;

        await session.run(query, {
            relationshipId: relationship.id,
            sourceId: relationship.sourceEntityId,
            targetId: relationship.targetEntityId,
            evidenceId: relationship.evidenceId,
            confidence: relationship.confidence ?? null,
            metadataJson: relationship.metadata == null
                ? null
                : JSON.stringify(relationship.metadata)
        });

        console.log(
            `Relationship synced: ${relationship.sourceEntityId} -${type}-> ${relationship.targetEntityId}`
        );

    } finally {
        await session.close();
    }
}