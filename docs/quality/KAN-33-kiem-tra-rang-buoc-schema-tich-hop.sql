-- KAN-33: kiểm tra ràng buộc schema Prisma tích hợp KAN-73/76.
-- Chỉ chạy trên PostgreSQL 17 cô lập đã áp dụng migrations; mọi fixture được rollback.
-- Không tạo reviews/seed sản phẩm và không chạy trên database dùng chung.
\set ON_ERROR_STOP on
BEGIN;

DO $$
BEGIN
    IF to_regclass('public.nguoi_dung') IS NULL
       OR to_regclass('public.listings') IS NULL
       OR to_regclass('public.listing_versions') IS NULL
       OR to_regclass('public.listing_images') IS NULL
       OR to_regclass('public.listing_amenities') IS NULL
       OR to_regclass('public.moderation_logs') IS NULL THEN
        RAISE EXCEPTION 'Required integrated KAN-73/76 tables are missing';
    END IF;
    IF to_regclass('public.users') IS NOT NULL THEN
        RAISE EXCEPTION 'Unexpected second users table';
    END IF;
    IF to_regclass('public.reviews') IS NOT NULL THEN
        RAISE EXCEPTION 'Unexpected reviews table: KAN-33 must not add it';
    END IF;
END $$;

INSERT INTO nguoi_dung (ma_nguoidung,email,matkhau,vaitro) VALUES
 ('00000000-0000-4000-8000-000000003301','student-a@example.invalid','sample-only','student'),
 ('00000000-0000-4000-8000-000000003302','landlord-a@example.invalid','sample-only','landlord'),
 ('00000000-0000-4000-8000-000000003303','admin-a@example.invalid','sample-only','admin');
INSERT INTO areas (id,code,name) VALUES (933001,'t33-a','Khu mẫu KAN-33');
INSERT INTO amenities (id,code,name) VALUES (933001,'t33-wifi','Wi-Fi mẫu KAN-33');
INSERT INTO listings (id,owner_id) VALUES
 (933001,'00000000-0000-4000-8000-000000003302');
INSERT INTO listing_versions
 (id,listing_id,version_no,area_id,title,description,monthly_rent_vnd,size_m2,
  address,latitude,longitude,contact_encrypted,status)
VALUES (933001,933001,1,933001,'Phòng giả lập KAN-33','Dữ liệu kiểm thử',2500000,20,
        'Địa chỉ giả lập',10,106,'sample-only','approved');
INSERT INTO listing_images (id,version_id,object_key,position)
VALUES (933001,933001,'kan33-fixture/image-1',0);
INSERT INTO listing_amenities (version_id,amenity_id) VALUES (933001,933001);
INSERT INTO moderation_logs (id,version_id,moderator_id,decision,reason)
VALUES (933001,933001,'00000000-0000-4000-8000-000000003303','approved',NULL);

DO $$
BEGIN
    -- PK / UNIQUE
    BEGIN
        INSERT INTO nguoi_dung (ma_nguoidung,email,matkhau,vaitro)
        VALUES ('00000000-0000-4000-8000-000000003301','duplicate@example.invalid','sample-only','student');
        RAISE EXCEPTION 'T33 assertion: duplicate primary key was accepted';
    EXCEPTION WHEN unique_violation THEN NULL; END;
    BEGIN
        INSERT INTO listing_versions
         (listing_id,version_no,area_id,title,description,monthly_rent_vnd,size_m2,address,contact_encrypted,status)
        VALUES (933001,1,933001,'Bản trùng','Dữ liệu',2500000,20,'Địa chỉ','sample-only','draft');
        RAISE EXCEPTION 'T33 assertion: duplicate listing/version was accepted';
    EXCEPTION WHEN unique_violation THEN NULL; END;
    BEGIN
        INSERT INTO listing_images (version_id,object_key,position)
        VALUES (933001,'kan33-fixture/duplicate-position',0);
        RAISE EXCEPTION 'T33 assertion: duplicate image position was accepted';
    EXCEPTION WHEN unique_violation THEN NULL; END;
    BEGIN
        INSERT INTO listing_amenities (version_id,amenity_id) VALUES (933001,933001);
        RAISE EXCEPTION 'T33 assertion: duplicate listing/amenity was accepted';
    EXCEPTION WHEN unique_violation THEN NULL; END;

    -- FK
    BEGIN
        INSERT INTO listings (owner_id) VALUES ('00000000-0000-4000-8000-000000003399');
        RAISE EXCEPTION 'T33 assertion: missing listing owner was accepted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
    BEGIN
        INSERT INTO listing_images (version_id,object_key,position)
        VALUES (939999,'kan33-fixture/orphan',0);
        RAISE EXCEPTION 'T33 assertion: orphan listing image was accepted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;

    -- CHECK / NOT NULL
    BEGIN
        INSERT INTO listing_versions
         (listing_id,version_no,area_id,title,description,monthly_rent_vnd,size_m2,address,contact_encrypted,status)
        VALUES (933001,2,933001,'Giá 0','Dữ liệu',0,20,'Địa chỉ','sample-only','draft');
        RAISE EXCEPTION 'T33 assertion: zero rent was accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        INSERT INTO listing_versions
         (listing_id,version_no,area_id,title,description,monthly_rent_vnd,size_m2,address,contact_encrypted,status)
        VALUES (933001,2,933001,'Diện tích 0','Dữ liệu',2500000,0,'Địa chỉ','sample-only','draft');
        RAISE EXCEPTION 'T33 assertion: zero area was accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        INSERT INTO listing_versions
         (listing_id,version_no,area_id,title,description,monthly_rent_vnd,size_m2,address,contact_encrypted,status)
        VALUES (933001,0,933001,'Version 0','Dữ liệu',2500000,20,'Địa chỉ','sample-only','draft');
        RAISE EXCEPTION 'T33 assertion: non-positive version was accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        INSERT INTO listing_versions
         (listing_id,version_no,area_id,title,description,monthly_rent_vnd,size_m2,address,latitude,longitude,contact_encrypted,status)
        VALUES (933001,2,933001,'Tọa độ sai','Dữ liệu',2500000,20,'Địa chỉ',91,106,'sample-only','draft');
        RAISE EXCEPTION 'T33 assertion: invalid latitude was accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        INSERT INTO listing_versions
         (listing_id,version_no,area_id,title,description,monthly_rent_vnd,size_m2,address,latitude,longitude,contact_encrypted,status)
        VALUES (933001,2,933001,'Thiếu tọa độ','Dữ liệu',2500000,20,'Địa chỉ',10,NULL,'sample-only','draft');
        RAISE EXCEPTION 'T33 assertion: incomplete coordinate pair was accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        INSERT INTO moderation_logs (version_id,moderator_id,decision,reason)
        VALUES (933001,'00000000-0000-4000-8000-000000003303','rejected','   ');
        RAISE EXCEPTION 'T33 assertion: rejected moderation with blank reason was accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
END $$;

ROLLBACK;
