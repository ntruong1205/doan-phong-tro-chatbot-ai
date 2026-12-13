CREATE TYPE "vai_tro_nguoi_dung" AS ENUM ('student', 'landlord', 'admin');

CREATE TABLE "nguoi_dung" (
    "ma_nguoidung" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "matkhau" TEXT NOT NULL,
    "vaitro" "vai_tro_nguoi_dung" NOT NULL,
    "ngaytao" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nguoi_dung_pkey" PRIMARY KEY ("ma_nguoidung")
);

CREATE UNIQUE INDEX "nguoi_dung_email_key" ON "nguoi_dung"("email");
