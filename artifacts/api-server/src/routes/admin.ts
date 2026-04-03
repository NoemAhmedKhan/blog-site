import { Router, type IRouter } from "express";
import { db, postsTable, paymentRequestsTable } from "@workspace/db";
import { eq, desc, count, SQL } from "drizzle-orm";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import {
  AdminLoginBody,
  AdminLoginResponse,
  AdminListPostsQueryParams,
  AdminListPostsResponse,
  AdminApprovePostParams,
  AdminApprovePostResponse,
  AdminRejectPostParams,
  AdminRejectPostResponse,
  AdminListPaymentRequestsResponse,
  AdminNotifyPaymentParams,
  AdminNotifyPaymentResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin123";
const JWT_SECRET = process.env.SESSION_SECRET ?? "narrative-arc-secret";
const ADMIN_EMAIL = "noemahmadkhan8307@gmail.com";

function verifyAdminToken(req: import("express").Request): boolean {
  const xAdminToken = req.headers["x-admin-token"] as string | undefined;
  const authHeader = req.headers["authorization"] as string | undefined;
  const query = req.query.token as string | undefined;

  let token = xAdminToken ?? query;
  if (!token && authHeader?.startsWith("Bearer ")) {
    token = authHeader.slice(7);
  }

  if (!token) return false;
  try {
    jwt.verify(token, JWT_SECRET);
    return true;
  } catch {
    return false;
  }
}

export async function sendAdminNotification(data: {
  subject: string;
  html: string;
}) {
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (!smtpHost || !smtpUser || !smtpPass) return;

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(process.env.SMTP_PORT ?? "587"),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: smtpUser,
      to: ADMIN_EMAIL,
      subject: data.subject,
      html: data.html,
    });
  } catch {
    // Email sending is optional — do not crash if SMTP is not configured
  }
}

router.post("/admin/login", async (req, res): Promise<void> => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (parsed.data.password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Access Denied" });
    return;
  }

  const token = jwt.sign({ admin: true }, JWT_SECRET, { expiresIn: "24h" });
  res.json(AdminLoginResponse.parse({ success: true, token }));
});

router.get("/admin/posts", async (req, res): Promise<void> => {
  if (!verifyAdminToken(req)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = AdminListPostsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { status, page, limit } = parsed.data;
  const pageNum = page ?? 1;
  const pageSize = limit ?? 20;
  const offset = (pageNum - 1) * pageSize;

  let whereClause: SQL | undefined;
  if (status && status !== "all") {
    whereClause = eq(postsTable.approvalStatus, status as "pending" | "approved" | "rejected");
  }

  const [posts, totalResult] = await Promise.all([
    db
      .select()
      .from(postsTable)
      .where(whereClause)
      .orderBy(desc(postsTable.createdAt))
      .limit(pageSize)
      .offset(offset),
    db.select({ count: count() }).from(postsTable).where(whereClause),
  ]);

  const formatted = posts.map((p) => ({
    ...p,
    imageUrl: p.imageUrl ?? null,
    orderId: p.orderId ?? null,
    transactionId: p.transactionId ?? null,
    receiptUrl: p.receiptUrl ?? null,
    paymentMethod: p.paymentMethod ?? null,
    createdAt: p.createdAt.toISOString(),
  }));

  res.json(
    AdminListPostsResponse.parse({
      posts: formatted,
      total: totalResult[0]?.count ?? 0,
      page: pageNum,
      limit: pageSize,
    }),
  );
});

router.patch("/admin/posts/:id/approve", async (req, res): Promise<void> => {
  if (!verifyAdminToken(req)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = AdminApprovePostParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [post] = await db
    .update(postsTable)
    .set({ approvalStatus: "approved", paymentStatus: "verified", updatedAt: new Date() })
    .where(eq(postsTable.id, params.data.id))
    .returning();

  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  res.json(
    AdminApprovePostResponse.parse({
      ...post,
      imageUrl: post.imageUrl ?? null,
      orderId: post.orderId ?? null,
      transactionId: post.transactionId ?? null,
      receiptUrl: post.receiptUrl ?? null,
      paymentMethod: post.paymentMethod ?? null,
      createdAt: post.createdAt.toISOString(),
    }),
  );
});

router.patch("/admin/posts/:id/reject", async (req, res): Promise<void> => {
  if (!verifyAdminToken(req)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = AdminRejectPostParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [post] = await db
    .update(postsTable)
    .set({ approvalStatus: "rejected", updatedAt: new Date() })
    .where(eq(postsTable.id, params.data.id))
    .returning();

  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  res.json(
    AdminRejectPostResponse.parse({
      ...post,
      imageUrl: post.imageUrl ?? null,
      orderId: post.orderId ?? null,
      transactionId: post.transactionId ?? null,
      receiptUrl: post.receiptUrl ?? null,
      paymentMethod: post.paymentMethod ?? null,
      createdAt: post.createdAt.toISOString(),
    }),
  );
});

router.get("/admin/payment-requests", async (req, res): Promise<void> => {
  if (!verifyAdminToken(req)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const requests = await db
    .select()
    .from(paymentRequestsTable)
    .orderBy(desc(paymentRequestsTable.createdAt));

  res.json(
    AdminListPaymentRequestsResponse.parse({
      requests: requests.map((r) => ({
        ...r,
        transactionId: r.transactionId ?? null,
        receiptUrl: r.receiptUrl ?? null,
        createdAt: r.createdAt.toISOString(),
      })),
    }),
  );
});

router.post("/admin/payment-requests/:id/notify", async (req, res): Promise<void> => {
  if (!verifyAdminToken(req)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = AdminNotifyPaymentParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [request] = await db
    .select()
    .from(paymentRequestsTable)
    .where(eq(paymentRequestsTable.id, params.data.id));

  if (!request) {
    res.status(404).json({ error: "Payment request not found" });
    return;
  }

  let sent = false;
  let message = "Email sending is not configured. Please set SMTP_HOST, SMTP_USER, and SMTP_PASS environment variables.";

  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: parseInt(process.env.SMTP_PORT ?? "587"),
        secure: process.env.SMTP_SECURE === "true",
        auth: { user: smtpUser, pass: smtpPass },
      });

      await transporter.sendMail({
        from: smtpUser,
        to: request.email,
        subject: `Payment Confirmation - Order ${request.orderId}`,
        html: `
          <h2>Payment Request Confirmed</h2>
          <p>Dear ${request.authorName},</p>
          <p>Your payment for Order ID <strong>${request.orderId}</strong> has been confirmed.</p>
          <p>Amount: ${request.amount} | Method: ${request.paymentMethod}</p>
          <p>Your post will be reviewed and published shortly.</p>
          <p>Thank you,<br/>The Narrative Arc Team</p>
        `,
      });

      sent = true;
      message = `Notification sent to ${request.email}`;
    } catch (err) {
      message = "Failed to send email: " + String(err);
    }
  }

  res.json(AdminNotifyPaymentResponse.parse({ sent, message }));
});

export default router;
