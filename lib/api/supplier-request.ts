import { gtasApiService } from '@/lib/api-service';

export interface ApiResponse<T> {
  success: boolean | string
  status: number | string
  message: string
  data: T
}

export interface SupplierRequestListItem {
  requestNo: string
  statusId: string
  memberCompanyCode: string
  companyDivisionCode: string
  categoryCode: string
  categoryName: string
  supplierShortName: string
  supplierName: string
  supplierCode: string | null
  companyCurrencyCode: string
  accountGroupCode: string
  accountGroupName: string
  countryCode: string
  countryName: string
  supplierType: string
  onSpotIE: string
  businessSegment: string | null
  vatNumber: string
  bankAccountNumber: string
  registeredAddress: string
  reason: string | null
  fields: string | null
  addresses: string | null
  defaults: string | null
  paymentTerms: string | null
  banks: string | null
  attachments: string | null
  statusName: string
  createUserName: string
  updateUserName: string
  companyName: string
  companyShortName: string
  divisionName: string
  id: string
  description: string
  createUserId: number
  createDate: string
  updateUserId: number
  updateDate: string
  isDeleted: boolean
}

export interface SupplierRequestQueryData {
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  items: SupplierRequestListItem[];
}

export interface SupplierRequestCheckParty {
  partyType: string
  partyCode: string
  partyId: string
  name: string
  shortName: string
  address1: string
  address2: string
  address3: string
  city: string
  state: string
  postalCode: string
  countryCode: string
  countryName: string
  vatNumber: string
  buyerType: string
  supplierType: string
  memberCompanyCode: string
  companyName: string
  companyDivisionCode: string
  companyDivisionName: string
  productCatCode: string
  categoryName: string
  partyGroupTitle: string
  paymentTerms: string
  isExactMatch: boolean
}

export interface SupplierRequestCheckData {
  buyers: SupplierRequestCheckParty[];
  suppliers: SupplierRequestCheckParty[];
  hasMore: boolean;
}

export interface SupplierRequestDetail {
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
  supplierType: string
  currencyCode: string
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
  consignorAddressId: string
  consignorAddressName: string
  factoryAddressId: string
  factoryAddressName: string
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

const querySupplierRequests = async (params?: {
  FromDate?: string;
  ToDate?: string;
  CategoryCode?: string;
  StatusId?: string;
  Keyword?: string;
  PageIndex: number;
  PageSize: number;
}): Promise<ApiResponse<SupplierRequestQueryData>> => {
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

  const url = `/import-tool/supplier-requests/query?${query.toString()}`;
  const response = await gtasApiService.get<ApiResponse<SupplierRequestQueryData>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to fetch supplier requests');
  }

  return response.data;
};

const deleteSupplierRequest = async (id: string): Promise<ApiResponse<any>> => {
  const url = `/import-tool/supplier-requests/${id}`;
  const response = await gtasApiService.delete<ApiResponse<any>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to delete supplier request');
  }

  return response.data;
};

const addAndUpdateSupplierRequest = async (payload: unknown): Promise<ApiResponse<{ id?: string }>> => {
  const response = await gtasApiService.post<ApiResponse<{ id?: string }>>(
    '/import-tool/supplier-requests/add-new-or-update', payload
  );
  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to save supplier request');
  }
  return response.data;
};

const getSupplierRequestById = async (id: string): Promise<ApiResponse<SupplierRequestDetail>> => {
  const url = `/import-tool/supplier-requests/${id}`;
  const response = await gtasApiService.get<ApiResponse<SupplierRequestDetail>>(url);

  if (response.error) {
    throw new Error(response.error);
  }

  if (!response.data?.data) {
    throw new Error('Supplier request not found');
  }

  return response.data;
};

const checkSupplierRequest = async (params?: {
  Name: string | null;
  ShortName: string | null;
  PartyId?: string | null;
}): Promise<ApiResponse<SupplierRequestCheckData>> => {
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

  const url = `/import-tool/supplier-requests/check?${query.toString()}`;
  const response = await gtasApiService.get<ApiResponse<SupplierRequestCheckData>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to check supplier request');
  }

  return response.data;
};

const approveSupplierRequestById = async (id: string): Promise<ApiResponse<SupplierRequestDetail>> => {
  const url = `/import-tool/supplier-requests/${id}/approve`;
  const response = await gtasApiService.put<ApiResponse<SupplierRequestDetail>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to approve supplier request');
  }

  return response.data;
};

const denySupplierRequestById = async (id: string, reason: string): Promise<ApiResponse<SupplierRequestDetail>> => {
  const url = `/import-tool/supplier-requests/${id}/deny`;
  const response = await gtasApiService.put<ApiResponse<SupplierRequestDetail>>(url, { reason });

  if (response.error) {
    throw new Error(response.error);
  }

  if (!response.data?.data) {
    throw new Error('Supplier request denial not failed');
  }

  return response.data;
};

const cancelSupplierRequestById = async (id: string, reason: string): Promise<ApiResponse<SupplierRequestDetail>> => {
  const url = `/import-tool/supplier-requests/${id}/cancel`;
  const response = await gtasApiService.put<ApiResponse<SupplierRequestDetail>>(url, { reason });

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to cancel supplier request');
  }

  return response.data;
};

const submitSupplierRequestById = async (id: string): Promise<ApiResponse<SupplierRequestDetail>> => {
  const url = `/import-tool/supplier-requests/${id}/submit`;
  const response = await gtasApiService.put<ApiResponse<SupplierRequestDetail>>(url);

  if (response.error) {
    throw new Error(response.error);
  }

  if (!response.data?.data) {
    throw new Error('Supplier request submission not failed');
  }

  return response.data;
};

const copySupplierRequest = async (payload: any): Promise<ApiResponse<SupplierRequestDetail>> => {
  const url = `/import-tool/supplier-requests/copy`;
  const response = await gtasApiService.post<ApiResponse<SupplierRequestDetail>>(url, payload);

  if (response.error) {
    throw new Error(response.error);
  }

  if (!response.data?.data) {
    throw new Error('Supplier request copy not failed');
  }

  return response.data;
};

export const supplierRequestApi = {
  addAndUpdateSupplierRequest,
  querySupplierRequests,
  deleteSupplierRequest,
  getSupplierRequestById,
  checkSupplierRequest,
  approveSupplierRequestById,
  denySupplierRequestById,
  cancelSupplierRequestById,
  submitSupplierRequestById,
  copySupplierRequest
}
