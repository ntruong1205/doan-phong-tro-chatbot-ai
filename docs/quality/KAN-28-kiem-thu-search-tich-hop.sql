-- KAN-28: chay tren DB test rong da migrate, fixture duoc rollback.
-- Dữ liệu mẫu. Chạy trên CSDL kiểm thử vừa migrate.
BEGIN;
INSERT INTO nguoi_dung (ma_nguoidung,email,matkhau,vaitro) VALUES ('00000000-0000-4000-8000-000000000001','owner@example.invalid','sample-only','landlord');
INSERT INTO areas (id,code,name) VALUES (1,'A','Khu A'), (2,'B','Khu B');
INSERT INTO amenities (id,code,name) VALUES (1,'wifi','Wi-Fi'), (2,'ac','Máy lạnh');
INSERT INTO listings (id,owner_id,is_hidden,is_available)
SELECT i,'00000000-0000-4000-8000-000000000001'::uuid,i=4,i<>5 FROM generate_series(1,8) AS g(i);

INSERT INTO listing_versions
    (id,listing_id,version_no,area_id,title,description,monthly_rent_vnd,size_m2,
     address,latitude,longitude,contact_encrypted,status)
SELECT i,i,1,CASE WHEN i=3 THEN 2 ELSE 1 END,'Mẫu '||i,'Mẫu',
       CASE WHEN i=2 THEN 3000000 ELSE 2500000 END,20,'Mẫu',10,106,'sample',
       CASE i WHEN 6 THEN 'rejected' WHEN 7 THEN 'pending_review' ELSE 'approved' END::listing_status
FROM generate_series(1,8) AS g(i);
INSERT INTO listing_versions
    (id,listing_id,version_no,area_id,title,description,monthly_rent_vnd,size_m2,
     address,contact_encrypted,status)
VALUES (9,8,2,1,'Mẫu sửa','Mẫu',4000000,20,'Mẫu','sample','pending_review');
INSERT INTO listing_amenities SELECT i,1 FROM generate_series(1,8) AS g(i);
INSERT INTO listing_amenities VALUES (1,2),(3,2),(8,2);

DO $$
BEGIN
    IF ARRAY(SELECT listing_id FROM search_rooms() ORDER BY listing_id) <> ARRAY[1,2,3]::bigint[]
       OR ARRAY(SELECT listing_id FROM search_rooms(1,2500000,3000000,ARRAY[1,2])) <> ARRAY[1]::bigint[]
       OR ARRAY(SELECT listing_id FROM search_rooms(1,3000000,3000000)) <> ARRAY[2]::bigint[]
       OR ARRAY(SELECT listing_id FROM search_rooms(2)) <> ARRAY[3]::bigint[]
       OR EXISTS (SELECT FROM search_rooms(NULL,NULL,2499999))
       OR EXISTS (SELECT FROM search_rooms(NULL,NULL,NULL,ARRAY[99]))
    THEN RAISE EXCEPTION 'Unexpected search results'; END IF;

    BEGIN
        UPDATE listing_versions SET monthly_rent_vnd=0 WHERE id=1;
        RAISE EXCEPTION 'Zero rent accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        UPDATE listing_versions SET latitude=NULL WHERE id=1;
        RAISE EXCEPTION 'Incomplete coordinates accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
END $$;
EXPLAIN SELECT * FROM search_rooms(1,2500000,3000000,ARRAY[1,2]::bigint[]);
ROLLBACK;

