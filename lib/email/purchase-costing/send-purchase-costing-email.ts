import { callStoredProcedureWithJson } from "@/app/lib/db/db";
import { sendMail } from "@/lib/email/send-mail";
import {
  fetchPurchaseSaleGroupForCreatedUser,
  getPurchaseTemplateTitle,
  isPurchaseCostingSent,
  resolvePurchaseCreatedUserId,
  type PurchaseCostingRecord,
  type PurchaseCostingRequestType,
  type PurchaseInformationRecord,
} from "./helpers";
import { resolvePurchaseCostingRecipients } from "./recipients";
import { buildPurchaseCostingTemplateHtml } from "./templates";

export type PurchaseCostingEmailResult = {
  purchaseCostingId: string;
  requestType: PurchaseCostingRequestType;
  sentCount: number;
  skipped?: boolean;
  sentDetails?: Array<{
    template: string;
    email: string;
    messageId: string;
  }>;
  errors: string[];
};

type PermissionRoleQueryResult = {
  data?: Array<{
    Name?: string | null;
    UserLoginNameArray?: string | Array<{
      UserID?: string | number;
      UserLogin?: string | null;
      FullName?: string | null;
      Email?: string | null;
    }> | null;
  }>;
};

async function loadPurchaseCostingRecord(
  purchaseCostingId: string,
  callerId: number
): Promise<PurchaseCostingRecord> {
  const record = (await callStoredProcedureWithJson(
    "sp_L19_PurchaseCosting",
    { Id: purchaseCostingId },
    "get_id",
    callerId
  )) as PurchaseCostingRecord;

  return record ?? {};
}

async function loadPurchaseInformationRecord(
  purchaseInformationId: string,
  callerId: number
): Promise<PurchaseInformationRecord> {
  const record = (await callStoredProcedureWithJson(
    "sp_L18_PurchaseInformation",
    { Id: purchaseInformationId },
    "get_id",
    callerId
  )) as PurchaseInformationRecord;

  return record ?? {};
}

async function loadPermissionRoleRows(callerId: number) {
  const roleResult = (await callStoredProcedureWithJson(
    "SearchUserForPermissionRoles",
    {
      RolesName: "",
      PageNumber: 1,
      PageSize: 1000,
    },
    "gets",
    callerId
  )) as PermissionRoleQueryResult;

  return Array.isArray(roleResult?.data) ? roleResult.data : [];
}

export async function sendPurchaseCostingEmail(args: {
  purchaseCostingId: string;
  requestType: PurchaseCostingRequestType;
  callerId: number;
}): Promise<PurchaseCostingEmailResult> {
  const purchaseCosting = await loadPurchaseCostingRecord(
    args.purchaseCostingId,
    args.callerId
  );

  const purchaseInformationId = String(
    purchaseCosting.PurchaseInformationId ?? ""
  ).trim();
  if (!purchaseInformationId) {
    throw new Error(
      "Cannot send email: PurchaseInformationId is missing in Purchase Costing."
    );
  }

  const purchaseInformation = await loadPurchaseInformationRecord(
    purchaseInformationId,
    args.callerId
  );

  const saleGroup = await fetchPurchaseSaleGroupForCreatedUser(
    resolvePurchaseCreatedUserId(purchaseCosting, purchaseInformation)
  );

  if (args.requestType === "cost" && isPurchaseCostingSent(purchaseCosting)) {
    return {
      purchaseCostingId: args.purchaseCostingId,
      requestType: args.requestType,
      sentCount: 0,
      skipped: true,
      errors: [],
    };
  }

  const roleRows = await loadPermissionRoleRows(args.callerId);
  const recipientsByTemplate = resolvePurchaseCostingRecipients({
    requestType: args.requestType,
    purchaseCosting,
    purchaseInformation,
    roleRows,
  });

  const sentDetails: Array<{
    template: string;
    email: string;
    messageId: string;
  }> = [];
  const errors: string[] = [];
  let sentCount = 0;

  const templateEntries = Array.from(recipientsByTemplate.entries());
  for (let i = 0; i < templateEntries.length; i += 1) {
    const [templateKey, recipients] = templateEntries[i];
    const templateTitle = getPurchaseTemplateTitle(templateKey);
    const subject = `[${templateTitle}] Automatic email`;

    const recipientEntries = Array.from(recipients.entries());
    for (let j = 0; j < recipientEntries.length; j += 1) {
      const [email, fullName] = recipientEntries[j];
      try {
        const html = buildPurchaseCostingTemplateHtml({
          templateKey,
          fullName,
          purchaseCosting,
          purchaseInformation,
          saleGroup,
        });
        const { messageId } = await sendMail({
          to: email,
          subject,
          html,
        });
        sentCount += 1;
        sentDetails.push({
          template: templateTitle,
          email,
          messageId,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        errors.push(`${templateTitle} -> ${email}: ${message}`);
      }
    }
  }

  return {
    purchaseCostingId: args.purchaseCostingId,
    requestType: args.requestType,
    sentCount,
    sentDetails: sentDetails.length > 0 ? sentDetails : undefined,
    errors,
  };
}

export function getPurchaseCostingEmailEmptyMessage(
  requestType: PurchaseCostingRequestType
): string {
  if (requestType === "material") {
    return "No recipient matched Tech Fabric / Tech Trim / Tech PT / Tech Embroidery roles. Skip sending email.";
  }
  return "No recipient matched IE Sew / IE Wash roles. Skip sending email.";
}
