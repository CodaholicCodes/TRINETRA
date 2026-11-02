import { neo4jDriver } from "../../config/neo4j.ts";

export async function syncEvidence(evidence: any) {
     const session = neo4jDriver.session();
    try {
        const result = await session.run(
            `
            MATCH (c:Case {caseId: $caseId})
            MERGE (e:Evidence {evidenceId: $evidenceId})
            SET
                e.fileName = $fileName,
                e.fileType = $fileType,
                e.evidenceType = $evidenceType,
                e.description = $description,
                e.processingStatus = $processingStatus
            MERGE (c)-[:HAS_EVIDENCE]->(e)
            RETURN e
            `,
            {
                fileName: evidence.fileName,
                fileType: evidence.fileType,
                evidenceType: evidence.evidenceType,
                description: evidence.description,
                processingStatus: evidence.processingStatus,
                evidenceId: evidence.id,
                caseId: evidence.caseId
            }
        );

        if (result.records.length === 0) {
            throw new Error(`Case ${evidence.case_id} is missing from Neo4j; evidence ${evidence.id} was not linked`);
        }

        console.log(`Synced evidence: ${evidence.fileName}`);
        console.log(`Evidence query records: ${result.records.length}`);
    } catch (err) {
        console.error('Error syncing evidence to Neo4j:', err);
        throw err;
    } finally {
        await session.close();
    }
}