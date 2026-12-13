CREATE TABLE listing_drafts (
 id BIGSERIAL PRIMARY KEY,
 owner_id UUID NOT NULL REFERENCES nguoi_dung(ma_nguoidung) ON DELETE CASCADE,
 ciphertext TEXT NOT NULL,
 updated_at TIMESTAMPTZ(3) NOT NULL DEFAULT now()
);
CREATE INDEX listing_draft_owner_idx ON listing_drafts(owner_id,updated_at DESC);
