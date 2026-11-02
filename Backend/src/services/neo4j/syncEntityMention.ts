import { neo4jDriver } from "../../config/neo4j.ts";

export async function syncEntityMention(mention: any) {
    const session = neo4jDriver.session();

    try {
        console.log(
            "Syncing mention:",
            "entityId =", mention.entityId,
            "evidenceId =", mention.evidenceId,
            "text =", mention.text
        );

        const result = await session.run(
            `
            MERGE (e:Entity {entityId: $entityId})
            SET e.text = COALESCE(e.text, $text)

            MERGE (ev:Evidence {evidenceId: $evidenceId})
            SET ev.evidenceId = $evidenceId

            MERGE (ev)-[m:MENTIONS]->(e)
            SET
                m.text = $text,
                m.confidence = $confidence,
                m.startOffset = $startOffset,
                m.endOffset = $endOffset

            RETURN ev, e, m
            `,
            {
                entityId: mention.entityId,
                evidenceId: mention.evidenceId,
                text: mention.text ?? "",
                confidence: mention.confidence ?? null,
                startOffset: mention.startOffset ?? null,
                endOffset: mention.endOffset ?? null
            }
        );

        console.log(
            "Mention query records:",
            result.records.length
        );

        console.log(
            `Synced entity mention: ${mention.text}`
        );

    } catch (err) {
        console.error(
            "Error syncing entity mention to Neo4j:",
            err
        );
        throw err;
    } finally {
        await session.close();
    }
}