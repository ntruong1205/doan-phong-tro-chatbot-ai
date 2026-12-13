ALTER TABLE listing_versions ADD COLUMN room_type TEXT CHECK (room_type IN ('room','studio','apartment','shared'));
CREATE TABLE contact_logs (
 id BIGSERIAL PRIMARY KEY,
 student_id UUID NOT NULL REFERENCES nguoi_dung(ma_nguoidung) ON DELETE CASCADE,
 listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
 viewed_at TIMESTAMPTZ(6) NOT NULL DEFAULT now()
);
CREATE INDEX contact_logs_student_idx ON contact_logs(student_id, viewed_at DESC);
