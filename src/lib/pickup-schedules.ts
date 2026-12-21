import prisma from "@/lib/prisma";

let scheduleTableReady = false;

/**
 * Ensures the `pickup_schedules` table exists in MySQL even before manual SQL migration
 * on managed hosts (e.g. Hostinger deployments where code updates precede DB imports).
 */
export async function ensurePickupSchedulesTable(): Promise<void> {
  if (scheduleTableReady) return;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`pickup_schedules\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`title\` VARCHAR(191) NOT NULL,
        \`city\` VARCHAR(191) NOT NULL,
        \`postalCode\` VARCHAR(191) NULL,
        \`region\` VARCHAR(191) NULL,
        \`meetingPoint\` TEXT NOT NULL,
        \`collectionDate\` DATETIME(3) NOT NULL,
        \`collectionEndDate\` DATETIME(3) NULL,
        \`startTime\` VARCHAR(191) NOT NULL,
        \`endTime\` VARCHAR(191) NOT NULL,
        \`driverName\` VARCHAR(191) NULL,
        \`contactPhone\` VARCHAR(191) NULL,
        \`notes\` TEXT NULL,
        \`status\` ENUM('OPEN', 'FULL', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'OPEN',
        \`isPublished\` BOOLEAN NOT NULL DEFAULT true,
        \`isDemo\` BOOLEAN NOT NULL DEFAULT false,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        INDEX \`pickup_schedules_collectionDate_idx\`(\`collectionDate\`),
        INDEX \`pickup_schedules_isPublished_status_idx\`(\`isPublished\`, \`status\`),
        PRIMARY KEY (\`id\`)
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    const cols = await prisma.$queryRawUnsafe<{ cnt: number }[]>(`
      SELECT COUNT(*) AS cnt
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'pickup_schedules'
        AND COLUMN_NAME = 'collectionEndDate'
    `);
    if (Number(cols?.[0]?.cnt ?? 0) === 0) {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE \`pickup_schedules\`
        ADD COLUMN \`collectionEndDate\` DATETIME(3) NULL AFTER \`collectionDate\`
      `);
    }
    scheduleTableReady = true;
  } catch (error) {
    console.error("[ensurePickupSchedulesTable] Unable to auto-create pickup_schedules:", error);
  }
}

export async function listPickupSchedulesSafe(options?: { publicOnly?: boolean; take?: number }) {
  try {
    await ensurePickupSchedulesTable();
    return await prisma.pickupSchedule.findMany({
      where: options?.publicOnly
        ? {
            isPublished: true,
            status: { in: ["OPEN", "FULL"] },
          }
        : undefined,
      orderBy: { collectionDate: "asc" },
      ...(options?.take ? { take: options.take } : {}),
    });
  } catch (error) {
    console.error("[listPickupSchedulesSafe] Query error:", error);
    return [];
  }
}
