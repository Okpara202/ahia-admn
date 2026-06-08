/**
 * Shared types. Field names match the backend contract (§6) exactly — no
 * mapping layer. camelCase ISO strings for timestamps, `*Url` suffix for media.
 *
 * Phase 1 only needs the admin identity + auth-flow shapes. Dispute / user /
 * shop / audit / Message types land in their respective phases.
 */

export type AdminRole = "admin" | "super_admin";
export type AdminStatus = "active" | "suspended";

/** Shape returned by GET /admin/auth/me → `{ admin }`. */
export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  totpEnabled: boolean;
  status: AdminStatus;
  /** Unused backup codes for this admin (added to /admin/auth/me). */
  backupCodesRemaining?: number;
}

/* ---------------- Auth flow (§6.1) ---------------- */

export type LoginNext = "2fa_setup" | "2fa_verify";

/** First-ever login → must set up TOTP. */
export interface LoginSetupResult {
  ok: true;
  next: "2fa_setup";
  setupToken: string;
}

/** Returning login → must verify TOTP / backup code. */
export interface LoginVerifyResult {
  ok: true;
  next: "2fa_verify";
  loginChallenge: string;
}

export type LoginResult = LoginSetupResult | LoginVerifyResult;

/** GET /admin/auth/2fa/setup */
export interface TwoFactorSetupInfo {
  secret: string;
  qrDataUrl: string;
  otpauth: string;
}

/** POST /admin/auth/2fa/setup */
export interface TwoFactorSetupResult {
  ok: true;
  backupCodes: string[];
}

/** POST /admin/auth/2fa/verify */
export interface TwoFactorVerifyResult {
  ok: true;
  backupCodesRemaining?: number;
}

/* ============================================================
 * Messages (shared shape with the user app — §7). Copied verbatim so the
 * chat bubble components render identically.
 * ============================================================ */

export type MessageType = "text" | "voice" | "image" | "invoice" | "system";

export interface MessageContextProduct {
  id: string;
  name: string;
  price: string;
  coverUrl: string;
}

export interface MessageReaction {
  userId: string;
  emoji: string;
}

export interface StoryContext {
  storyId: string;
  mediaUrl: string;
  mediaType: "image" | "video";
  posterUrl?: string;
  caption?: string;
}

export interface BaseMessage {
  id: string;
  conversationId: string;
  senderId: string | null;
  /** `user` = buyer/seller, `system` = backend notice, `admin` = "Ahia
   *  Support" post during dispute resolution. Always present (§8). */
  senderType: "user" | "system" | "admin";
  senderName?: string;
  createdAt: string;
  editedAt: string | null;
  deliveredAt: string | null;
  readAt: string | null;
  reactions: MessageReaction[];
  contextProduct: MessageContextProduct | null;
  storyContext: StoryContext | null;
}

export interface TextMessage extends BaseMessage {
  type: "text";
  content: string;
}

export interface VoiceMessage extends BaseMessage {
  type: "voice";
  voiceUrl: string;
  voiceDurationMs: number;
  content: null;
}

export interface ImageMessage extends BaseMessage {
  type: "image";
  imageUrl: string;
  content: string | null;
}

export interface InvoiceMessage extends BaseMessage {
  type: "invoice";
  invoice: Invoice;
  content: null;
}

export interface SystemMessage extends BaseMessage {
  type: "system";
  content: string;
}

export type Message =
  | TextMessage
  | VoiceMessage
  | ImageMessage
  | InvoiceMessage
  | SystemMessage;

/* -- Invoices (subset needed for chat invoice cards) ------------------------ */

export type InvoiceLineKind = "product" | "custom" | "discount";
export type InvoiceLineStatus = "pending" | "released" | "refunded";

export interface InvoiceLine {
  id: string;
  kind: InvoiceLineKind;
  productId: string | null;
  name: string;
  quantity: number;
  unitPrice: string;
  status: InvoiceLineStatus;
  position: number;
  resolvedAt: string | null;
  autoReleaseAt: string | null;
  extendedAt: string | null;
  extensionReason: string | null;
}

export type InvoiceStatus =
  | "pending"
  | "paid"
  | "partial_released"
  | "fully_released"
  | "partial_refunded"
  | "fully_refunded"
  | "cancelled"
  | "disputed";

export interface Invoice {
  id: string;
  status: InvoiceStatus;
  totalAmount: string;
  paystackRef: string | null;
  createdAt: string;
  paidAt: string | null;
  cancelledAt: string | null;
  lines: InvoiceLine[];
}

/* ============================================================
 * Disputes (§6.2)
 * ============================================================ */

export type DisputeStatus = "open" | "reviewing" | "resolved";
export type DisputeResolution = "refunded_to_buyer" | "released_to_seller";

/** Two-button resolve verb sent to the backend. Maps: refunded →
 *  refunded_to_buyer, released → released_to_seller. */
export type ResolveVerb = "refunded" | "released";

export interface DisputeParty {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  /** "active" | "suspended" — now included on dispute parties. */
  status?: string;
}

export interface DisputeRaisedBy {
  id: string;
  name: string;
  email: string;
}

export interface DisputeLineProduct {
  id: string;
  name: string;
  cover: string | null;
}

/** How a settled line ended up where it is (§ backend 2026-06-08). null while
 *  pending, or on historical rows settled before the field existed. */
export type InvoiceLineResolvedBy = "buyer" | "auto" | "admin" | "seller";

/** Dispute reference attached to an invoice line (1:1). */
export interface LineDisputeRef {
  id: string;
  status: DisputeStatus;
  raisedAt: string;
}

