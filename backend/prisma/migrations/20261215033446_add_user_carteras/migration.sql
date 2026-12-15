-- CreateTable
CREATE TABLE "user_carteras" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "cartera_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_carteras_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_carteras_user_id_cartera_id_key" ON "user_carteras"("user_id", "cartera_id");

-- AddForeignKey
ALTER TABLE "user_carteras" ADD CONSTRAINT "user_carteras_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
