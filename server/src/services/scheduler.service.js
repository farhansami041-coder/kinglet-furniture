import prisma from "../db/prisma.js";
import { orderInventoryService } from "./orderInventory.service.js";
import { notificationService } from "./notification.service.js";

/**
 * Lightweight Background Housekeeping Scheduler
 * Periodically sweeps abandoned cart reservations, prunes expired auth tokens/OTPs,
 * and retries failed transactional notifications when live providers are configured.
 */
class SchedulerService {
  constructor() {
    this.intervalId = null;
    this.isRunning = false;
  }

  async runHousekeeping({ retryConfigRequired = false } = {}) {
    if (this.isRunning) {
      return { skipped: true, reason: "Previous housekeeping run is still active" };
    }
    this.isRunning = true;
    const now = new Date();
    const summary = {
      ranAt: now.toISOString(),
      sweptCarts: 0,
      prunedRefreshTokens: 0,
      clearedResetTokens: 0,
      clearedOtps: 0,
      retriedNotifications: { processed: 0, sent: 0 },
    };

    try {
      const sweepRes = await orderInventoryService.sweepExpiredReservations(60);
      summary.sweptCarts = sweepRes?.sweptCarts || 0;

      const tokenRes = await prisma.refreshToken.deleteMany({
        where: {
          OR: [
            { expiresAt: { lte: now } },
            { revokedAt: { lte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
          ],
        },
      });
      summary.prunedRefreshTokens = tokenRes.count || 0;

      const resetRes = await prisma.user.updateMany({
        where: { resetToken: { not: null }, resetTokenExpiresAt: { lte: now } },
        data: { resetToken: null, resetTokenExpiresAt: null },
      });
      summary.clearedResetTokens = resetRes.count || 0;

      const otpRes = await prisma.user.updateMany({
        where: { otpHash: { not: null }, otpExpiresAt: { lte: now } },
        data: { otpHash: null, otpExpiresAt: null },
      });
      summary.clearedOtps = otpRes.count || 0;

      if (typeof notificationService.retryFailedNotifications === "function") {
        summary.retriedNotifications = await notificationService.retryFailedNotifications({
          includeConfigRequired: retryConfigRequired,
        });
      }
    } catch (err) {
      console.error("[SchedulerService:HousekeepingError]", err.message);
      summary.error = err.message;
    } finally {
      this.isRunning = false;
    }

    return summary;
  }

  start(intervalMs = 15 * 60 * 1000) {
    if (process.env.NODE_ENV === "test" || this.intervalId) return;
    this.intervalId = setInterval(() => {
      this.runHousekeeping().catch(() => {});
    }, intervalMs);
    if (typeof this.intervalId.unref === "function") {
      this.intervalId.unref();
    }
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

export const schedulerService = new SchedulerService();
export default schedulerService;
