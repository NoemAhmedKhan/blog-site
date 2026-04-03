import { pgTable, text, serial, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const postTypeEnum = pgEnum("post_type", ["normal", "sponsored"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "paid", "verified", "na"]);
export const approvalStatusEnum = pgEnum("approval_status", ["pending", "approved", "rejected"]);

export const postsTable = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  authorName: text("author_name").notNull(),
  email: text("email").notNull(),
  type: postTypeEnum("type").notNull().default("normal"),
  orderId: text("order_id"),
  paymentStatus: paymentStatusEnum("payment_status").notNull().default("na"),
  approvalStatus: approvalStatusEnum("approval_status").notNull().default("pending"),
  transactionId: text("transaction_id"),
  receiptUrl: text("receipt_url"),
  paymentMethod: text("payment_method"),
  accountTitle: text("account_title"),
  phoneNo: text("phone_no"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPostSchema = createInsertSchema(postsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof postsTable.$inferSelect;
