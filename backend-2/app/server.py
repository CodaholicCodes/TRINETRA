import os
from typing import Optional

import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel
from gliner2.joint_ie import JointIEEngine

from services.qa_extractor import split_into_chunks
# ============================================================
# GLiNER2.5 Joint Information Extraction
# ============================================================



print("Loading GLiNER2.5 model...")

joint = JointIEEngine.from_pretrained(
    "fastino/gliner2.5-multi-v1"
)

print("GLiNER2.5 model loaded successfully!")


# ============================================================
# FastAPI
# ============================================================

app = FastAPI(
    title="Criminal Analysis NLP Service",
    description="NER + Relation Extraction + CDR extraction",
    version="1.0.0"
)


# ============================================================
# Request Models
# ============================================================

class ExtractionRequest(BaseModel):
    extractedText: Optional[str] = None
    text: Optional[str] = None


class ExtractCSV(BaseModel):
    path: str


# ============================================================
# Utility
# ============================================================

def clean_value(value):
    if value is None or pd.isna(value):
        return ""

    return str(value).strip()


# ============================================================
# GLiNER2.5 NER + Relation Extraction
# ============================================================

@app.post("/extract-ner/re")
def model_extraction(payload: ExtractionRequest):

    text = (payload.extractedText or payload.text or "").strip()
    if not text:
        return {
            "text": "",
            "extracted_entities_relations": {
                "entities": [],
                "relations": []
            }
        }

    # --------------------------------------------------------
    # Create JointIE schema
    # --------------------------------------------------------

    schema = joint.create_schema()

    # --------------------------------------------------------
    # Entity Types
    # --------------------------------------------------------

    schema = schema.entities([
        "person",
        "organization",
        "location",
        "phone_number",
        "bank_account",
        "upi_id",
        "vehicle",
        "email",
        "ip_address",
        "date",
        "money",
        "crime",
        "weapon",
        "case_id",
        "police_station",
        "court"
    ])

    # --------------------------------------------------------
    # Relations
    # --------------------------------------------------------

    # Person -> Person
    schema = schema.relation(
        "called",
        "person",
        "person"
    )

    schema = schema.relation(
        "communicated_with",
        "person",
        "person"
    )

    schema = schema.relation(
        "associated_with",
        "person",
        "person"
    )

    # Person -> Organization
    schema = schema.relation(
        "member_of",
        "person",
        "organization"
    )

    schema = schema.relation(
        "works_for",
        "person",
        "organization"
    )

    # Person -> Location
    schema = schema.relation(
        "located_at",
        "person",
        "location"
    )

    schema = schema.relation(
        "visited",
        "person",
        "location"
    )

    # Person -> Phone
    schema = schema.relation(
        "used_phone",
        "person",
        "phone_number"
    )

    # Person -> Vehicle
    schema = schema.relation(
        "used_vehicle",
        "person",
        "vehicle"
    )

    # Person -> Bank Account
    schema = schema.relation(
        "transferred_to",
        "person",
        "bank_account"
    )

    schema = schema.relation(
        "owns_account",
        "person",
        "bank_account"
    )

    # Bank account -> Bank account
    schema = schema.relation(
        "account_transferred_to",
        "bank_account",
        "bank_account"
    )

    # Bank account -> Money
    schema = schema.relation(
        "transferred_amount",
        "bank_account",
        "money"
    )

    # Person -> UPI / Crime
    schema = schema.relation(
        "used_upi",
        "person",
        "upi_id"
    )

    schema = schema.relation(
        "involved_in",
        "person",
        "crime"
    )

    # --------------------------------------------------------
    # Run Joint Extraction
    # --------------------------------------------------------

    results = joint.extract(
        text,
        schema=schema
    )

    # --------------------------------------------------------
    # Return result
    # --------------------------------------------------------

    return {
        "text": text,
        "extracted_entities_relations": results
    }


# ============================================================
# CDR CSV Extraction
# ============================================================

@app.post("/extract-csv")
def extract_csv(payload: ExtractCSV):
    try:
        if not payload.path or not os.path.exists(payload.path):
            return {
                "error": "CSV file not found",
                "records": []
            }

        df = pd.read_csv(
            payload.path,
            dtype=str,
            keep_default_na=False
        )
    except Exception as exc:
        return {
            "error": str(exc),
            "records": []
        }

    records = [
        {
            str(column): clean_value(value)
            for column, value in row.items()
        }
        for row in df.to_dict(orient="records")
    ]

    records = [
        record for record in records
        if any(value for value in record.values())
    ]

    return {"records": records}

#class Query(BaseModel):
#    query:str
#@app.get('/ask-query')
#def ask_query(payload : Query):
#    query_result=query_resolver(payload.query)


import ollama
class TextToEmbed(BaseModel):
    extractedText:str
@app.post('/embed-text')
def embed_text(payload : TextToEmbed):
    
    try:
        if not payload.extractedText or not payload.extractedText.strip():
            return {
                "error": "No text provided for embedding",
                "embeddings": [],
                "chunks": []
            }
        chunks=split_into_chunks(payload.extractedText)
        if not chunks:
            return {
                "error": "No chunks could be created from the provided text",
                "embeddings": [],
                "chunks": []
            }
        batch=ollama.embed(model="nomic-embed-text",input=chunks)
        embeddings=batch['embeddings']
        chunk_embeddings=[]
        for index,chunk in enumerate(chunks):
            chunk_embeddings.append({
                "chunk":chunk,
                "embedding":embeddings[index],
                "index":index
            })
        return chunk_embeddings
    except Exception as exc:
        print(f"Error during embedding: {exc}")
        return {
            "error": str(exc),
            "embeddings": [],
            "chunks": []
        }
            
     
  