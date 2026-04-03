import { pgTable, text, serial, timestamp, integer, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const paymentRequestStatusEnum = pgEnum("payment_request_status", ["pending", "confirmed", "rejected"]);

export const paymentRequestsTable = pgTable("payment_requests", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),
  orderId: text("order_id").notNull(),
  authorName: text("author_name").notNull(),
  email: text("email").notNull(),
  amount: text("amount").notNull().default("$1"),
  paymentMethod: text("payment_method").notNull(),
  transactionId: text("transaction_id"),
  receiptUrl: text("receipt_url"),
  accountTitle: text("account_title"),
  phoneNo: text("phone_no"),
  status: paymentRequestStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPaymentRequestSchema = createInsertSchema(paymentRequestsTable).omit({ id: true, createdAt: true });
export type InsertPaymentRequest = z.infer<typeof insertPaymentRequestSchema>;
export type PaymentRequest = typeof paymentRequestsTable.$inferSelect;
