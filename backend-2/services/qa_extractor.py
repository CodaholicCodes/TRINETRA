#from langchain_neo4j import Neo4jGraph
#url="neo4j://127.0.0.1:7687"
#username="neo4j"
#password="Krishna108"
#graph=Neo4jGraph(url=url,username=username,password=password)
#def query_resolver(query:str):
#    return {}

import re
from typing import List


def split_into_chunks(
    text: str,
    chunk_size: int = 20,
    overlap: int = 5
) -> List[str]:
    """
    Split text into meaningful chunks.

    Strategy:
        1. Split document into paragraphs.
        2. Split paragraphs into sentences.
        3. Combine sentences until chunk_size is reached.
        4. Split oversized sentences at word boundaries.
        5. Preserve overlap between consecutive chunks.

    chunk_size and overlap are measured in words.
    """

    if not text or not text.strip():
        return []

    if chunk_size <= 0:
        raise ValueError("chunk_size must be greater than 0")

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError("overlap must be >= 0 and < chunk_size")

    # Normalize line endings and whitespace, but preserve paragraph boundaries.
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    paragraphs = re.split(r"\n\s*\n", text.strip())

    chunks: List[str] = []
    current_sentences: List[str] = []
    current_word_count = 0

    def add_chunk(sentences: List[str]) -> None:
        content = " ".join(sentences).strip()
        if content:
            chunks.append(content)

    def split_long_sentence(sentence: str) -> List[str]:
        """Split a sentence that exceeds chunk_size at word boundaries."""
        words = sentence.split()
        parts = []

        for start in range(0, len(words), chunk_size):
            part = " ".join(words[start:start + chunk_size])
            if part:
                parts.append(part)

        return parts

    def get_overlap_words(sentences: List[str]) -> List[str]:
        """Get the last `overlap` words from the previous chunk."""
        if overlap == 0:
            return []

        words = " ".join(sentences).split()
        return words[-overlap:]

    def flush_chunk() -> None:
        nonlocal current_sentences, current_word_count

        if current_sentences:
            add_chunk(current_sentences)

    for paragraph in paragraphs:

        paragraph = paragraph.strip()

        if not paragraph:
            continue

        # Split paragraph into sentences.
        sentences = re.split(
            r'(?<=[.!?])\s+',
            paragraph
        )

        for sentence in sentences:

            sentence = sentence.strip()

            if not sentence:
                continue

            sentence_words = sentence.split()
            sentence_size = len(sentence_words)

            # Handle a sentence larger than the chunk limit.
            if sentence_size > chunk_size:

                flush_chunk()

                # Preserve context from the previous chunk.
                previous_overlap = get_overlap_words(current_sentences)

                current_sentences = []
                current_word_count = 0

                # Split oversized sentence into word groups.
                parts = split_long_sentence(sentence)

                for index, part in enumerate(parts):

                    part_words = part.split()

                    # Add overlap from the preceding part.
                    if index > 0 and overlap > 0:
                        previous_words = parts[index - 1].split()
                        context = previous_words[-overlap:]

                        combined = context + part_words
                        add_chunk([" ".join(combined)])

                    else:
                        add_chunk([part])

                # Start a fresh chunk after oversized sentence.
                current_sentences = []
                current_word_count = 0
                continue

            # Check if this sentence fits in the current chunk.
            if current_word_count + sentence_size <= chunk_size:

                current_sentences.append(sentence)
                current_word_count += sentence_size

            else:
                # Save the current chunk.
                flush_chunk()

                # Carry overlap words into the next chunk.
                previous_words = get_overlap_words(current_sentences)

                current_sentences = (
                    [" ".join(previous_words)]
                    if previous_words else []
                )

                current_word_count = len(previous_words)

                # Add the new sentence.
                current_sentences.append(sentence)
                current_word_count += sentence_size

        
    flush_chunk()

    return chunks
