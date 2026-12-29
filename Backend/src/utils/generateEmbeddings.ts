import axios from "axios";
import { db } from "../prisma/db.ts";

const AI_SERVICE_URL = (process.env.AI_SERVICE_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

interface ChunkEmbedding {
    chunk: string;
    embedding: number[];
    index: number;
}
export async function generateEmbeddings(extractedText: string, evidence_id: number, case_id: number) {
    try {
        if (!extractedText || !evidence_id || !case_id)
            throw new Error("Invalid data provided");
        const response = await axios.post<ChunkEmbedding[]>(`${AI_SERVICE_URL}/embed-text`, {
            extractedText
        });
        const chunk_embeddings = response.data;
        if (chunk_embeddings && Array.isArray(chunk_embeddings)) {
            for (let i = 0; i < chunk_embeddings.length; i++) {
                const data: ChunkEmbedding = chunk_embeddings[i];
                await db.orm.public.EvidenceChunks.create({
                    caseId: case_id,
                    evidenceId: evidence_id,
                    chunkIndex: data.index,
                    content: data.chunk,
                    embedding: data.embedding,
                });

            }
        }
    } catch (err) {
        console.error(err);

    }
}