import {
  hasPurchaseConsumptionId,
  hasPurchaseMaterialJsonDataForConsumptionEmail,
  shouldIncludePurchaseRecipientTemplate,
  type PurchaseCostingRecord,
  type PurchaseCostingRequestType,
  type PurchaseInformationRecord,
  type PurchaseRecipientTemplateKey,
} from "./helpers";

type PermissionRoleRecord = {
  Name?: string | null;
  UserLoginNameArray?: string | Array<{
    UserID?: string | number;
    UserLogin?: string | null;
    FullName?: string | null;
    Email?: string | null;
  }> | null;
};

const PURCHASE_ROLE_TO_TEMPLATE: Array<{
  role: string;
  template: PurchaseRecipientTemplateKey;
}> = [
  { role: "tech fabric", template: "consumption" },
  { role: "tech pt", template: "consumption" },
  { role: "tech trim", template: "consumption" },
  { role: "tech embroidery", template: "consumption" },
  { role: "ie sew", template: "iedSew" },
  { role: "ie wash", template: "iedWash" },
];

function normalizePurchaseRoleName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function getPurchaseTemplateByRoleName(
  roleName: string
): PurchaseRecipientTemplateKey | null {
  const normalized = normalizePurchaseRoleName(roleName);
  const found = PURCHASE_ROLE_TO_TEMPLATE.find((item) => normalized === item.role);
  return found?.template ?? null;
}

function parsePurchasePermissionUsers(
  value: PermissionRoleRecord["UserLoginNameArray"]
) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function toPurchaseRecipientDisplayName(user: {
  FullName?: string | null;
  UserLogin?: string | null;
  Email?: string | null;
}): string {
  const candidates = [user.FullName, user.UserLogin, user.Email];
  for (const candidate of candidates) {
    const text = String(candidate ?? "").trim();
    if (text) return text;
  }
  return "User";
}

export function resolvePurchaseCostingRecipients(args: {
  requestType: PurchaseCostingRequestType;
  purchaseCosting: PurchaseCostingRecord;
  purchaseInformation: PurchaseInformationRecord;
  roleRows: PermissionRoleRecord[];
}): Map<PurchaseRecipientTemplateKey, Map<string, string>> {
  const recipientsByTemplate = new Map<
    PurchaseRecipientTemplateKey,
    Map<string, string>
  >();

  for (const roleRow of args.roleRows) {
    const roleName = String(roleRow.Name ?? "").trim();
    if (!roleName) continue;

    const template = getPurchaseTemplateByRoleName(roleName);
    if (!template) continue;

    if (
      !shouldIncludePurchaseRecipientTemplate({
        requestType: args.requestType,
        template,
        roleName,
        purchaseInformation: args.purchaseInformation,
      })
    ) {
      continue;
    }

    if (
      args.requestType === "material" &&
      template === "consumption" &&
      hasPurchaseConsumptionId(args.purchaseCosting) &&
      !hasPurchaseMaterialJsonDataForConsumptionEmail(args.purchaseCosting)
    ) {
      continue;
    }

    const users = parsePurchasePermissionUsers(roleRow.UserLoginNameArray);
    if (!recipientsByTemplate.has(template)) {
      recipientsByTemplate.set(template, new Map());
    }

    const bucket = recipientsByTemplate.get(template)!;
    for (const recipient of users) {
      const email = String(recipient.Email ?? "").trim();
      if (!email) continue;
      bucket.set(email.toLowerCase(), toPurchaseRecipientDisplayName(recipient));
    }
  }

  return recipientsByTemplate;
}
