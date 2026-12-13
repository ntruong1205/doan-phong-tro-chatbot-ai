CREATE TABLE chat_conversations (
 id UUID PRIMARY KEY,
 student_id UUID NOT NULL REFERENCES nguoi_dung(ma_nguoidung) ON DELETE CASCADE,
 updated_at TIMESTAMPTZ(3) NOT NULL DEFAULT now()
);
CREATE INDEX chat_owner_idx ON chat_conversations(student_id, updated_at DESC);
CREATE TABLE chat_messages (
 id BIGSERIAL PRIMARY KEY,
 conversation_id UUID NOT NULL REFERENCES chat_conversations(id) ON DELETE CASCADE,
 role TEXT NOT NULL CHECK (role IN ('student','assistant')),
 ciphertext TEXT NOT NULL,
 created_at TIMESTAMPTZ(3) NOT NULL DEFAULT now()
);
CREATE INDEX chat_thread_idx ON chat_messages(conversation_id,id);
CREATE INDEX chat_time_idx ON chat_messages(created_at);
