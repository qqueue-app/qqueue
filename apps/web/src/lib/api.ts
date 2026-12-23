import type {
  MailSearchInput,
  MailSearchPage,
  PersonalMailSignature,
  MailSignatureInput,
  MailboxView,
  InboxFolder,
  InboxMoveInput,
  InboxMoveBatchSummary,
  MailboxDraftStatus,
  MailboxDraftSource,
} from "@qqueue/shared";
export type {
  MailboxView,
  InboxFolder,
  InboxMoveInput,
  InboxMoveBatchSummary,
} from "@qqueue/shared";
const uploadIdentities = new WeakMap<File, Map<string, string>>();
import { clearSession, getSession, updateTokens } from "./session.js";

// Empty string in a production build means same-origin relative requests, which
// is how QQueue is deployed unless VITE_API_URL pins an explicit API host.
export const apiBaseUrl =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") ??
  (import.meta.env.PROD ? "" : "http://localhost:4000");

export interface ApiEnvelope<T> {
  data: T;
}

export interface Organization {
  id: string;
  name: string;
  createdAt: string;
}

export interface SetupStatus {
  needsSetup: boolean;
  setupCompleted: boolean;
  allowPublicRegistration: boolean;
}

export interface InstanceSettings {
  allowPublicRegistration: boolean;
  setupCompletedAt: string | null;
}

export interface InstanceEnvStatus {
  database: { ok: boolean };
  redis: { ok: boolean; host: string; port: number };
  storage: { endpoint: string; bucket: string };
  secrets: { webhookSecretConfigured: boolean };
  urls: { appUrl: string; publicAppUrl: string; webOrigin: string | null };
  tunables: {
    softBounceThreshold: number;
    softBounceWindowDays: number;
    defaultDomainMaxPerMinute: number;
    attachmentMaxBytes: number;
  };
}

export interface OrganizationMember {
  id: string;
  organizationId: string;
  userId: string;
  role: string;
  createdAt: string;
  user: {
    id: string;
    email: string;
    name?: string | null;
  };
}

export type InviteStatus = "PENDING" | "ACCEPTED" | "REVOKED";

export interface OrganizationInvite {
  smtpConnectionIds: string[];
  id: string;
  organizationId: string;
  email: string;
  role: string;
  status: InviteStatus;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
  invitedBy: { id: string; email: string; name?: string | null } | null;
}

export interface InviteLookup {
  email: string;
  role: string;
  organizationName: string;
  expiresAt: string;
  // False when the invited email has no account yet — the accept page then
  // collects a password to create one.
  hasAccount: boolean;
}

export interface InviteAcceptResult {
  organization: { id: string; name: string } | null;
  // True for existing accounts: membership was granted but they must sign in.
  requiresSignIn: boolean;
  alreadyMember?: boolean;
  role?: string;
  user?: { id: string; email: string; name?: string | null; createdAt: string };
  tokens?: { accessToken: string; refreshToken: string };
}

export interface Contact {
  id: string;
  organizationId: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  status: string;
  tags?: string[];
  createdAt?: string;
}

export interface ContactList {
  id: string;
  organizationId: string;
  name: string;
  description?: string | null;
  contacts?: Contact[];
  createdAt?: string;
  _count?: { contacts: number; campaigns: number };
}

export interface ContactImportSummary {
  created: number;
  /** Duplicates that were merged or replaced. */
  updated: number;
  /** Duplicates left as they were (kept or skipped). */
  unchanged: number;
  /** Rows that could not be read — always equal to `errors.length`. */
  skipped: number;
  suppressed: number;
  errors: { row: number; message: string }[];
  contactList?: { id: string; name: string; created: boolean };
}

/** How an imported row is applied when that email already exists. */
export type ContactImportResolution = "MERGE" | "REPLACE" | "KEEP" | "SKIP";

export interface ContactImportOverride {
  resolution?: ContactImportResolution;
  firstName?: string;
  lastName?: string;
  tags?: string[];
}

export interface ContactImportDuplicate {
  email: string;
  incoming: { firstName?: string; lastName?: string; tags: string[] };
  existing: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    tags: string[];
    status: string;
  };
  suppressed: boolean;
  changedFields: ("firstName" | "lastName" | "tags")[];
}

export interface ContactImportPreview {
  totalRows: number;
  newCount: number;
  duplicateCount: number;
  suppressedCount: number;
  collapsedInFile: number;
  errors: { row: number; message: string }[];
  duplicates: ContactImportDuplicate[];
  duplicatesTruncated: boolean;
  newSample: {
    email: string;
    firstName?: string;
    lastName?: string;
    tags: string[];
  }[];
  contactList?: { id: string | null; name: string; willCreate: boolean };
}

export interface ContactActivityEvent {
  id: string;
  type: string;
  occurredAt: string;
  emailJobId: string;
  subject?: string | null;
  origin?: string | null;
  campaignName?: string | null;
  url?: string;
}

export interface ContactActivity {
  events: ContactActivityEvent[];
  nextCursor: string | null;
}

export interface Suppression {
  id: string;
  organizationId: string;
  email: string;
  reason: string;
  source?: string | null;
  createdAt: string;
}

export interface SegmentPreview {
  count: number;
  sample: Contact[];
}

export interface SuppressionPolicy {
  organizationId: string;
  softBounceThreshold: number;
  softBounceWindowDays: number;
}

export interface DomainThrottle {
  id: string;
  organizationId: string;
  domain: string;
  maxPerMinute: number;
}

export interface DomainThrottleList {
  throttles: DomainThrottle[];
  defaultPerMinute: number;
}

