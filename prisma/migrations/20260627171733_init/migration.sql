-- CreateTable
CREATE TABLE "preorders" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "products" INTEGER NOT NULL DEFAULT 1,
    "preorder_when" TEXT NOT NULL DEFAULT 'regardless-of-stock',
    "starts_at" DATETIME NOT NULL,
    "ends_at" DATETIME,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
