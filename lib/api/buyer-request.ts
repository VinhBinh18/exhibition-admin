import { gtasApiService } from '@/lib/api-service';

export interface ApiResponse<T> {
  success: boolean | string
  status: number | string
  message: string
  data: T
}

export interface BuyerRequestListItem {
  requestNo: string
  statusId: string
  memberCompanyCode: string
  companyDivisionCode: string
  categoryCode: string
  categoryName: string
  buyerShortName: string
  buyerName: string
  buyerCode: string
  companyCurrencyCode: string
  accountGroupCode: string
  accountGroupName: string
  countryCode: string
  countryName: string
  buyerType: string
  registeredAddress: string
  reason: string | null
  fields: string | null
  addresses: string | null
  defaults: string | null
  paymentTerms: string | null
  attachments: string | null
  statusName: string
  createUserName: string
  updateUserName: string
  companyName: string
  companyShortName: string
  divisionName: string
  id: string
  description: string | null
  createUserId: number
  createDate: string
  updateUserId: number
  updateDate: string
  isDeleted: boolean
}

export interface BuyerRequestQueryData {
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  items: BuyerRequestListItem[];
}

export interface BuyerRequestCheckParty {
  partyType: string;
  partyCode: string;
  partyId: string;
  name: string;
  shortName: string;
  address1: string;
  address2: string;
  address3: string;
  city: string;
  state: string;
  postalCode: string;
  countryCode: string;
  countryName: string;
  vatNumber: string;
  buyerType: string;
  supplierType: string;
  memberCompanyCode: string;
  companyName: string;
  companyDivisionCode: string;
  companyDivisionName: string;
  productCatCode: string;
  categoryName: string;
  partyGroupTitle: string;
  paymentTerms: string | null;
  isExactMatch: boolean;
}

export interface BuyerRequestCheckData {
  buyers: BuyerRequestCheckParty[];
  suppliers: BuyerRequestCheckParty[];
  hasMore: boolean;
}

export interface BuyerRequestDetail {
  id: string
  requestNo: string
  statusId: string
  memberCompanyCode: string
  companyDivisionCode: string
  categoryCode: string
  categoryName: string
  buyerShortName: string
  buyerName: string
  buyerCode: string
  companyCurrencyCode: string
  accountGroupCode: string
  accountGroupName: string
  countryCode: string
  countryName: string
  buyerType: string
  registeredAddress: string
  reason: any
  description: any
  createUserId: number
  createDate: string
  updateUserId: number
  updateDate: string
  fields: Field[]
  addresses: Address[]
  defaults: Default[]
  paymentTerms: PaymentTerm[]
  attachments: any[]
  copiedFromPartyCode?: string | null
}

export interface Field {
  id: string
  propertyId: string
  value?: string
  valueText?: string
  sortOrder: number
  code: string
  wfxFieldName: string
  wfxTargetId: string
}

export interface Address {
  id: string
  addressTypeId: string
  addressName: string
  addressTo: string
  address1: string
  address2: string
  address3: string
  city: string
  stateProvince: string
  countryCode: string
  countryName: string
  zipCode: string
  telephone: any
  fax: any
  markAs: MarkA[]
  remarks: string
  isActive: boolean
  sortOrder: number
}

export interface MarkA {
  id: string
  code: string
  name: string
}

export interface Default {
  id: string
  isDefault: boolean
  defaultName: string
  deliveryTermCode: string
  deliveryTermName: string
  shipmentTermCode: string
  shipmentTermName: string
  currencyCode: string
  billToAddressId: string
  billToAddressName: string
  shipToAddressId: string
  shipToAddressName: string
  consigneeAddressId: string
  consigneeAddressName: string
  notify1AddressId: string
  notify1AddressName: string
  notify2AddressId: string
  notify2AddressName: string
  sortOrder: number
}

export interface PaymentTerm {
  id: string
  isDefault: boolean
  paymentTermCode: string
  paymentTermName: string
  eventCode: string
  eventName: string
  isBuyerDiscountable: any
  supplierCode: any
  supplierName: any
  supplierPaymentTermCode: any
  supplierPaymentTermName: any
  isSupplierDiscountable: any
  isActive: boolean
  sortOrder: number
}