/** A line on the dispute detail's invoice. Amounts are numbers here (unlike the
 *  chat `Invoice`/`InvoiceLine`, which carry decimal strings). */
export interface InvoiceLineSummary {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  kind: InvoiceLineKind;
  status: InvoiceLineStatus;
  resolvedBy: InvoiceLineResolvedBy | null;
  coverUrl: string | null;
  dispute: LineDisputeRef | null;
}

export interface DisputeLine {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  status?: InvoiceLineStatus;
  resolvedBy?: InvoiceLineResolvedBy | null;
  product: DisputeLineProduct | null;
}

export interface DisputeQueueItem {
  id: string;
  status: DisputeStatus;
  reason: string;
  evidenceUrls: string[];
  raisedAt: string;
  ageHours: number;
  amount: number;
  line: DisputeLine;
  invoiceId: string;
  conversationId: string;
  buyer: DisputeParty;
  seller: DisputeParty;
  raisedBy: DisputeRaisedBy;
}

export interface DisputeDetailDispute {
  id: string;
  status: DisputeStatus;
  reason: string;
  evidenceUrls: string[];
  raisedAt: string;
  resolvedAt: string | null;
  resolution: DisputeResolution | null;
  resolutionNote: string | null;
  resolvedByAdmin: { id: string; name: string } | null;
  amount: number;
}

/** Invoice embed on the dispute detail. Amounts are numbers; lines carry
 *  coverUrl + per-line dispute + resolvedBy (§ backend 2026-06-08). */
export interface DisputeInvoice {
  id: string;
  conversationId: string;
  totalAmount: number;
  status: InvoiceStatus;
  paystackRef: string | null;
  paidAt: string | null;
  lines: InvoiceLineSummary[];
}

export interface DisputeCounts {
  previousDisputesByBuyer: number;
  previousDisputesBySeller: number;
  previousDisputesWonByBuyer: number;
  previousDisputesWonBySeller: number;
}

export interface DisputeDetail {
  dispute: DisputeDetailDispute;
  line: DisputeLine;
  invoice: DisputeInvoice;
  buyer: DisputeParty;
  seller: DisputeParty;
  raisedBy: DisputeRaisedBy;
  messages: Message[];
  counts: DisputeCounts;
}

/* ============================================================
 * Users moderation (§6.3)
 * ============================================================ */

export type UserStatus = "active" | "suspended";

/** Shop summary nested on a user record. */
export interface UserShopRef {
  id: string;
  name: string;
  handle: string;
  /** Seller's own pause switch (true = open). */
  isActive: boolean;
  /** Admin-deactivated (renamed from adminSuspended on the API). */
  deactivated: boolean;
}

export interface AdminUserListItem {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
  status: UserStatus;
  suspendedAt: string | null;
  suspendedReason: string | null;
  createdAt: string;
  shops: UserShopRef[];
}

export interface UserCounts {
  buyerConversations: number;
  sellerConversations: number;
  disputesRaised: number;
  invoicesAsBuyer: number;
  invoicesAsSeller: number;
  shops: number;
}

export interface AdminUserDetail {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
  status: UserStatus;
  suspendedAt: string | null;
  suspendedReason: string | null;
  suspendedById: string | null;
  owedBalance: number;
  allowsColdDMs: boolean;
  createdAt: string;
  updatedAt: string;
  shops: UserShopRef[];
  counts: UserCounts;
}

/* ============================================================
 * Shops moderation (§6.4)
 *
 * The contract documents the endpoints + counts but not every field — these
 * shapes are modeled from the user record's shop refs + the documented filters.
 * Optional fields render defensively. Confirm with backend if anything drifts.
 * ============================================================ */

export type ShopStatus = "active" | "deactivated" | "demolished";

export interface ShopOwnerRef {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
}

export interface ShopListItem {
  id: string;
  name: string;
  handle: string;
  category: string | null;
  bio: string | null;
  avatarUrl: string | null;
  bannerUrl: string | null;
  location: string | null;
  /** Seller's own pause switch (true = open, false = paused). */
  isActive: boolean;
  status: ShopStatus;
  deactivatedAt: string | null;
  deactivatedReason: string | null;
  createdAt: string;
  owner: ShopOwnerRef;
}

export interface ShopCounts {
  products: number;
  followers: number;
  discoverPosts: number;
  stories: number;
}

export interface ShopDetail extends ShopListItem {
  showLegalName: boolean;
  /** Admin user id who deactivated; null after restore. */
  deactivatedById: string | null;
  deletedAt: string | null;
  updatedAt: string;
  counts: ShopCounts;
}

/* ============================================================
 * Admin management — super-admin only (§6.5)
 * ============================================================ */

export interface AdminListItem {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  status: AdminStatus;
  totpEnabled: boolean;
  suspendedAt: string | null;
  suspendedReason: string | null;
  suspendedById: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

/** Detail mirrors the list item (no extra documented fields). */
export type AdminDetail = AdminListItem;

/* ============================================================
 * Audit log (§6.6 / §6.7)
 * ============================================================ */

export type AuditTargetType =
  | "admin"
  | "dispute"
  | "user"
  | "shop"
  | "auth"
  | "session";

export interface AuditActorAdmin {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}

export interface AuditEntry {
  id: string;
  adminId: string | null;
  admin: AuditActorAdmin | null;
  /** "<name>" or "system" (auto-resolve cron rows). */
  actor: string;
  action: string;
  targetType: string;
  targetId: string | null;
  reason: string | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}
