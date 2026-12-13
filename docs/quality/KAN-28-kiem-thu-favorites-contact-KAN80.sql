-- KAN-28 follow-up for KAN-80 discovery schema.
-- Run only against a freshly migrated, isolated PostgreSQL test database.
-- All fixture rows roll back. No real account/contact data is used.
BEGIN;

INSERT INTO nguoi_dung(ma_nguoidung,email,matkhau,vaitro) VALUES
  ('00000000-0000-4000-8000-000000000028','kan28-student-a@example.invalid','SAMPLE-ONLY','student'),
  ('00000000-0000-4000-8000-000000000029','kan28-student-b@example.invalid','SAMPLE-ONLY','student'),
  ('00000000-0000-4000-8000-000000000030','kan28-owner@example.invalid','SAMPLE-ONLY','landlord');

INSERT INTO areas(code,name) VALUES ('KAN28-QA-AREA','Khu giả lập KAN-28');

INSERT INTO listings(id,owner_id) VALUES
  (928001,'00000000-0000-4000-8000-000000000030'),
  (928002,'00000000-0000-4000-8000-000000000030');

INSERT INTO listing_versions
  (id,listing_id,version_no,area_id,title,description,monthly_rent_vnd,size_m2,
   address,latitude,longitude,contact_encrypted,status)
SELECT 928101,928001,1,id,'Tin mẫu A','Mô tả giả',2500000,18,
       'Địa chỉ giả',10.000100,106.000100,'SAMPLE-ENCRYPTED','approved'
FROM areas WHERE code='KAN28-QA-AREA';
INSERT INTO listing_versions
  (id,listing_id,version_no,area_id,title,description,monthly_rent_vnd,size_m2,
   address,latitude,longitude,contact_encrypted,status)
SELECT 928102,928002,1,id,'Tin mẫu B','Mô tả giả',2800000,20,
       'Địa chỉ giả',10.000200,106.000200,'SAMPLE-ENCRYPTED','approved'
FROM areas WHERE code='KAN28-QA-AREA';

-- Each different student/listing pair is allowed. Same pair must be unique.
INSERT INTO favorites(student_id,listing_id) VALUES
  ('00000000-0000-4000-8000-000000000028',928001),
  ('00000000-0000-4000-8000-000000000029',928001),
  ('00000000-0000-4000-8000-000000000028',928002);

DO $$
DECLARE actual_count INTEGER;
BEGIN
  SELECT count(*) INTO actual_count FROM favorites;
  IF actual_count <> 3 THEN RAISE EXCEPTION 'Expected 3 distinct favorite pairs, found %', actual_count; END IF;

  BEGIN
    INSERT INTO favorites(student_id,listing_id) VALUES ('00000000-0000-4000-8000-000000000028',928001);
    RAISE EXCEPTION 'Duplicate favorite pair was accepted';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;

  BEGIN
    INSERT INTO favorites(student_id,listing_id) VALUES ('00000000-0000-4000-8000-000000000028',999928001);
    RAISE EXCEPTION 'Favorite referencing a missing listing was accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;

  BEGIN
    INSERT INTO favorites(student_id,listing_id) VALUES ('00000000-0000-4000-8000-000000000099',928001);
    RAISE EXCEPTION 'Favorite referencing a missing student was accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
END $$;

INSERT INTO contact_requests(student_id,listing_id,message)
VALUES ('00000000-0000-4000-8000-000000000028',928001,'Nội dung liên hệ mẫu');

DO $$
BEGIN
  IF (SELECT count(*) FROM contact_requests) <> 1 THEN
    RAISE EXCEPTION 'Expected one contact request fixture';
  END IF;

  BEGIN
    INSERT INTO contact_requests(student_id,listing_id,message)
    VALUES ('00000000-0000-4000-8000-000000000028',999928001,'Tin không tồn tại');
    RAISE EXCEPTION 'Contact request referencing a missing listing was accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;

  BEGIN
    INSERT INTO contact_requests(student_id,listing_id,message)
    VALUES ('00000000-0000-4000-8000-000000000099',928001,'Sinh viên không tồn tại');
    RAISE EXCEPTION 'Contact request referencing a missing student was accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;

  BEGIN
    INSERT INTO contact_requests(student_id,listing_id,message)
    VALUES ('00000000-0000-4000-8000-000000000028',928001,'   ');
    RAISE EXCEPTION 'Blank contact request was accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;

  BEGIN
    INSERT INTO contact_requests(student_id,listing_id,message)
    VALUES ('00000000-0000-4000-8000-000000000028',928001,repeat('x',301));
    RAISE EXCEPTION 'Contact request over 300 characters was accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
END $$;

ROLLBACK;
