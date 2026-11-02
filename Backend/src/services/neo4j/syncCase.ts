import { neo4jDriver } from "../../config/neo4j.ts";

export async function syncCase(caseData : any) {
    const session = neo4jDriver.session();
    try {
        await session.run(
            `   MERGE (c:Case {caseId: $caseId})
            SET
                c.caseNumber = $caseNumber,
                c.title = $title,
                c.category = $category,
                c.threatLevel = $threatLevel,
                c.status = $status
            RETURN c`, {
            caseId: caseData.id,
            caseNumber: caseData.caseNumber,
            title: caseData.title,
            category: caseData.category,
            threatLevel: caseData.threatLevel,
            status: caseData.status
        }
        );
        console.log(`Synced case: ${caseData.caseNumber}`);
    } finally {
        await session.close();
    }
}

