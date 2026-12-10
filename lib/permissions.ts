export const PERMISSIONS = {
  simpleLibrary: {
    view: { resourceId: "simpleLibrary", actionId: "view" },
    create: { resourceId: "simpleLibrary", actionId: "create" },
    update: { resourceId: "simpleLibrary", actionId: "update" },
    delete: { resourceId: "simpleLibrary", actionId: "delete" }
  },
  property: {
    view: { resourceId: "property", actionId: "view" },
    create: { resourceId: "property", actionId: "create" },
    update: { resourceId: "property", actionId: "update" },
    delete: { resourceId: "property", actionId: "delete" }
  },
  articleRequest: {
    view: { resourceId: "articleRequest", actionId: "view" },
    create: { resourceId: "articleRequest", actionId: "create" },
    update: { resourceId: "articleRequest", actionId: "update" },
    delete: { resourceId: "articleRequest", actionId: "delete" },
    submit: { resourceId: "articleRequest", actionId: "submit" },
    copy: { resourceId: "articleRequest", actionId: "copy" },
    approve: { resourceId: "articleRequest", actionId: "approve" },
    deny: { resourceId: "articleRequest", actionId: "deny" },
    cancel: { resourceId: "articleRequest", actionId: "cancel" },
    transfer: { resourceId: "articleRequest", actionId: "transfer" }
  },
  priceListRequest: {
    view: { resourceId: "priceListRequest", actionId: "view" },
    create: { resourceId: "priceListRequest", actionId: "create" },
    update: { resourceId: "priceListRequest", actionId: "update" },
    delete: { resourceId: "priceListRequest", actionId: "delete" },
    submit: { resourceId: "priceListRequest", actionId: "submit" },
    deny: { resourceId: "priceListRequest", actionId: "deny" },
    cancel: { resourceId: "priceListRequest", actionId: "cancel" },
    transfer: { resourceId: "priceListRequest", actionId: "transfer" }
  },
  buyerRequest: {
    view: { resourceId: "buyerRequest", actionId: "view" },
    create: { resourceId: "buyerRequest", actionId: "create" },
    update: { resourceId: "buyerRequest", actionId: "update" },
    delete: { resourceId: "buyerRequest", actionId: "delete" },
    submit: { resourceId: "buyerRequest", actionId: "submit" },
    cancel: { resourceId: "buyerRequest", actionId: "cancel" },
    copy: { resourceId: "buyerRequest", actionId: "copy" },
    approve: { resourceId: "buyerRequest", actionId: "approve" },
    deny: { resourceId: "buyerRequest", actionId: "deny" },
    transfer: { resourceId: "buyerRequest", actionId: "transfer" }
  },
  supplierRequest: {
    view: { resourceId: "supplierRequest", actionId: "view" },
    create: { resourceId: "supplierRequest", actionId: "create" },
    update: { resourceId: "supplierRequest", actionId: "update" },
    delete: { resourceId: "supplierRequest", actionId: "delete" },
    submit: { resourceId: "supplierRequest", actionId: "submit" },
    cancel: { resourceId: "supplierRequest", actionId: "cancel" },
    copy: { resourceId: "supplierRequest", actionId: "copy" },
    approve: { resourceId: "supplierRequest", actionId: "approve" },
    deny: { resourceId: "supplierRequest", actionId: "deny" },
    transfer: { resourceId: "supplierRequest", actionId: "transfer" }
  },
  pendingList: {
    view: { resourceId: "pendingList", actionId: "view" }
  },
  requestList: {
    view: { resourceId: "requestList", actionId: "view" },
    export: { resourceId: "requestList", actionId: "export" }
  },
  user: {
    view: { resourceId: "user", actionId: "view" },
    create: { resourceId: "user", actionId: "create" },
    update: { resourceId: "user", actionId: "update" },
    delete: { resourceId: "user", actionId: "delete" }
  },
  permissionRole: {
    view: { resourceId: "permissionRole", actionId: "view" },
    create: { resourceId: "permissionRole", actionId: "create" },
    update: { resourceId: "permissionRole", actionId: "update" },
    delete: { resourceId: "permissionRole", actionId: "delete" }
  },
  permissionResource: {
    view: { resourceId: "permissionResource", actionId: "view" }
  },
  permissionGroup: {
    view: { resourceId: "permissionGroup", actionId: "view" },
    create: { resourceId: "permissionGroup", actionId: "create" },
    update: { resourceId: "permissionGroup", actionId: "update" },
    delete: { resourceId: "permissionGroup", actionId: "delete" }
  },
  supplierAccountGroup: {
    view: { resourceId: "supplierAccountGroup", actionId: "view" },
    create: { resourceId: "supplierAccountGroup", actionId: "create" },
    update: { resourceId: "supplierAccountGroup", actionId: "update" },
    delete: { resourceId: "supplierAccountGroup", actionId: "delete" }
  },
} as const;

export type Permission = {
  resourceId: string;
  actionId: string;
};

export const MENU_PERMISSIONS: Record<string, Permission> = {
  simpleLibrary: PERMISSIONS.simpleLibrary.view,
  property: PERMISSIONS.property.view,
  "article request": PERMISSIONS.articleRequest.view,
  "price list request": PERMISSIONS.priceListRequest.view,
  "supplier request": PERMISSIONS.supplierRequest.view,
  "buyer request": PERMISSIONS.buyerRequest.view,
  "pending list": PERMISSIONS.pendingList.view,
  users: PERMISSIONS.user.view,
  permissionRole: PERMISSIONS.permissionRole.view,
  permissionResource: PERMISSIONS.permissionResource.view,
  "supplier account group": PERMISSIONS.supplierAccountGroup.view,
  "permissionGroup": PERMISSIONS.permissionGroup.view
};
