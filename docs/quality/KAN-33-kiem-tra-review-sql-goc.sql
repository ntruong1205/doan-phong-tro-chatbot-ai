-- KAN-33-REMED-01 supplementary assertions against original KAN-32 SQL schema.
-- Run only after 001_up.sql on a disposable PostgreSQL 17 database.
-- All sample rows are synthetic and rolled back. This does not test Prisma schema.
\set ON_ERROR_STOP on
BEGIN;

INSERT INTO users (id,email_normalized,password_hash,role,status) VALUES
 (101,'owner-t33@example.invalid','sample-only','owner','active'),
 (102,'student-a-t33@example.invalid','sample-only','student','active'),
 (103,'student-b-t33@example.invalid','sample-only','student','active');
INSERT INTO listings (id,owner_id,is_hidden,is_available) VALUES
 (101,101,false,true), -- X
 (102,101,false,true); -- Y

DO $$
DECLARE
    review_count integer;
BEGIN
    -- T33-13: A reviews X once; the same student/listing pair must be unique.
    INSERT INTO reviews (id,student_id,listing_id,rating) VALUES (101,102,101,5);
    RAISE NOTICE 'T33-13-A: PASS first review for student A/listing X accepted';

    BEGIN
        INSERT INTO reviews (id,student_id,listing_id,rating) VALUES (102,102,101,4);
        RAISE EXCEPTION 'T33-13-B assertion failed: duplicate review was accepted';
    EXCEPTION WHEN unique_violation THEN
        RAISE NOTICE 'T33-13-B: PASS duplicate student A/listing X rejected by UNIQUE';
    END;

    INSERT INTO reviews (id,student_id,listing_id,rating) VALUES (103,103,101,4);
    RAISE NOTICE 'T33-13-C: PASS student B/listing X accepted';
    INSERT INTO reviews (id,student_id,listing_id,rating) VALUES (104,102,102,3);
    RAISE NOTICE 'T33-13-D: PASS student A/listing Y accepted';

    -- T33-14: both values outside the allowed rating interval must fail CHECK.
    BEGIN
        INSERT INTO reviews (id,student_id,listing_id,rating) VALUES (105,103,102,0);
        RAISE EXCEPTION 'T33-14-A assertion failed: rating 0 was accepted';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'T33-14-A: PASS rating 0 rejected by CHECK';
    END;
    BEGIN
        INSERT INTO reviews (id,student_id,listing_id,rating) VALUES (106,103,102,6);
        RAISE EXCEPTION 'T33-14-B assertion failed: rating 6 was accepted';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'T33-14-B: PASS rating 6 rejected by CHECK';
    END;

    -- T33-15: missing student or listing must fail their foreign keys.
    BEGIN
        INSERT INTO reviews (id,student_id,listing_id,rating) VALUES (107,999999,101,5);
        RAISE EXCEPTION 'T33-15-A assertion failed: missing student was accepted';
    EXCEPTION WHEN foreign_key_violation THEN
        RAISE NOTICE 'T33-15-A: PASS missing student rejected by FK';
    END;
    BEGIN
        INSERT INTO reviews (id,student_id,listing_id,rating) VALUES (108,103,999999,5);
        RAISE EXCEPTION 'T33-15-B assertion failed: missing listing was accepted';
    EXCEPTION WHEN foreign_key_violation THEN
        RAISE NOTICE 'T33-15-B: PASS missing listing rejected by FK';
    END;

    SELECT count(*) INTO review_count FROM reviews;
    IF review_count <> 3 THEN
        RAISE EXCEPTION 'Assertion failed: expected 3 accepted reviews, found %', review_count;
    END IF;
    RAISE NOTICE 'T33-13: PASS accepted review count is exactly 3';
END $$;

ROLLBACK;