export interface InboxAccount {
  historyBeforeUid?: number | null;
  id: string;
  organizationId: string;
  name: string;
  email: string;
  host: string;
  port: number;
  secure: boolean;
  mailbox: string;
  status: "ACTIVE" | "DISABLED";
  lastSyncedAt?: string | null;
  lastSeenUid?: number | null;
  lastSyncError?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InboundMessage {
  remoteDraftVersion?: string | null;
  flagged?: boolean;
  flagPending?: boolean;
  flagSyncError?: string | null;
  locations?: Array<{
    id: string;
    inboxFolderId: string;
    folder: { path: string; name: string; role: string; isPrimary?: boolean };
  }>;
  bodyLoaded?: boolean;
  bodyStatus?: "AVAILABLE" | "UNAVAILABLE";
  bodyError?: string | null;
  contentImportPending?: boolean;
  readPending?: boolean;
  readSyncError?: string | null;
  id: string;
  organizationId: string;
  inboxAccountId: string;
  emailJobId?: string | null;
  messageId: string;
  inReplyTo?: string | null;
  references: string[];
  fromEmail: string;
  fromName?: string | null;
  replyTo?: string[];
  to: string[];
  cc: string[];
  subject: string;
  text?: string | null;
  html?: string | null;
  receivedAt: string;
  readAt?: string | null;
  imapUid?: number | null;
  isDsn?: boolean;
  dsnAttribution?: "ATTRIBUTED" | "UNATTRIBUTED" | null;
  emailJob?: {
    id: string;
    subject: string;
    toEmail: string;
    messageId?: string | null;
  } | null;
  attachments?: InboundAttachment[];
}

export interface InboundAttachment {
  id: string;
  filename: string;
  contentType: string;
  size: number;
  storageStatus?: "AVAILABLE" | "UNAVAILABLE" | "TOO_LARGE";
  storageError?: string | null;
  /** Sender marked this part for display in the body rather than as a download. */
  isInline: boolean;
  /** MIME Content-ID, as referenced by `cid:` URLs in the body HTML. */
  contentId?: string | null;
}

export interface ReplyPresence {
  clientId: string;
  userId: string;
  name: string;
  expiresAt: string;
}
export interface InboxConversation {
  window?: {
    keys: string[];
    before: string | null;
    after: string | null;
    total: number;
    start: number;
    end: number;
  };
  replyPresence?: { available: boolean; participants: ReplyPresence[] };
  messages: InboundMessage[];
  outgoing: {
    id: string;
    subject: string;
    html: string | null;
    text: string | null;
    toEmail: string;
    cc: string[];
    status: string;
    sentAt: string | null;
    createdAt: string;
    messageId: string | null;
    smtpConnection: { fromEmail: string; fromName: string | null } | null;
    sentByName: string;
    attachments?: InboundAttachment[];
  }[];
}

export interface RecurringSend {
  id: string;
  organizationId: string;
  name: string;
  subject: string;
  cronExpression: string;
  timezone: string;
  status: "ACTIVE" | "PAUSED";
  nextRunAt?: string | null;
  lastRunAt?: string | null;
  createdAt: string;
  _count?: { runs: number };
}

export interface RecurringSendCreatePayload {
  organizationId: string;
  name: string;
  to?: string[];
  cc?: string[];
  bcc?: string[];
  contactIds?: string[];
  listIds?: string[];
  replyTo?: string;
  smtpConnectionId?: string;
  templateId?: string;
  subject: string;
  html?: string;
  text?: string;
  variables?: Record<string, unknown>;
  cronExpression: string;
  timezone: string;
}

export interface InboundMessageList {
  data: InboundMessage[];
  nextCursor?: string | null;
}

export interface Segment {
  id: string;
  organizationId: string;
  name: string;
  description?: string | null;
  rules: unknown;
  createdAt?: string;
}

// Mirrors the deliverability contract in @qqueue/shared; kept local so the web
// app stays free of the shared package (and its Zod bundle), the same way
// `components/editor/starters.ts` mirrors STARTER_TEMPLATES.
//
// The funnel these describe is counted from EmailJob rows — one per recipient,
// each with a terminal status — never from EmailEvent totals. Events are
// many-per-recipient and arrive late, so counting them gave a numerator and
// denominator describing different populations.

/**
 * Whether the org has ever had a delivery confirmed by something that observes
 * delivery: an ESP webhook, or a DSN. A successful SMTP handoff proves the next
 * hop accepted the message, not that it reached a mailbox — and an open is not
 * a delivery source, however tempting the inference.
 */
export type DeliverySignal = "none" | "confirmed";

export interface DeliverabilityOverview {
  window: { from: string; to: string };
  deliverySignal: DeliverySignal;
  totals: {
    /**
     * Reached a recipient's mail server: SENT, plus the FAILED jobs whose
     * failure was a bounce. The denominator for every reputation rate.
     *
     * Not `SENT + FAILED`: that folds in sends that died before handoff (SMTP
     * down, auth refused, a template that would not render), which no
     * recipient server ever saw. Counting them deflates bounce and complaint
     * rates exactly when an outage makes them matter most.
     */
    attempted: number;
    sent: number;
    /** Every terminal failure, both kinds. `attempted` excludes the second. */
    failed: number;
    /** The FAILED jobs that never reached a recipient's mail server. */
    failedBeforeHandoff: number;
    /** Never attempted — suppressed, or cancelled before send. */
    suppressedAtSend: number;
    cancelled: number;
    inFlight: number;
    confirmedDelivered: number;
    /** Distinct jobs, not events: one recipient can bounce more than once. */
    bounced: number;
    hardBounced: number;
    softBounced: number;
    blockBounced: number;
    complained: number;
    opened: number;
    clicked: number;
    suppressedInWindow: number;
    suppressedTotal: number;
  };
  /** `null` means no denominator, or no delivery signal. Render it as "—". */
  rates: {
    accepted: number | null;
    confirmedDelivery: number | null;
    bounce: number | null;
    complaint: number | null;
    open: number | null;
    click: number | null;
    /** Over `SENT + FAILED` — the one rate not measured over `attempted`. */
    deliveryFailure: number | null;
  };
}

export interface DeliverabilityDomainRow {
  domain: string;
  attempted: number;
  sent: number;
  /** Kept separate so an all-failed domain still appears in the table. */
  failedBeforeHandoff: number;
  bounced: number;
  complained: number;
  bounceRate: number | null;
  complaintRate: number | null;
}

export interface DeliverabilityDomains {
  domains: DeliverabilityDomainRow[];
}

export interface UnattributedBounce {
  id: string;
  inboundMessageId: string;
  mailbox: string;
  recipient: string | null;
  subject: string;
  status: string | null;
  reason: string | null;
  bounceType: "HARD" | "SOFT" | "BLOCK";
  suppressed: boolean;
  receivedAt: string;
}

export interface UnattributedBounces {
  bounces: UnattributedBounce[];
}

export interface ReputationAlert {
  level: "warning" | "critical";
  metric: "bounceRate" | "complaintRate";
  value: number;
  threshold: number;
  message: string;
}

export interface DeliverabilityAlerts {
  alerts: ReputationAlert[];
}

/** Keep in step with the same constants in @qqueue/shared. */
const BOUNCE_RATE_ALERT = 0.05;
const COMPLAINT_RATE_ALERT = 0.001;
const MIN_ATTEMPTS_FOR_ALERT = 50;

/**
 * Reputation alerts, derived from an overview the page already has. The API
 * serves the same list at `/deliverability/alerts` for external consumers, but
 * that endpoint recomputes the whole aggregation to produce it — asking for
 * both doubled the query cost of every dashboard load.
 */
export function deriveReputationAlerts(
  overview: DeliverabilityOverview
): ReputationAlert[] {
  const alerts: ReputationAlert[] = [];
  // Below this volume the rates are noise: 3 bounces out of 5 is 60%, and
  // alerting on it trains people to ignore the banner.
  if (overview.totals.attempted < MIN_ATTEMPTS_FOR_ALERT) {
    return alerts;
  }

  const { bounce, complaint } = overview.rates;
  if (bounce !== null && bounce > BOUNCE_RATE_ALERT) {
    alerts.push({
      level: "critical",
      metric: "bounceRate",
      value: bounce,
      threshold: BOUNCE_RATE_ALERT,
      message:
        "Bounce rate is above 5%. Clean your list and verify addresses to protect sender reputation.",
    });
  }
  if (complaint !== null && complaint > COMPLAINT_RATE_ALERT) {
    alerts.push({
      level: "critical",
      metric: "complaintRate",
      value: complaint,
      threshold: COMPLAINT_RATE_ALERT,
      message:
        "Complaint rate is above 0.1%. Review targeting and unsubscribe handling.",
    });
  }
  return alerts;
}

export interface TemplateVariable {
  name: string;
  label?: string | null;
  defaultValue?: string | null;
  required?: boolean;
}

export interface Template {
  id: string;
  organizationId: string;
  name: string;
  description?: string | null;
  category?: string | null;
  tags?: string[];
  subject: string;
  html: string;
  mjml?: string | null;
  text?: string | null;
  variables?: TemplateVariable[] | null;
  previewData?: Record<string, string> | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmailAttachment {
  id: string;
  uploadId?: string | null;
  cid?: string | null;
  filename: string;
  contentType: string;
  size: number;
}

/** An image embedded in email HTML. `url` is public, absolute, and permanent. */
/** How an organization's outbound mail looks. Null means "add nothing". */
export interface OrganizationBranding {
  layoutHtml?: string | null;
  brandName: string | null;
  logoUrl: string | null;
  accentColor: string | null;
  footerNote: string | null;
  brandingEnabled: boolean;
}

export interface ImageAsset {
  id: string;
  url: string;
  filename: string;
  contentType: string;
  size: number;
}

export interface EmailDraft {
  mailboxDraftSource?: MailboxDraftSource | null;
  revision: number;
  clientId?: string | null;
  completedSendId?: string | null;
  inboundMessageId?: string | null;
  id: string;
  organizationId: string;
  createdByUserId: string;
  subject: string;
  html?: string | null;
  text?: string | null;
  to: string[];
  cc: string[];
  bcc: string[];
  contactIds: string[];
  listIds: string[];
  replyTo?: string | null;
  smtpConnectionId?: string | null;
  templateId?: string | null;
  variables?: Record<string, unknown>;
  attachments?: EmailAttachment[];
  createdAt: string;
  updatedAt: string;
}

export type RecipientDeliveryStatus =
  | "uncertain"
  | "delivered"
  | "rejected"
  | "pending"
  | "failed"
  | "suppressed";

export interface RecipientDelivery {
  email: string;
  field: "to" | "cc" | "bcc";
  status: RecipientDeliveryStatus;
}

export interface ManualEmailDeliveryStatus {
  id: string;
  status: string;
  sentAt?: string | null;
  recipients: RecipientDelivery[];
  opens: number;
  clicks: number;
  bounces: number;
  complaints: number;
}

// Autocomplete entry for the composer's To/Cc/Bcc fields. `source` separates a
// saved contact from an address that only appears in past sends.
export interface RecipientSuggestion {
  email: string;
  name?: string | null;
  source: "contact" | "recent";
}

// A message that has been accepted but not delivered yet — the product-level
// view of the send queue (subjects and addresses, not BullMQ jobs).
export interface OutboxEmail {
  id: string;
  subject: string;
  to: string[];
  ccCount: number;
  bccCount: number;
  status: "PENDING" | "QUEUED" | "PROCESSING";
  origin: "CAMPAIGN" | "TRANSACTIONAL" | "MANUAL" | "SYSTEM";
  scheduledAt?: string | null;
  createdAt: string;
  campaignName?: string | null;
  sendingAccount?: {
    name: string;
    fromEmail: string;
    fromName?: string | null;
  } | null;
}

// The other half of the outbox: mail the pipeline has finished with. Unlike
// every other list in this app, the server does the filtering and paging — the
// archive is the one table that grows with everything the org has ever sent.
export type SentEmailOutcome =
  | "all"
  | "delivered"
  | "opened"
  | "clicked"
  | "bounced"
  | "complained"
  | "failed";

export interface SentEmail {
  id: string;
  subject: string;
  to: string[];
  ccCount: number;
  bccCount: number;
  status:
    | "PENDING"
    | "QUEUED"
    | "PROCESSING"
    | "SENT"
    | "FAILED"
    | "UNCERTAIN"
    | "SUPPRESSED"
    | "CANCELLED";
  origin: "CAMPAIGN" | "TRANSACTIONAL" | "MANUAL" | "SYSTEM";
  sentAt?: string | null;
  createdAt: string;
  campaignId?: string | null;
  campaignName?: string | null;
  sendingAccount?: {
    name: string;
    fromEmail: string;
    fromName?: string | null;
  } | null;
  delivered: boolean;
  bounced: boolean;
  complained: boolean;
  opens: number;
  clicks: number;
}

export interface SentEmailPage {
  rows: SentEmail[];
  /** Total matching the current filters, not the org's lifetime total. */
  total: number;
  page: number;
  pageSize: number;
}

/** A part that travelled with an archived message. */
export interface SentEmailAttachment {
  id: string;
  filename: string;
  contentType: string;
  size: number;
  /** Referenced by `cid:` in the body, so it renders in place. */
  isInline: boolean;
  contentId?: string | null;
}

/** One thing the pipeline recorded about a message, in order. */
export interface SentEmailEvent {
  id: string;
  type:
    | "QUEUED"
    | "SENT"
    | "DELIVERED"
    | "OPENED"
    | "CLICKED"
    | "BOUNCED"
    | "COMPLAINED"
    | "FAILED";
  /** When the first of the folded events happened. */
  occurredAt: string;
  /** The readable half of the event's metadata, where it has one. */
  detail?: string | null;
  /**
   * How many recorded events this entry folds together. A mail client re-fetches
   * the open pixel on every render, so one reader can write a dozen OPENED rows;
   * identical events collapse into one entry that carries its own count.
   */
  count: number;
  /** The newest of the folded events. Null when `count` is 1. */
  lastOccurredAt?: string | null;
  /** How many of the folded events looked automated rather than human. */
  automatedCount: number;
}

/**
 * One archived message, opened. A second request rather than more fields on
 * SentEmail: the body is the widest column in the schema and a page of 25
 * subjects has no use for 25 rendered emails.
 */
export interface SentEmailDetail extends SentEmail {
  scheduledAt?: string | null;
  recipients?: RecipientDelivery[];
  /**
   * The body as stored — before the send worker injected tracking and appended
   * the unsubscribe footer. Reading your own archive must not fire the
   * message's open pixel.
   */
  html?: string | null;
  text?: string | null;
  cc: string[];
  bcc: string[];
  replyTo?: string | null;
  messageId?: string | null;
  attachments: SentEmailAttachment[];
  /** Oldest first — read as a history, not a feed. */
  events: SentEmailEvent[];
  failureReason?: string | null;
}

export interface SentEmailQuery {
  organizationId: string;
  q?: string;
  origin?: "all" | "CAMPAIGN" | "TRANSACTIONAL" | "MANUAL" | "SYSTEM";
  outcome?: SentEmailOutcome;
  smtpConnectionId?: string;
  /** Rolling window in days. 0 (the default) means all time. */
  days?: number;
  page?: number;
  pageSize?: number;
}

export interface EmailPreviewResult {
  subject: string;
  html: string;
  recipients: {
    to: string[];
    cc: string[];
    bcc: string[];
    total: number;
  };
}

export interface SMTPConnection {
  id: string;
  organizationId: string;
  name: string;
  host: string;
  port: number;
  secure: boolean;
  fromEmail: string;
  fromName?: string | null;
  /** Default Reply-To applied to every send on this account. */
  replyTo?: string | null;
  isDefault: boolean;
}

export interface SmtpConnectionGrant {
  revoked: boolean;
  id: string;
  organizationId: string;
  smtpConnectionId: string;
  userId: string;
  createdAt: string;
  user?: { id: string; email: string; name?: string | null };
}

export interface MailcowStatus {
  configured: boolean;
  reachable: boolean;
  /** Domains the caller may provision under (owners: all; admins: granted). */
  domains: string[];
  mailHost: string | null;
  /** True when the list was narrowed by domain grants (admin caller). */
  restricted?: boolean;
  error?: string;
}

export type MailDnsProvider =
  | "CLOUDFLARE"
  | "ROUTE53"
  | "GODADDY"
  | "NAMECHEAP"
  | "GOOGLE"
  | "DIGITALOCEAN"
  | "VULTR"
  | "HETZNER"
  | "LINODE"
  | "NS1"
  | "DNSIMPLE"
  | "NAMECOM"
  | "PORKBUN"
  | "AZURE"
  | "OTHER"
  | "UNKNOWN";

/** "UNKNOWN" means the lookup failed, not that the record is absent. */
export type MailDnsRecordStatus = "OK" | "MISSING" | "UNKNOWN";

export interface MailDnsRecord {
  key: string;
  type: "MX" | "TXT" | "CNAME" | "A";
  name: string;
  value: string;
  priority?: number;
  required: boolean;
  purpose: string;
  status?: MailDnsRecordStatus;
}

export type MailDomainOwnership = "CLAIMED" | "UNCLAIMED";

/** One row of the Domains list: the mail server's view plus QQueue's claim. */
export interface MailDomainSummary {
  domain: string;
  ownership: MailDomainOwnership;
  active: boolean;
  description: string;
  mailboxCount: number;
  maxMailboxes: number;
  defaultQuotaBytes: number;
  maxQuotaBytes: number;
  backupmx: boolean;
  hasDkim: boolean;
}

export interface MailDomainDnsStatus {
  domain: string;
  mailHost: string;
  provider: MailDnsProvider;
  nameservers: string[];
  records: MailDnsRecord[];
  ready: boolean;
}

export interface MailDomainDeleteResult {
  domain: string;
  smtpConnectionsDeleted: number;
  inboxAccountsDisabled: number;
}

export interface MailDomainGrant {
  id: string;
  organizationId: string;
  userId: string;
  domain: string;
  createdAt: string;
  user?: { id: string; email: string; name?: string | null };
}

/* ------------------------------------------------------------------------
 * Instance administration
 *
 * The install-scope view, gated on the signed-in user's `isInstanceAdmin`.
 * Deliberately the infrastructure layer only — orgs, members, domains,
 * mailboxes, sending accounts, send counts — and never message bodies,
 * contacts or campaign content.
 * --------------------------------------------------------------------- */

export interface InstanceOrganizationSummary {
  id: string;
  name: string;
  memberCount: number;
  domainCount: number;
  sendingAccountCount: number;
  createdAt: string;
  /** Muted out of *this* admin's lists. Cosmetic — never an access control. */
  muted?: boolean;
}

export interface InstanceOrganizationDetail extends InstanceOrganizationSummary {
  members: {
    id: string;
    email: string;
    name?: string | null;
    role: string;
    joinedAt: string;
  }[];
  domains: string[];
  sendingAccounts: {
    id: string;
    name: string;
    fromEmail: string;
    isDefault: boolean;
  }[];
  stats: {
    sent: number;
    failed: number;
    bounced: number;
    suppressed: number;
  };
}

/** One org a domain has been assigned to. */
export interface MailDomainAssignee {
  id: string;
  name: string;
}

export interface InstanceMailDomainSummary extends MailDomainSummary {
  /** Every org this domain reaches. Empty means it reaches none. */
  organizations: MailDomainAssignee[];
  muted?: boolean;
}

export interface InstanceMailboxSummary {
  email: string;
  domain: string;
  name: string;
  active: boolean;
  quotaBytes: number;
  usedBytes: number;
  organizations: MailDomainAssignee[];
  connected: boolean;
}

export interface InstanceMailDomainGrant extends MailDomainGrant {
  organization?: { id: string; name: string };
}

export type InstanceMuteScope = "ORG" | "DOMAIN";

export interface InstanceAdminMute {
  id: string;
  scope: InstanceMuteScope;
  target: string;
  createdAt: string;
}

export interface MailboxProvisionResult {
  smtpConnection: SMTPConnection;
  inboxAccountId: string;
  email: string;
  /** The human's mailbox login password — shown exactly once. */
  mailboxPassword: string;
  /** False = created fine but the SMTP handshake hasn't verified yet. */
  verified: boolean;
}

/** How a mailbox row relates to the mail server and to QQueue. */
export type MailboxOrigin = "MANAGED" | "SERVER_ONLY" | "EXTERNAL" | "MISSING";

/** One row of the Mailboxes list: mail-server inventory merged with QQueue's. */
export interface MailboxSummary {
  email: string;
  domain: string;
  name: string;
  origin: MailboxOrigin;
  /** Mail-server active flag; null for EXTERNAL rows the server never saw. */
  active: boolean | null;
  /** Bytes, 0 meaning unlimited. Null when the server didn't report. */
  quotaBytes: number | null;
  usedBytes: number | null;
  smtpConnectionId: string | null;
  /** Default Reply-To on that sending account; null when there isn't one. */
  replyTo: string | null;
  host: string | null;
  port: number | null;
  isDefault: boolean;
}

export interface MailboxPasswordResetResult {
  email: string;
  /** Shown exactly once — QQueue keeps a separate app password for sending. */
  mailboxPassword: string;
}

export interface MailboxAdoptResult {
  smtpConnection: SMTPConnection;
  inboxAccountId: string;
  email: string;
  verified: boolean;
}

export interface MailboxRecreateResult {
  email: string;
  /** Shown exactly once, like provisioning's. */
  mailboxPassword: string;
  verified: boolean;
}

export interface MailboxDeleteResult {
  email: string;
  smtpConnectionDeleted: boolean;
  /** Disabled rather than deleted, so already-synced mail survives. */
  inboxAccountDisabled: boolean;
}

export interface ApiKey {
  id: string;
  organizationId: string;
  userId?: string | null;
  name: string;
  lastUsedAt?: string | null;
  createdAt: string;
  revokedAt?: string | null;
}

export const outboundWebhookEvents = [
  "email.queued",
  "email.sent",
  "email.delivered",
  "email.opened",
  "email.clicked",
  "email.bounced",
  "email.complained",
  "email.failed",
] as const;

export type OutboundWebhookEvent = (typeof outboundWebhookEvents)[number];

export interface WebhookEndpoint {
  id: string;
  organizationId: string;
  name: string;
  url: string;
  events: OutboundWebhookEvent[];
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface WebhookDelivery {
  id: string;
  organizationId: string;
  endpointId: string;
  emailEventId: string;
  eventName: string;
  status: string;
  attempts: number;
  responseStatus?: number | null;
  error?: string | null;
  nextAttemptAt?: string | null;
  deliveredAt?: string | null;
  createdAt: string;
}

export interface QueueJob {
  id: string;
  name: string;
  queueName: string;
  data: Record<string, unknown>;
  attemptsMade: number;
  attempts: number;
  timestamp: string;
  processedOn?: string | null;
  finishedOn?: string | null;
  failedReason?: string | null;
}

export interface QueueOperationsSummary {
  name: string;
  counts: {
    queued: number;
    processing: number;
    failed: number;
    completed: number;
  };
  queuedJobs: QueueJob[];
  processingJobs: QueueJob[];
  failedJobs: QueueJob[];
}

/**
 * `publicKey` is null when the instance has no VAPID pair configured, which is
 * how the dashboard knows to hide the enable-notifications control rather than
 * asking for a permission it could never act on.
 */
export interface PushPublicKey {
  publicKey: string | null;
  enabled: boolean;
}

export interface PushDevice {
  id: string;
  endpoint: string;
  userAgent: string | null;
  lastUsedAt: string | null;
  createdAt: string;
}

/** How much of one org's mail may notify you, on every device you own. */
export type InboxNotifyLevel = "ALL" | "ADDRESSED_TO_ME" | "NONE";

export interface InboxNotifyPreference {
  organizationId: string;
  notifyLevel: InboxNotifyLevel;
}

/**
 * One mailbox on the notification settings page.
 *
 * `explicit` distinguishes a deliberate exception from an inherited answer, so
 * the page can mark the one row somebody changed inside a switched-off domain.
 */
export interface InboxNotifyMailbox {
  inboxAccountId: string;
  email: string;
  name: string;
  enabled: boolean;
  explicit: boolean;
}

/**
 * The mailboxes on one domain that *you* can read — never the domain's full
 * address list. Turning a domain on covers what you were granted, nothing more.
 */
export interface InboxNotifyDomainGroup {
  domain: string;
  state: "ALL" | "NONE" | "SOME";
  mailboxes: InboxNotifyMailbox[];
}

export interface InboxNotifySettings {
  organizationId: string;
  notifyLevel: InboxNotifyLevel;
  domains: InboxNotifyDomainGroup[];
}

export interface Campaign {
  unsubscribeEnabled?: boolean;
  id: string;
  organizationId: string;
  name: string;
  status: string;
  scheduledAt?: string | null;
  cronExpression?: string | null;
  timezone?: string | null;
  lastRunAt?: string | null;
  nextRunAt?: string | null;
  templateId?: string | null;
  /** Null means the fan-out sends as the org's default account. */
  smtpConnectionId?: string | null;
  contactListId?: string | null;
  template?: { id: string; name: string; subject: string } | null;
  smtpConnection?: {
    id: string;
    name: string;
    fromEmail: string;
    fromName?: string | null;
  } | null;
  contactList?: {
    id: string;
    name: string;
    _count?: { members: number };
  } | null;
  _count?: { emailJobs: number };
}

export interface DashboardSummary {
  counts: {
    smtpConnections: number;
    contacts: number;
    templates: number;
    emailsToday: number;
    failedToday: number;
    processingEmails: number;
  };
  setup: {
    hasSmtpConnection: boolean;
    hasDefaultSmtp: boolean;
    hasContacts: boolean;
    hasTemplates: boolean;
  };
  defaultSmtpConnection?: {
    id: string;
    name: string;
    host: string;
    fromEmail: string;
  } | null;
  recentEmailJobs: Array<{
    id: string;
    toEmail: string;
    subject: string;
    status: string;
    smtpConnectionName?: string | null;
    createdAt: string;
    sentAt?: string | null;
  }>;
  recentEvents: Array<{
    id: string;
    type: string;
    occurredAt: string;
    emailJob: {
      toEmail: string;
      subject: string;
    };
  }>;
}

export interface CampaignAnalytics {
  campaign: { id: string; name: string; status: string };
  totals: {
    recipients: number;
    sent: number;
    failed: number;
    /** Only from sources that observe delivery (ESP webhook / DSN). */
    confirmedDelivered: number;
    opened: number;
    uniqueOpened: number;
    clicked: number;
    uniqueClicked: number;
    bounced: number;
    complained: number;
  };
  rates: { open: number; click: number; bounce: number };
  links: Array<{ url: string; clicks: number }>;
  recentEvents: Array<{
    id: string;
    type: string;
    occurredAt: string;
    toEmail: string;
  }>;
}

interface ApiErrorIssue {
  path?: (string | number)[];
  message?: string;
}

interface ApiErrorBody {
  error?: { message?: string; issues?: ApiErrorIssue[] };
}

export class ApiError extends Error {
  status: number;
  issues?: ApiErrorIssue[];

