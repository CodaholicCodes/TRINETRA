import { neo4jDriver } from "../../config/neo4j.ts";

export async function syncEntity(entity : any) {
    const session = neo4jDriver.session();
    try {
        await session.run(
            `
            MERGE (e:Entity {entityId: $entityId})
            SET
                e.text = $text,
                e.type = $type,
                e.confidence = $confidence
            `,
            {
                entityId: entity.id,
                text: entity.text,
                type: entity._type,
                confidence: entity.confidence ?? null
            }
        );

        console.log(`Synced entity: ${entity.text}`);
    } finally {
        await session.close();
    }
}

