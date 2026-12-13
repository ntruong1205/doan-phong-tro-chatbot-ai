ALTER TABLE violation_reports ADD COLUMN description TEXT;
ALTER TABLE listings ADD COLUMN admin_hidden BOOLEAN NOT NULL DEFAULT false;
UPDATE listings SET admin_hidden = true WHERE is_hidden AND EXISTS (
 SELECT 1 FROM handling_logs WHERE action='hide_listing' AND target_id=listings.id::text
);