  constructor(message: string, status: number, issues?: ApiErrorIssue[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.issues = issues;
  }
}

function buildErrorMessage(status: number, body: ApiErrorBody | null) {
  const error = body?.error;

  // Zod validation errors come back generic; surface the field-level issues.
  if (error?.issues?.length) {
    const detail = error.issues
      .map((issue) => {
        const field = issue.path?.filter((part) => part !== "").join(".");
        return field ? `${field}: ${issue.message}` : issue.message;
      })
      .filter(Boolean)
      .join("; ");
    if (detail) {
      return detail;
    }
  }

  if (error?.message) {
    return error.message;
  }

  if (status === 0) {
    return "Cannot reach the API. Is the server running?";
  }

  return `Request failed (${status})`;
}

const AUTH_PREFIX = "/api/v1/auth/";

/**
 * Why this is three-valued rather than a boolean: a refresh token is good for
 * 30 days, so the only thing that justifies throwing it away is the server
 * saying it is no longer valid. Everything else — /auth/refresh is rate
 * limited (60/15min, keyed by IP, so tabs and coworkers behind one NAT share
 * the budget), the API is restarting behind a 502, wifi dropped on wake — is
 * temporary. Treating those as "signed out" is what logs someone out of a page
 * they left open; the next attempt would have succeeded.
 */
type RefreshOutcome =
  /** New tokens are stored; retry the request. */
  | "refreshed"
  /** The server rejected the token itself. The session really is over. */
  | "rejected"
  /** Could not tell. Keep the session and let the caller fail this one request. */
  | "unavailable";

// Exchange the stored refresh token for a fresh pair.
async function performRefresh(): Promise<RefreshOutcome> {
  const { refreshToken } = getSession();
  if (!refreshToken) {
    return "rejected";
  }

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
  } catch {
    return "unavailable";
  }