const queryBuyerRequests = async (params?: {
  FromDate?: string;
  ToDate?: string;
  CategoryCode?: string;
  StatusId?: string;
  Keyword?: string;
  PageIndex: number;
  PageSize: number;
}): Promise<ApiResponse<BuyerRequestQueryData>> => {
  const query = new URLSearchParams();

  if (params?.FromDate) {
    query.append("FromDate", params.FromDate);
  }

  if (params?.ToDate) {
    query.append("ToDate", params.ToDate);
  }

  if (params?.CategoryCode) {
    query.append("CategoryCode", params.CategoryCode);
  }

  if (params?.Keyword) {
    query.append("Keyword", params.Keyword);
  }

  if (params?.StatusId) {
    query.append("StatusId", params.StatusId);
  }

  query.append("PageIndex", String(params?.PageIndex));
  query.append("PageSize", String(params?.PageSize));

  const url = `/import-tool/buyer-requests/query?${query.toString()}`;
  const response = await gtasApiService.get<ApiResponse<BuyerRequestQueryData>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to fetch buyer requests');
  }

  return response.data;
};

const addAndUpdateBuyerRequest = async (payload: any) => {
  const url = `/import-tool/buyer-requests/add-new-or-update`;
  const response = await gtasApiService.post<ApiResponse<any>>(url, payload);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to add buyer request');
  }

  return response.data;
};

const deleteBuyerRequest = async (id: string): Promise<ApiResponse<any>> => {
  const url = `/import-tool/buyer-requests/${id}`;
  const response = await gtasApiService.delete<ApiResponse<any>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to delete buyer request');
  }

  return response.data;
};

const getBuyerRequestById = async (id: string): Promise<ApiResponse<BuyerRequestDetail>> => {
  const url = `/import-tool/buyer-requests/${id}`;
  const response = await gtasApiService.get<ApiResponse<BuyerRequestDetail>>(url);

  if (response.error) {
    throw new Error(response.error);
  }

  if (!response.data?.data) {
    throw new Error('Buyer request not found');
  }

  return response.data;
};

const checkBuyerRequest = async (params?: {
  Name: string | null;
  ShortName: string | null;
  PartyId?: string | null;
}): Promise<ApiResponse<BuyerRequestCheckData>> => {
  const query = new URLSearchParams();

  if (params?.Name) {
    query.append("Name", params.Name);
  }

  if (params?.ShortName) {
    query.append("ShortName", params.ShortName);
  }

  if (params?.PartyId) {
    query.append("PartyId", params.PartyId);
  }

  const url = `/import-tool/buyer-requests/check?${query.toString()}`;
  const response = await gtasApiService.get<ApiResponse<BuyerRequestCheckData>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to check buyer request');
  }

  return response.data;
};

const approveBuyerRequestById = async (id: string): Promise<ApiResponse<BuyerRequestDetail>> => {
  const url = `/import-tool/buyer-requests/${id}/approve`;
  const response = await gtasApiService.put<ApiResponse<BuyerRequestDetail>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to approve buyer request');
  }

  return response.data;
};

const denyBuyerRequestById = async (id: string, reason: string): Promise<ApiResponse<BuyerRequestDetail>> => {
  const url = `/import-tool/buyer-requests/${id}/deny`;
  const response = await gtasApiService.put<ApiResponse<BuyerRequestDetail>>(url, { reason });

  if (response.error) {
    throw new Error(response.error);
  }

  if (!response.data?.data) {
    throw new Error('Buyer request denial not failed');
  }

  return response.data;
};

const cancelBuyerRequestById = async (id: string, reason: string): Promise<ApiResponse<BuyerRequestDetail>> => {
  const url = `/import-tool/buyer-requests/${id}/cancel`;
  const response = await gtasApiService.put<ApiResponse<BuyerRequestDetail>>(url, { reason });

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to cancel buyer request');
  }

  return response.data;
};

const submitBuyerRequestById = async (id: string): Promise<ApiResponse<BuyerRequestDetail>> => {
  const url = `/import-tool/buyer-requests/${id}/submit`;
  const response = await gtasApiService.put<ApiResponse<BuyerRequestDetail>>(url);

  if (response.error) {
    throw new Error(response.error);
  }

  if (!response.data?.data) {
    throw new Error('Buyer request submission not failed');
  }

  return response.data;
};

const copyBuyerRequest = async (payload: any): Promise<ApiResponse<BuyerRequestDetail>> => {
  const url = `/import-tool/buyer-requests/copy`;
  const response = await gtasApiService.post<ApiResponse<BuyerRequestDetail>>(url, payload);

  if (response.error) {
    throw new Error(response.error);
  }

  if (!response.data?.data) {
    throw new Error('Buyer request copy not failed');
  }

  return response.data;
};

export const buyerRequestApi = {
  addAndUpdateBuyerRequest,
  queryBuyerRequests,
  deleteBuyerRequest,
  getBuyerRequestById,
  checkBuyerRequest,
  approveBuyerRequestById,
  denyBuyerRequestById,
  cancelBuyerRequestById,
  submitBuyerRequestById,
  copyBuyerRequest,
}
