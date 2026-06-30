CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS knowledge_documents (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  type text NOT NULL,
  created_at timestamptz NOT NULL,
  chunk_count integer NOT NULL
);

CREATE TABLE IF NOT EXISTS knowledge_chunks (
  id uuid PRIMARY KEY,
  document_id uuid NOT NULL REFERENCES knowledge_documents(id) ON DELETE CASCADE,
  source_name text NOT NULL,
  chunk_index integer NOT NULL,
  content text NOT NULL,
  embedding vector(512) NOT NULL,
  created_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS knowledge_chunks_document_idx ON knowledge_chunks(document_id, chunk_index);
CREATE INDEX IF NOT EXISTS knowledge_chunks_embedding_idx ON knowledge_chunks USING hnsw (embedding vector_cosine_ops);

CREATE TABLE IF NOT EXISTS qa_logs (
  id uuid PRIMARY KEY,
  conversation_id uuid,
  channel text NOT NULL,
  question text NOT NULL,
  answer text NOT NULL,
  references_json jsonb NOT NULL DEFAULT '[]',
  hit boolean NOT NULL,
  handoff_required boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