  if (response.status === 401 || response.status === 403) {
    return "rejected";
  }
  if (!response.ok) {
    return "unavailable";
  }

  const body = (await response.json().catch(() => null)) as {
    data?: { tokens?: { accessToken: string; refreshToken: string } };
  } | null;
  const tokens = body?.data?.tokens;
  if (!tokens?.accessToken) {
    // A 2xx we cannot read is a bug, not a verdict on the token — do not sign
    // the user out over it.
    return "unavailable";
  }

  if (getSession().refreshToken !== refreshToken) return "unavailable";

  updateTokens(tokens);
  return "refreshed";
}

// A dashboard screen has many queries in flight at once, so an expired access
// token surfaces as a burst of simultaneous 401s. Each one used to POST
// /auth/refresh on its own with the same stored token; the server rotates on
// every call, and one failure anywhere in the burst clears the session and
// bounces the user to /login. Collapse the burst into a single request that
// every caller awaits.
let inFlightRefresh: Promise<RefreshOutcome> | null = null;

function refreshTokens(): Promise<RefreshOutcome> {
  if (!inFlightRefresh) {
    inFlightRefresh = performRefresh().finally(() => {
      inFlightRefresh = null;
    });
  }
  return inFlightRefresh;
}

function redirectToLogin() {
  clearSession();
  if (
    typeof window !== "undefined" &&
    window.location.pathname !== "/login" &&
    window.location.pathname !== "/register"
  ) {
    window.location.href = "/login";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  retryOnUnauthorized = true
): Promise<T> {
  const { accessToken, user: actingUser } = getSession();
  // FormData (file uploads) must set its own multipart boundary — never force a
  // JSON content type for it.
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      headers: {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError("Cannot reach the API. Is the server running?", 0);
  }

  // Access tokens are short-lived: on a 401, try a one-time refresh + retry
  // before giving up and bouncing the user to the login screen.
  if (
    response.status === 401 &&
    retryOnUnauthorized &&
    !path.startsWith(AUTH_PREFIX)
  ) {
    if (actingUser?.id !== getSession().user?.id)
      throw new ApiError("The signed-in account changed. Try again.", 401);
    const outcome = await refreshTokens();
    if (actingUser?.id !== getSession().user?.id)
      throw new ApiError("The signed-in account changed. Try again.", 401);
    if (outcome === "refreshed") {
      return request<T>(path, options, false);
    }
    if (outcome === "rejected") {
      redirectToLogin();
    }
    // "unavailable": the session stays put and this one request fails. A poll
    // tick or a retry will pick it up once the API is reachable again.
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const body = (await response.json().catch(() => null)) as
    | ApiEnvelope<T>
    | ApiErrorBody
    | null;

  if (!response.ok) {
    const errorBody = body as ApiErrorBody | null;
    throw new ApiError(
      buildErrorMessage(response.status, errorBody),
      response.status,
      errorBody?.error?.issues
    );
  }

  return (body as ApiEnvelope<T>).data;
}

/** Shared multipart body for the import preview and the import itself. */
function buildImportForm(
  file: File,
  options: {
    organizationId: string;
    contactListId?: string;
    contactListName?: string;
  }
) {
  const form = new FormData();
  form.append("file", file);
  form.append("organizationId", options.organizationId);
  // Mutually exclusive server-side: an existing list id, or a name to create.
  if (options.contactListId) {
    form.append("contactListId", options.contactListId);
  } else if (options.contactListName) {
    form.append("contactListName", options.contactListName);
  }
  return form;
}

export const api = {
  dashboardSummary(organizationId: string) {
    return request<DashboardSummary>(
      `/api/v1/dashboard/summary?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  register(input: {
    email: string;
    password: string;
    name?: string;
    organizationName?: string;
  }) {
    return request<{
      user: { id: string; email: string; name?: string | null };
      organization: Organization;
      tokens: { accessToken: string; refreshToken: string };
    }>("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  login(input: { email: string; password: string }) {
    return request<{
      user: { id: string; email: string; name?: string | null };
      organizations: Array<{ id: string; name: string; role: string }>;
      tokens: { accessToken: string; refreshToken: string };
    }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  /**
   * The signed-in user as the server currently sees them.
   *
   * The session in localStorage is written at sign-in and never revalidated,
   * so role and `isInstanceAdmin` go stale there. This is the authoritative
   * read and the basis for every instance-admin gate in the UI.
   */
  getMe() {
    return request<{
      user: {
        id: string;
        email: string;
        name?: string | null;
        isInstanceAdmin: boolean;
      };
      organizations: Array<{ id: string; name: string; role: string }>;
    }>("/api/v1/auth/me");
  },

  /** Revoke a refresh token server-side (Phase 5). Best-effort on sign-out. */
  logout(refreshToken: string) {
    return request<{ message: string }>("/api/v1/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
  },

  requestPasswordReset(input: { email: string }) {
    return request<{ message: string; resetToken?: string }>(
      "/api/v1/auth/password-reset/request",
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    );
  },

  resetPassword(input: { token: string; password: string }) {
    return request<{ message: string }>("/api/v1/auth/password-reset/confirm", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  setupStatus() {
    return request<SetupStatus>("/api/v1/setup/status");
  },

  completeSetup(input: { allowPublicRegistration: boolean }) {
    return request<{ setupCompletedAt: string }>("/api/v1/setup/complete", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  getInstanceSettings() {
    return request<InstanceSettings>("/api/v1/instance-settings");
  },

  updateInstanceSettings(input: { allowPublicRegistration?: boolean }) {
    return request<InstanceSettings>("/api/v1/instance-settings", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },

  instanceEnvStatus() {
    return request<InstanceEnvStatus>("/api/v1/instance-settings/env-status");
  },

  listOrganizations() {
    return request<Organization[]>("/api/v1/organizations");
  },

  createOrganization(input: { name: string }) {
    return request<Organization>("/api/v1/organizations", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  getOrganizationBranding(id: string) {
    return request<OrganizationBranding>(
      `/api/v1/organizations/${encodeURIComponent(id)}/branding`
    );
  },

  updateOrganizationBranding(id: string, input: OrganizationBranding) {
    return request<OrganizationBranding>(
      `/api/v1/organizations/${encodeURIComponent(id)}/branding`,
      {
        method: "PUT",
        body: JSON.stringify(input),
      }
    );
  },

  updateOrganization(id: string, input: { name: string }) {
    return request<Organization>(
      `/api/v1/organizations/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        body: JSON.stringify(input),
      }
    );
  },

  listSMTPConnections(organizationId: string) {
    return request<SMTPConnection[]>(
      `/api/v1/smtp-connections?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  /** Connections the current user may send as (all for OWNER/ADMIN, granted for members). */
  listSendableSMTPConnections(organizationId: string) {
    return request<SMTPConnection[]>(
      `/api/v1/smtp-connections/sendable?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  listConnectionGrants(connectionId: string) {
    return request<SmtpConnectionGrant[]>(
      `/api/v1/smtp-connections/${encodeURIComponent(connectionId)}/grants`
    );
  },

  addConnectionGrant(connectionId: string, userId: string) {
    return request<SmtpConnectionGrant>(
      `/api/v1/smtp-connections/${encodeURIComponent(connectionId)}/grants`,
      { method: "POST", body: JSON.stringify({ userId }) }
    );
  },

  removeConnectionGrant(connectionId: string, userId: string) {
    return request<void>(
      `/api/v1/smtp-connections/${encodeURIComponent(connectionId)}/grants/${encodeURIComponent(userId)}`,
      { method: "DELETE" }
    );
  },

  getMailcowStatus(organizationId: string) {
    return request<MailcowStatus>(
      `/api/v1/mailcow/status?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  provisionMailbox(input: Record<string, unknown>) {
    return request<MailboxProvisionResult>("/api/v1/mailcow/provision", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  listMailboxes(organizationId: string) {
    return request<MailboxSummary[]>(
      `/api/v1/mailcow/mailboxes?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  adoptMailbox(
    email: string,
    input: {
      organizationId: string;
      name?: string;
      replyTo?: string;
      assignToUserId?: string;
    }
  ) {
    return request<MailboxAdoptResult>(
      `/api/v1/mailcow/mailboxes/${encodeURIComponent(email)}/adopt`,
      { method: "POST", body: JSON.stringify(input) }
    );
  },

  resetMailboxPassword(email: string, organizationId: string) {
    return request<MailboxPasswordResetResult>(
      `/api/v1/mailcow/mailboxes/${encodeURIComponent(email)}/password`,
      { method: "POST", body: JSON.stringify({ organizationId }) }
    );
  },

  setMailboxActive(email: string, organizationId: string, active: boolean) {
    return request<{ email: string; active: boolean }>(
      `/api/v1/mailcow/mailboxes/${encodeURIComponent(email)}`,
      { method: "PATCH", body: JSON.stringify({ organizationId, active }) }
    );
  },

  recreateMailbox(email: string, organizationId: string) {
    return request<MailboxRecreateResult>(
      `/api/v1/mailcow/mailboxes/${encodeURIComponent(email)}/recreate`,
      { method: "POST", body: JSON.stringify({ organizationId }) }
    );
  },

  /** Drop QQueue's sending account and sync; the mailbox stays on the server. */
  disconnectMailbox(email: string, organizationId: string) {
    return request<MailboxDeleteResult>(
      `/api/v1/mailcow/mailboxes/${encodeURIComponent(email)}/disconnect`,
      { method: "POST", body: JSON.stringify({ organizationId }) }
    );
  },

  deleteMailbox(email: string, organizationId: string) {
    return request<MailboxDeleteResult>(
      `/api/v1/mailcow/mailboxes/${encodeURIComponent(email)}?organizationId=${encodeURIComponent(organizationId)}`,
      { method: "DELETE" }
    );
  },

  /* --------------------------------------------------------------------
   * Instance administration
   *
   * None of these take an organizationId: they are install-scoped, gated on
   * isInstanceAdmin rather than org membership. Mail domains moved here from
   * /mailcow because a Mailcow domain is instance-global — org OWNER was never
   * the right permission for the mail server everyone shares.
   * ------------------------------------------------------------------ */

  listInstanceOrganizations() {
    return request<InstanceOrganizationSummary[]>(
      "/api/v1/instance-admin/organizations"
    );
  },

  getInstanceOrganization(id: string) {
    return request<InstanceOrganizationDetail>(
      `/api/v1/instance-admin/organizations/${encodeURIComponent(id)}`
    );
  },

  listInstanceMailDomains() {
    return request<InstanceMailDomainSummary[]>(
      "/api/v1/instance-admin/domains"
    );
  },

  createInstanceMailDomain(input: Record<string, unknown>) {
    return request<{
      domain: InstanceMailDomainSummary;
      dns: MailDomainDnsStatus;
    }>("/api/v1/instance-admin/domains", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  updateInstanceMailDomain(domain: string, input: Record<string, unknown>) {
    return request<InstanceMailDomainSummary>(
      `/api/v1/instance-admin/domains/${encodeURIComponent(domain)}`,
      { method: "PATCH", body: JSON.stringify(input) }
    );
  },

  /** Assign a domain to an org, or pass null to hand it back to the instance. */
  /** The complete set of orgs that should reach the domain, not a delta. */
  assignInstanceMailDomain(domain: string, organizationIds: string[]) {
    return request<InstanceMailDomainSummary | null>(
      `/api/v1/instance-admin/domains/${encodeURIComponent(domain)}/assignment`,
      { method: "PUT", body: JSON.stringify({ organizationIds }) }
    );
  },

  /**
   * The confirmation goes in the body rather than the query string: deleting a
   * domain must not be reproducible by replaying a URL.
   */
  deleteInstanceMailDomain(domain: string, input: { confirm: string }) {
    return request<MailDomainDeleteResult>(
      `/api/v1/instance-admin/domains/${encodeURIComponent(domain)}`,
      { method: "DELETE", body: JSON.stringify(input) }
    );
  },

  getInstanceMailDomainDns(domain: string) {
    return request<MailDomainDnsStatus>(
      `/api/v1/instance-admin/domains/${encodeURIComponent(domain)}/dns`
    );
  },

  generateInstanceMailDomainDkim(domain: string) {
    return request<MailDomainDnsStatus>(
      `/api/v1/instance-admin/domains/${encodeURIComponent(domain)}/dkim`,
      { method: "POST" }
    );
  },

  listInstanceMailboxes() {
    return request<InstanceMailboxSummary[]>(
      "/api/v1/instance-admin/mailboxes"
    );
  },

  listInstanceMailDomainGrants(organizationId?: string) {
    const query = organizationId
      ? `?organizationId=${encodeURIComponent(organizationId)}`
      : "";
    return request<InstanceMailDomainGrant[]>(
      `/api/v1/instance-admin/domain-grants${query}`
    );
  },

  addInstanceMailDomainGrant(input: {
    organizationId: string;
    userId: string;
    domain: string;
  }) {
    return request<InstanceMailDomainGrant>(
      "/api/v1/instance-admin/domain-grants",
      { method: "POST", body: JSON.stringify(input) }
    );
  },

  removeInstanceMailDomainGrant(id: string) {
    return request<void>(
      `/api/v1/instance-admin/domain-grants/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },

  listInstanceMutes() {
    return request<InstanceAdminMute[]>("/api/v1/instance-admin/mutes");
  },

  addInstanceMute(input: { scope: InstanceMuteScope; target: string }) {
    return request<InstanceAdminMute>("/api/v1/instance-admin/mutes", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  removeInstanceMute(id: string) {
    return request<void>(
      `/api/v1/instance-admin/mutes/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },

  createSMTPConnection(input: Record<string, unknown>) {
    return request<SMTPConnection>("/api/v1/smtp-connections", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  updateSMTPConnection(id: string, input: Record<string, unknown>) {
    return request<SMTPConnection>(`/api/v1/smtp-connections/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  deleteSMTPConnection(id: string) {
    return request<void>(`/api/v1/smtp-connections/${id}`, {
      method: "DELETE",
    });
  },

  /** On-demand credential test; a `verified: false` result carries the reason. */
  verifySMTPConnection(id: string) {
    return request<{ verified: boolean; message?: string }>(
      `/api/v1/smtp-connections/${encodeURIComponent(id)}/verify`,
      { method: "POST" }
    );
  },

  listContacts(organizationId: string) {
    return request<Contact[]>(
      `/api/v1/contacts?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  createContact(input: Record<string, unknown>) {
    return request<Contact>("/api/v1/contacts", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  updateContact(id: string, input: Record<string, unknown>) {
    return request<Contact>(`/api/v1/contacts/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  deleteContact(id: string) {
    return request<void>(`/api/v1/contacts/${id}`, { method: "DELETE" });
  },

  importContacts(
    file: File,
    options: {
      organizationId: string;
      contactListId?: string;
      contactListName?: string;
      defaultResolution?: ContactImportResolution;
      overrides?: Record<string, ContactImportOverride>;
    }
  ) {
    const form = buildImportForm(file, options);
    if (options.defaultResolution) {
      form.append("defaultResolution", options.defaultResolution);
    }
    // Multipart fields are text, so per-email decisions travel as JSON. Only the
    // rows the user decided individually are sent; the rest take the default.
    if (options.overrides && Object.keys(options.overrides).length > 0) {
      form.append("overrides", JSON.stringify(options.overrides));
    }
    return request<ContactImportSummary>("/api/v1/contacts/import", {
      method: "POST",
      body: form,
    });
  },

  /**
   * Dry-run an import. Writes nothing; returns how each row would land so
   * duplicates can be resolved before committing. The file is uploaded again on
   * commit rather than parked server-side, which keeps the import stateless.
   */
  previewImportContacts(
    file: File,
    options: {
      organizationId: string;
      contactListId?: string;
      contactListName?: string;
    }
  ) {
    return request<ContactImportPreview>("/api/v1/contacts/import/preview", {
      method: "POST",
      body: buildImportForm(file, options),
    });
  },

  bulkDeleteContacts(organizationId: string, contactIds: string[]) {
    return request<{ deleted: number }>("/api/v1/contacts/bulk-delete", {
      method: "POST",
      body: JSON.stringify({ organizationId, contactIds }),
    });
  },

  // CSV export streams text/csv, not JSON, so it bypasses request() and returns
  // the raw CSV text for the caller to turn into a download.
  async exportContacts(organizationId: string, contactListId?: string) {
    const params = new URLSearchParams({ organizationId });
    if (contactListId) {
      params.set("contactListId", contactListId);
    }
    const { accessToken } = getSession();
    const response = await fetch(
      `${apiBaseUrl}/api/v1/contacts/export?${params.toString()}`,
      {
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      }
    );
    if (!response.ok) {
      throw new ApiError("Unable to export contacts", response.status);
    }
    return response.text();
  },

  getContactActivity(
    contactId: string,
    options: { cursor?: string; limit?: number } = {}
  ) {
    const params = new URLSearchParams();
    if (options.cursor) {
      params.set("cursor", options.cursor);
    }
    if (options.limit) {
      params.set("limit", String(options.limit));
    }
    const query = params.toString();
    return request<ContactActivity>(
      `/api/v1/contacts/${contactId}/activity${query ? `?${query}` : ""}`
    );
  },

  previewSegment(input: Record<string, unknown>) {
    return request<SegmentPreview>("/api/v1/contacts/segment/preview", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  listContactLists(organizationId: string) {
    return request<ContactList[]>(
      `/api/v1/contact-lists?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  createContactList(input: Record<string, unknown>) {
    return request<ContactList>("/api/v1/contact-lists", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  updateContactList(id: string, input: Record<string, unknown>) {
    return request<ContactList>(`/api/v1/contact-lists/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  deleteContactList(id: string) {
    return request<void>(`/api/v1/contact-lists/${id}`, { method: "DELETE" });
  },

  createListFromSegment(input: Record<string, unknown>) {
    return request<ContactList>("/api/v1/contact-lists/from-segment", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  listSuppressions(organizationId: string) {
    return request<Suppression[]>(
      `/api/v1/suppressions?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  addSuppression(input: {
    organizationId: string;
    email: string;
    reason?: string;
  }) {
    return request<Suppression>("/api/v1/suppressions", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  deleteSuppression(id: string) {
    return request<void>(`/api/v1/suppressions/${id}`, { method: "DELETE" });
  },

  // Phase D — auto-suppression policy, throttles, segments, deliverability.

  getSuppressionPolicy(organizationId: string) {
    return request<SuppressionPolicy>(
      `/api/v1/suppressions/policy?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  updateSuppressionPolicy(input: {
    organizationId: string;
    softBounceThreshold: number;
    softBounceWindowDays: number;
  }) {
    return request<SuppressionPolicy>("/api/v1/suppressions/policy", {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  listDomainThrottles(organizationId: string) {
    return request<DomainThrottleList>(
      `/api/v1/domain-throttles?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  upsertDomainThrottle(input: {
    organizationId: string;
    domain: string;
    maxPerMinute: number;
  }) {
    return request<DomainThrottle>("/api/v1/domain-throttles", {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  deleteDomainThrottle(id: string) {
    return request<void>(`/api/v1/domain-throttles/${id}`, {
      method: "DELETE",
    });
  },

  listSegments(organizationId: string) {
    return request<Segment[]>(
      `/api/v1/segments?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  createSegment(input: Record<string, unknown>) {
    return request<Segment>("/api/v1/segments", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  updateSegment(id: string, input: Record<string, unknown>) {
    return request<Segment>(`/api/v1/segments/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  deleteSegment(id: string) {
    return request<void>(`/api/v1/segments/${id}`, { method: "DELETE" });
  },

  previewSegmentRules(input: { organizationId: string; rules: unknown }) {
    return request<SegmentPreview>("/api/v1/segments/preview", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  configureAbTest(campaignId: string, input: Record<string, unknown>) {
    return request<Campaign>(`/api/v1/campaigns/${campaignId}/ab-test`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  deliverabilityOverview(organizationId: string) {
    return request<DeliverabilityOverview>(
      `/api/v1/deliverability/overview?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  deliverabilityDomains(organizationId: string) {
    return request<DeliverabilityDomains>(
      `/api/v1/deliverability/domains?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  unattributedBounces(organizationId: string) {
    return request<UnattributedBounces>(
      `/api/v1/deliverability/unattributed-bounces?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  deliverabilityAlerts(organizationId: string) {
    return request<DeliverabilityAlerts>(
      `/api/v1/deliverability/alerts?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  listTemplates(organizationId: string) {
    return request<Template[]>(
      `/api/v1/templates?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  getTemplate(id: string) {
    return request<Template>(`/api/v1/templates/${id}`);
  },

  createTemplate(input: Record<string, unknown>) {
    return request<Template>("/api/v1/templates", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  updateTemplate(id: string, input: Record<string, unknown>) {
    return request<Template>(`/api/v1/templates/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  deleteTemplate(id: string) {
    return request<void>(`/api/v1/templates/${id}`, { method: "DELETE" });
  },

  cloneTemplate(id: string) {
    return request<Template>(`/api/v1/templates/${id}/clone`, {
      method: "POST",
    });
  },

  previewTemplate(input: {
    organizationId: string;
    subject?: string;
    html?: string;
    templateId?: string;
    variables?: TemplateVariable[] | null;
    data?: Record<string, string>;
  }) {
    return request<{ subject: string; html: string }>(
      "/api/v1/templates/preview",
      { method: "POST", body: JSON.stringify(input) }
    );
  },

  testSendTemplate(
    id: string,
    input: {
      organizationId: string;
      to?: string;
      data?: Record<string, string>;
      smtpConnectionId?: string;
    }
  ) {
    return request<{ id: string; status: string }>(
      `/api/v1/templates/${id}/test`,
      { method: "POST", body: JSON.stringify(input) }
    );
  },

  listCampaigns(organizationId: string) {
    return request<Campaign[]>(
      `/api/v1/campaigns?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  campaignAnalytics(id: string) {
    return request<CampaignAnalytics>(`/api/v1/campaigns/${id}/analytics`);
  },

  createCampaign(input: Record<string, unknown>) {
    return request<Campaign>("/api/v1/campaigns", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  updateCampaign(id: string, input: Record<string, unknown>) {
    return request<Campaign>(`/api/v1/campaigns/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  duplicateCampaign(id: string) {
    return request<Campaign>(`/api/v1/campaigns/${id}/duplicate`, {
      method: "POST",
    });
  },

  deleteCampaign(id: string) {
    return request<void>(`/api/v1/campaigns/${id}`, { method: "DELETE" });
  },

  sendCampaignNow(id: string) {
    return request<Campaign>(`/api/v1/campaigns/${id}/send`, {
      method: "POST",
    });
  },

  scheduleCampaign(id: string, scheduledAt: string) {
    return request<Campaign>(`/api/v1/campaigns/${id}/schedule`, {
      method: "POST",
      body: JSON.stringify({ scheduledAt }),
    });
  },

  setCampaignRecurrence(
    id: string,
    input: { cronExpression: string; timezone: string }
  ) {
    return request<Campaign>(`/api/v1/campaigns/${id}/recurrence`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  pauseCampaign(id: string) {
    return request<Campaign>(`/api/v1/campaigns/${id}/pause`, {
      method: "POST",
    });
  },

  resumeCampaign(id: string) {
    return request<Campaign>(`/api/v1/campaigns/${id}/resume`, {
      method: "POST",
    });
  },

  sendEmail(input: Record<string, unknown>) {
    return request<{ id: string; status: string }>(
      "/api/v1/transactional-email/send",
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    );
  },

  sendManualEmail(input: Record<string, unknown>) {
    return request<{ id: string; status: string }>(
      "/api/v1/manual-email/send",
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    );
  },

  previewEmail(input: Record<string, unknown>) {
    return request<EmailPreviewResult>("/api/v1/manual-email/preview", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  listRecipientSuggestions(organizationId: string) {
    return request<RecipientSuggestion[]>(
      `/api/v1/manual-email/recipient-suggestions?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  listOutbox(organizationId: string) {
    return request<OutboxEmail[]>(
      `/api/v1/outbox?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  listSentEmails(query: SentEmailQuery) {
    const params = new URLSearchParams({
      organizationId: query.organizationId,
    });
    // Only the filters that are actually set travel: an omitted parameter takes
    // the server's default, so the query string stays readable in the network
    // tab and an unfiltered request is just `?organizationId=…`.
    if (query.q) params.set("q", query.q);
    if (query.origin && query.origin !== "all")
      params.set("origin", query.origin);
    if (query.outcome && query.outcome !== "all")
      params.set("outcome", query.outcome);
    if (query.smtpConnectionId)
      params.set("smtpConnectionId", query.smtpConnectionId);
    if (query.days) params.set("days", String(query.days));
    if (query.page && query.page > 1) params.set("page", String(query.page));
    if (query.pageSize) params.set("pageSize", String(query.pageSize));
    return request<SentEmailPage>(`/api/v1/sent?${params.toString()}`);
  },

  getSentEmail(id: string, organizationId: string) {
    return request<SentEmailDetail>(
      `/api/v1/sent/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  cancelOutboxEmail(id: string, organizationId: string) {
    return request<{ id: string; status: string }>(
      `/api/v1/outbox/${encodeURIComponent(id)}/cancel`,
      { method: "POST", body: JSON.stringify({ organizationId }) }
    );
  },

  manualEmailStatus(emailJobId: string, organizationId: string) {
    return request<ManualEmailDeliveryStatus>(
      `/api/v1/manual-email/${emailJobId}/status?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  uploadAttachment(
    file: File,
    options: {
      organizationId: string;
      emailDraftId?: string;
      uploadId?: string;
      signal?: AbortSignal;
    }
  ) {
    const form = new FormData();
    const scope = `${getSession().user?.id}:${options.organizationId}:${options.emailDraftId ?? ""}`;
    const identities = uploadIdentities.get(file) ?? new Map<string, string>();
    const uploadId =
      options.uploadId ?? identities.get(scope) ?? crypto.randomUUID();
    identities.set(scope, uploadId);
    uploadIdentities.set(file, identities);
    form.append("uploadId", uploadId);
    form.append("file", file);
    form.append("organizationId", options.organizationId);
    if (options.emailDraftId) {
      form.append("emailDraftId", options.emailDraftId);
    }
    return request<EmailAttachment>("/api/v1/attachments", {
      method: "POST",
      body: form,
      signal: options.signal,
    }).then((attachment) => ({ ...attachment, uploadId }));
  },

  deleteAttachment(id: string) {
    return request<void>(`/api/v1/attachments/${id}`, { method: "DELETE" });
  },

  /**
   * Upload an image for embedding in email HTML. The returned `url` is public
   * and absolute — recipients' mail clients fetch it with no session.
   */
  uploadImage(file: File, options: { organizationId: string }) {
    const form = new FormData();
    form.append("file", file);
    form.append("organizationId", options.organizationId);
    return request<ImageAsset>("/api/v1/images", {
      method: "POST",
      body: form,
    });
  },

  listEmailDrafts(organizationId: string) {
    return request<EmailDraft[]>(
      `/api/v1/email-drafts?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  getEmailDraft(id: string) {
    return request<EmailDraft>(`/api/v1/email-drafts/${id}`);
  },
  getMailboxDraftSource(id: string) {
    return request<MailboxDraftStatus>(
      `/api/v1/email-drafts/${id}/mailbox-source`
    );
  },
  reviewMailboxDraftSource(
    id: string,
    expectedRevision: number,
    expectedVersion: string
  ) {
    return request<EmailDraft>(
      `/api/v1/email-drafts/${id}/mailbox-source/review`,
      {
        method: "POST",
        body: JSON.stringify({ expectedRevision, expectedVersion }),
      }
    );
  },
  prepareMailboxDraftCopy(
    id: string,
    organizationId: string,
    clientId: string,
    expectedVersion: string
  ) {
    return request<EmailDraft>(
      `/api/v1/inbox/messages/${id}/draft-copy?organizationId=${encodeURIComponent(organizationId)}`,
      { method: "POST", body: JSON.stringify({ clientId, expectedVersion }) }
    );
  },

  listOrganizationMembers(organizationId: string) {
    return request<OrganizationMember[]>(
      `/api/v1/organizations/${organizationId}/members`
    );
  },

  updateMemberRole(organizationId: string, userId: string, role: string) {
    return request<OrganizationMember>(
      `/api/v1/organizations/${encodeURIComponent(organizationId)}/members/${encodeURIComponent(userId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ role }),
      }
    );
  },

  removeMember(organizationId: string, userId: string) {
    return request<void>(
      `/api/v1/organizations/${encodeURIComponent(organizationId)}/members/${encodeURIComponent(userId)}`,
      { method: "DELETE" }
    );
  },

  listInvites(organizationId: string) {
    return request<OrganizationInvite[]>(
      `/api/v1/invitations?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  createInvite(input: {
    organizationId: string;
    email: string;
    role: string;
    smtpConnectionIds?: string[];
  }) {
    return request<{
      invite: OrganizationInvite;
      acceptUrl: string;
      emailQueued: boolean;
    }>("/api/v1/invitations", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  revokeInvite(id: string) {
    return request<OrganizationInvite>(
      `/api/v1/invitations/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },

  lookupInvite(token: string) {
    return request<InviteLookup>(
      `/api/v1/invitations/lookup?token=${encodeURIComponent(token)}`
    );
  },

  acceptInvite(input: { token: string; password?: string; name?: string }) {
    return request<InviteAcceptResult>("/api/v1/invitations/accept", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  createEmailDraft(input: Record<string, unknown>) {
    return request<EmailDraft>("/api/v1/email-drafts", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  updateEmailDraft(id: string, input: Record<string, unknown>) {
    return request<EmailDraft>(`/api/v1/email-drafts/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  deleteEmailDraft(id: string) {
    return request<void>(`/api/v1/email-drafts/${id}`, { method: "DELETE" });
  },

  listInboxAccounts(organizationId: string) {
    return request<InboxAccount[]>(
      `/api/v1/inbox/accounts?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  createInboxAccount(input: Record<string, unknown>) {
    return request<InboxAccount>("/api/v1/inbox/accounts", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  updateInboxAccount(id: string, input: Record<string, unknown>) {
    return request<InboxAccount>(
      `/api/v1/inbox/accounts/${id}?organizationId=${encodeURIComponent(String(input.organizationId ?? ""))}`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      }
    );
  },

  deleteInboxAccount(id: string, organizationId: string) {
    return request<void>(
      `/api/v1/inbox/accounts/${id}?organizationId=${encodeURIComponent(organizationId)}`,
      { method: "DELETE" }
    );
  },

  createInboxMove(id: string, organizationId: string, input: InboxMoveInput) {
    return request<InboxMoveBatchSummary>(
      `/api/v1/inbox/messages/${encodeURIComponent(id)}/moves`,
      {
        method: "POST",
        body: JSON.stringify({ ...input, organizationId }),
      }
    );
  },
  getInboxMoveBatch(id: string, organizationId: string) {
    return request<InboxMoveBatchSummary>(
      `/api/v1/inbox/move-batches/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(organizationId)}`
    );
  },
  recentInboxMoves(id: string, organizationId: string) {
    return request<InboxMoveBatchSummary[]>(
      `/api/v1/inbox/messages/${encodeURIComponent(id)}/moves?organizationId=${encodeURIComponent(organizationId)}`
    );
  },
  checkInboxMoves(id: string, organizationId: string) {
    return request<{ queued: true }>(
      `/api/v1/inbox/messages/${encodeURIComponent(id)}/moves/check`,
      { method: "POST", body: JSON.stringify({ organizationId }) }
    );
  },
  listInboxFolders(organizationId: string, inboxAccountId?: string) {
    const params = new URLSearchParams({ organizationId });
    if (inboxAccountId) params.set("inboxAccountId", inboxAccountId);
    return request<InboxFolder[]>(`/api/v1/inbox/folders?${params}`);
  },
  markInboundMessageFlagged(
    id: string,
    organizationId: string,
    flagged: boolean
  ) {
    return request<InboundMessage>(
      `/api/v1/inbox/messages/${encodeURIComponent(id)}/flag`,
      {
        method: "PATCH",
        body: JSON.stringify({ organizationId, flagged }),
      }
    );
  },
  listInboundMessages(input: {
    organizationId: string;
    q?: string;
    read?: "read" | "unread" | "all";
    cursor?: string;
    inboxAccountId?: string;
    folderId?: string;
    view?: MailboxView;
  }) {
    const params = new URLSearchParams({
      organizationId: input.organizationId,
    });
    if (input.q) params.set("q", input.q);
    if (input.read) params.set("read", input.read);
    if (input.cursor) params.set("cursor", input.cursor);
    if (input.folderId) params.set("folderId", input.folderId);
    if (input.view) params.set("view", input.view);
    if (input.inboxAccountId)
      params.set("inboxAccountId", input.inboxAccountId);
    return request<InboundMessageList>(
      `/api/v1/inbox/messages?${params.toString()}`
    );
  },

  inboxUnreadCount(organizationId: string) {
    return request<{ count: number; hasMore: boolean }>(
      `/api/v1/inbox/messages/unread-count?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  getInboxConversation(
    id: string,
    organizationId: string,
    window?: { before?: string; after?: string }
  ) {
    const params = new URLSearchParams({ organizationId, paged: "true" });
    if (window?.before) params.set("before", window.before);
    if (window?.after) params.set("after", window.after);
    return request<InboxConversation>(
      `/api/v1/inbox/messages/${encodeURIComponent(id)}/conversation?${params}`
    );
  },
  touchReplyPresence(
    messageId: string,
    organizationId: string,
    clientId: string
  ) {
    return request<{ expiresAt: string }>(
      `/api/v1/inbox/messages/${encodeURIComponent(messageId)}/reply-presence`,
      { method: "PUT", body: JSON.stringify({ organizationId, clientId }) }
    );
  },
  leaveReplyPresence(
    messageId: string,
    organizationId: string,
    clientId: string
  ) {
    return request<{ left: boolean }>(
      `/api/v1/inbox/messages/${encodeURIComponent(messageId)}/reply-presence`,
      { method: "DELETE", body: JSON.stringify({ organizationId, clientId }) }
    );
  },
  syncInbox(organizationId: string, inboxAccountId?: string) {
    return request<{ queued: number }>("/api/v1/inbox/sync", {
      method: "POST",
      body: JSON.stringify({ organizationId, inboxAccountId }),
    });
  },
  retryInboundContent(messageId: string, organizationId: string) {
    return request<{ queued: boolean }>(
      `/api/v1/inbox/messages/${encodeURIComponent(messageId)}/content/retry`,
      { method: "POST", body: JSON.stringify({ organizationId }) }
    );
  },

  markInboundMessagesRead(
    organizationId: string,
    messageIds: string[],
    read: boolean
  ) {
    return request<{ updated: number }>("/api/v1/inbox/messages/read", {
      method: "PATCH",
      body: JSON.stringify({ organizationId, messageIds, read }),
    });
  },

  markInboundMessageRead(
    id: string,
    input: { organizationId: string; read: boolean }
  ) {
    return request<InboundMessage>(
      `/api/v1/inbox/messages/${id}/read?organizationId=${encodeURIComponent(input.organizationId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ read: input.read }),
      }
    );
  },

  // Returns a Blob rather than JSON, so it bypasses request(). The endpoint is
  // authenticated, so the bearer token has to be attached explicitly — the file
  // can't simply be linked to with an <a href>.
  async downloadInboundAttachment(input: {
    messageId: string;
    attachmentId: string;
    organizationId: string;
  }) {
    const { accessToken } = getSession();
    const response = await fetch(
      `${apiBaseUrl}/api/v1/inbox/messages/${encodeURIComponent(input.messageId)}/attachments/${encodeURIComponent(input.attachmentId)}?organizationId=${encodeURIComponent(input.organizationId)}`,
      {
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      }
    );
    if (!response.ok) {
      throw new ApiError("Unable to download attachment", response.status);
    }
    return response.blob();
  },

  // The outbound twin of the above: a part of a message we sent, rather than
  // one we received. Same reason it bypasses request() — the response is bytes,
  // and the bearer token has to ride on an explicit fetch.
  async downloadAttachment(id: string) {
    const { accessToken } = getSession();
    const response = await fetch(
      `${apiBaseUrl}/api/v1/attachments/${encodeURIComponent(id)}`,
      {
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      }
    );
    if (!response.ok) {
      throw new ApiError("Unable to download attachment", response.status);
    }
    return response.blob();
  },

  listRecurringSends(organizationId: string) {
    return request<RecurringSend[]>(
      `/api/v1/recurring-sends?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  createRecurringSend(input: RecurringSendCreatePayload) {
    return request<RecurringSend>("/api/v1/recurring-sends", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  pauseRecurringSend(id: string) {
    return request<RecurringSend>(`/api/v1/recurring-sends/${id}/pause`, {
      method: "POST",
    });
  },

  resumeRecurringSend(id: string) {
    return request<RecurringSend>(`/api/v1/recurring-sends/${id}/resume`, {
      method: "POST",
    });
  },

  deleteRecurringSend(id: string) {
    return request<void>(`/api/v1/recurring-sends/${id}`, { method: "DELETE" });
  },

  searchMail(organizationId: string, input: Partial<MailSearchInput>) {
    const query = new URLSearchParams({ organizationId });
    for (const [key, value] of Object.entries(input))
      if (value !== undefined) query.set(key, String(value));
    return request<MailSearchPage>(`/api/v1/mail-search?${query}`);
  },
  searchableMailboxes(organizationId: string) {
    return request<{ email: string; name: string }[]>(
      `/api/v1/mail-search/mailboxes?organizationId=${encodeURIComponent(organizationId)}`
    );
  },
  outgoingMail(id: string, organizationId: string) {
    return request<SentEmailDetail>(
      `/api/v1/mail-search/outgoing/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  listMailSignatures(organizationId: string) {
    return request<PersonalMailSignature[]>(
      `/api/v1/mail-preferences/signatures?organizationId=${encodeURIComponent(organizationId)}`
    );
  },
  saveMailSignature(organizationId: string, input: MailSignatureInput) {
    return request<{
      revision: number;
      text: string;
      enabled: boolean;
      smtpConnectionId: string;
    }>(
      `/api/v1/mail-preferences/signatures?organizationId=${encodeURIComponent(organizationId)}`,
      { method: "PUT", body: JSON.stringify(input) }
    );
  },

  prepareInboundForward(id: string, organizationId: string, clientId: string) {
    return request<EmailDraft>(
      `/api/v1/inbox/messages/${id}/forward?organizationId=${encodeURIComponent(organizationId)}`,
      { method: "POST", body: JSON.stringify({ clientId }) }
    );
  },

  replyToInboundMessage(
    id: string,
    input: {
      organizationId: string;
      idempotencyKey?: string;
      smtpConnectionId?: string;
      subject: string;
      html?: string;
      text?: string;
      attachmentIds?: string[];
      replyAll?: boolean;
      draftId?: string;
      expectedRevision?: number;
      to?: string[];
      cc?: string[];
      bcc?: string[];
    }
  ) {
    return request<{ id: string; status: string }>(
      `/api/v1/inbox/messages/${id}/reply?organizationId=${encodeURIComponent(input.organizationId)}`,
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    );
  },

  listApiKeys(organizationId: string) {
    return request<ApiKey[]>(
      `/api/v1/api-keys?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  createApiKey(input: { organizationId: string; name: string }) {
    return request<{ apiKey: ApiKey; key: string }>("/api/v1/api-keys", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  revokeApiKey(id: string) {
    return request<ApiKey>(`/api/v1/api-keys/${id}/revoke`, {
      method: "POST",
    });
  },

  listWebhookEndpoints(organizationId: string) {
    return request<WebhookEndpoint[]>(
      `/api/v1/webhook-endpoints?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  createWebhookEndpoint(input: {
    organizationId: string;
    name: string;
    url: string;
    events: OutboundWebhookEvent[];
    enabled?: boolean;
  }) {
    return request<{ endpoint: WebhookEndpoint; secret: string }>(
      "/api/v1/webhook-endpoints",
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    );
  },

  deleteWebhookEndpoint(id: string) {
    return request<void>(`/api/v1/webhook-endpoints/${id}`, {
      method: "DELETE",
    });
  },

  listWebhookDeliveries(endpointId: string) {
    return request<WebhookDelivery[]>(
      `/api/v1/webhook-endpoints/${endpointId}/deliveries`
    );
  },

  retryWebhookDelivery(deliveryId: string) {
    return request<WebhookDelivery>(
      `/api/v1/webhook-endpoints/deliveries/${deliveryId}/retry`,
      {
        method: "POST",
      }
    );
  },

  queueOperations(organizationId: string) {
    return request<QueueOperationsSummary[]>(
      `/api/v1/queue-operations?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  retryQueueJob(queueName: string, jobId: string, organizationId: string) {
    return request<QueueJob>(
      `/api/v1/queue-operations/${encodeURIComponent(queueName)}/jobs/${encodeURIComponent(jobId)}/retry`,
      {
        method: "POST",
        body: JSON.stringify({ organizationId }),
      }
    );
  },

  pushPublicKey() {
    return request<PushPublicKey>("/api/v1/push/public-key");
  },

  listPushSubscriptions() {
    return request<PushDevice[]>("/api/v1/push/subscriptions");
  },

  subscribeToPush(input: {
    endpoint: string;
    keys: { p256dh: string; auth: string };
    userAgent?: string;
  }) {
    return request<{ id: string; endpoint: string; createdAt: string }>(
      "/api/v1/push/subscriptions",
      { method: "POST", body: JSON.stringify(input) }
    );
  },

  unsubscribeFromPush(endpoint: string) {
    return request<void>("/api/v1/push/subscriptions", {
      method: "DELETE",
      body: JSON.stringify({ endpoint }),
    });
  },

  inboxNotifyPreference(organizationId: string) {
    return request<InboxNotifyPreference>(
      `/api/v1/push/preferences?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  updateInboxNotifyPreference(input: {
    organizationId: string;
    notifyLevel: InboxNotifyLevel;
  }) {
    return request<InboxNotifyPreference>("/api/v1/push/preferences", {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  inboxNotifySettings(organizationId: string) {
    return request<InboxNotifySettings>(
      `/api/v1/push/notification-settings?organizationId=${encodeURIComponent(organizationId)}`
    );
  },

  /**
   * Toggle one mailbox, or a whole domain's worth at once. Answers with the
   * whole tree: a domain switch rewrites the ticks underneath it, so the reply
   * has to describe more than the row that was clicked.
   */
  updateInboxNotifyRule(input: {
    organizationId: string;
    enabled: boolean;
    target:
      | { scope: "MAILBOX"; inboxAccountId: string }
      | { scope: "DOMAIN"; domain: string };
  }) {
    return request<InboxNotifySettings>("/api/v1/push/notification-settings", {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },
};
