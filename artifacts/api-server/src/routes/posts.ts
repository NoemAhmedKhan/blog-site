import { Router, type IRouter } from "express";
import { db, postsTable, paymentRequestsTable } from "@workspace/db";
import { eq, and, ilike, or, desc, count, SQL } from "drizzle-orm";
import {
  ListPostsQueryParams,
  ListPostsResponse,
  CreatePostBody,
  GetPostParams,
  GetPostResponse,
} from "@workspace/api-zod";
import { sendAdminNotification } from "./admin";

const router: IRouter = Router();

router.get("/posts", async (req, res): Promise<void> => {
  const parsed = ListPostsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { q, page, limit } = parsed.data;
  const offset = ((page ?? 1) - 1) * (limit ?? 10);
  const pageSize = limit ?? 10;

  let whereClause: SQL | undefined = eq(postsTable.approvalStatus, "approved");

  if (q && q.trim()) {
    whereClause = and(
      eq(postsTable.approvalStatus, "approved"),
      or(
        ilike(postsTable.title, `%${q}%`),
        ilike(postsTable.content, `%${q}%`),
      ),
    ) as SQL;
  }

  const [posts, totalResult] = await Promise.all([
    db
      .select({
        id: postsTable.id,
        title: postsTable.title,
        imageUrl: postsTable.imageUrl,
        content: postsTable.content,
        type: postsTable.type,
        createdAt: postsTable.createdAt,
      })
      .from(postsTable)
      .where(whereClause)
      .orderBy(desc(postsTable.createdAt))
      .limit(pageSize)
      .offset(offset),
    db
      .select({ count: count() })
      .from(postsTable)
      .where(whereClause),
  ]);

  const snippetPosts = posts.map((p) => ({
    ...p,
    snippet: p.content.length > 200 ? p.content.slice(0, 200) + "..." : p.content,
    imageUrl: p.imageUrl ?? null,
    createdAt: p.createdAt.toISOString(),
  }));

  res.json(
    ListPostsResponse.parse({
      posts: snippetPosts,
      total: totalResult[0]?.count ?? 0,
      page: page ?? 1,
      limit: pageSize,
    }),
  );
});

router.post("/posts", async (req, res): Promise<void> => {
  const parsed = CreatePostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;

  // Verify reCAPTCHA token
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  if (secretKey) {
    const token = data.recaptchaToken;
    if (!token) {
      res.status(400).json({ error: "Please complete the reCAPTCHA challenge." });
      return;
    }
    try {
      const verifyRes = await fetch(
        `https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${token}`,
        { method: "POST" }
      );
      const verifyData = await verifyRes.json() as { success: boolean };
      if (!verifyData.success) {
        res.status(400).json({ error: "reCAPTCHA verification failed. Please try again." });
        return;
      }
    } catch {
      // Non-blocking: if verification request fails, allow submission
    }
  }

  if (data.type === "sponsored" && data.orderId) {
    const existing = await db
      .select({ id: postsTable.id })
      .from(postsTable)
      .where(eq(postsTable.orderId, data.orderId))
      .limit(1);

    if (existing.length > 0) {
      res.status(409).json({ error: "This Order ID has already been used. Each sponsored post requires a unique Order ID." });
      return;
    }
  }

  const paymentStatus = data.type === "sponsored" ? "pending" : "na";

  const [post] = await db
    .insert(postsTable)
    .values({
      title: data.title,
      content: data.content,
      imageUrl: data.imageUrl ?? null,
      authorName: data.authorName,
      email: data.email,
      type: data.type,
      orderId: data.orderId ?? null,
      paymentStatus,
      approvalStatus: "pending",
      transactionId: data.transactionId ?? null,
      receiptUrl: data.receiptUrl ?? null,
      paymentMethod: data.paymentMethod ?? null,
      accountTitle: data.accountTitle ?? null,
      phoneNo: data.phoneNo ?? null,
    })
    .returning();

  if (data.type === "sponsored" && data.orderId) {
    await db.insert(paymentRequestsTable).values({
      postId: post.id,
      orderId: data.orderId,
      authorName: data.authorName,
      email: data.email,
      amount: "$1",
      paymentMethod: data.paymentMethod ?? "payoneer",
      transactionId: data.transactionId ?? null,
      receiptUrl: data.receiptUrl ?? null,
      accountTitle: data.accountTitle ?? null,
      phoneNo: data.phoneNo ?? null,
      status: "pending",
    });

    // Send admin notification email (non-blocking)
    sendAdminNotification({
      subject: `New Sponsored Post — ${data.paymentMethod?.toUpperCase() ?? "PAYONEER"}`,
      html: `
        <h2>New Sponsored Post Payment Request</h2>
        <table style="border-collapse: collapse; width: 100%; font-family: sans-serif;">
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Author Name</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${data.authorName}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Email</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${data.email}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Post Title</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${data.title}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Payment Method</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${data.paymentMethod ?? "payoneer"}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Order ID</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${data.orderId}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Transaction ID</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${data.transactionId ?? "N/A"}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Account Title</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${data.accountTitle ?? "N/A"}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Phone No</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${data.phoneNo ?? "N/A"}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Amount</strong></td><td style="padding: 8px; border: 1px solid #ddd;">$1.00</td></tr>
        </table>
        <p style="margin-top: 16px; font-family: sans-serif;">Log in to the admin dashboard to review and approve this post.</p>
      `,
    }).catch(() => {});
  }

  res.status(201).json(
    GetPostResponse.parse({
      ...post,
      imageUrl: post.imageUrl ?? null,
      orderId: post.orderId ?? null,
      transactionId: post.transactionId ?? null,
      receiptUrl: post.receiptUrl ?? null,
      paymentMethod: post.paymentMethod ?? null,
      accountTitle: post.accountTitle ?? null,
      phoneNo: post.phoneNo ?? null,
      createdAt: post.createdAt.toISOString(),
    }),
  );
});

router.get("/posts/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetPostParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [post] = await db
    .select()
    .from(postsTable)
    .where(and(eq(postsTable.id, params.data.id), eq(postsTable.approvalStatus, "approved")));

  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  res.json(
    GetPostResponse.parse({
      ...post,
      imageUrl: post.imageUrl ?? null,
      orderId: post.orderId ?? null,
      transactionId: post.transactionId ?? null,
      receiptUrl: post.receiptUrl ?? null,
      paymentMethod: post.paymentMethod ?? null,
      accountTitle: post.accountTitle ?? null,
      phoneNo: post.phoneNo ?? null,
      createdAt: post.createdAt.toISOString(),
    }),
  );
});

export default router;
