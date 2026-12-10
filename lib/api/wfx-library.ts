import { gtasApiService } from "../api-service";

export interface ApiResponse<T> {
    success: boolean | string
    status: number | string
    message: string
    data: T
}

export interface PaginationResponse<T> {
    pageIndex: number;
    pageSize: number;
    totalCount: number;
    data: T[];
}

export interface WfxArticle {
    articleID: number;
    articleCode: string;
    articleName: string;
    uom: string;
    productCatCode: string;
    productGroup: string;
    productSubCatCode: string;
    supplierCode: string;
    supplierName: string;
}

export interface WfxArticleColor {
    colorID: number;
    colorCode: string;
    colorName: string;
}

export interface WfxArticleSize {
    sizeID: number;
    sizeCode: string;
    sizeName: string;
    sortCode: number;
}

export interface WfxSupplierDeliveryTerm {
    deliveryTerms: string;
    id: string;
    defaultName: string;
    isDefault: boolean;
    lastChanged: string;
}

export interface WfxArticleCurrentPrice {
    price: number;
    currencyCode: string;
    deliveryTerm: string;
    supplierCode: string;
    colorCode: string;
    colorName: string;
    sizeCode: string;
    sizeName: string;
    validFrom: string;
    validTo: string | null;
}

export interface WfxArticleDetail extends WfxArticle {
    colors: WfxArticleColor[];
    sizes: WfxArticleSize[];
    currentPrices: WfxArticleCurrentPrice[];
}

const getArticles = async (params: {
    memberCompanyCode: null | string;
    productCatCode: null | string;
    supplierCode: null | string;
    productGroupId: string | number | null;
    keyword: null | string;
    pageIndex: number | string;
    pageSize: number | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/articles?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<WfxArticle[]>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch articles');
    }

    return response.data;
};



const getArticlesById = async (params?: {
    articleId: number;
    memberCompanyCode: string;
    supplierCode: null | string;
}) => {
    const articleId = params?.articleId;
    const memberCompanyCode = params?.memberCompanyCode;
    if (!articleId) {
        throw new Error('articleId is required to fetch article by id');
    }
    if (!memberCompanyCode) {
        throw new Error('memberCompanyCode is required to fetch article by id');
    }

    const queryParams = new URLSearchParams();
    queryParams.append('memberCompanyCode', memberCompanyCode);
    if (params?.supplierCode) {
        queryParams.append('supplierCode', params.supplierCode);
    }

    const url = `/import-tool/library/wfx-library/articles/${encodeURIComponent(articleId)}?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<WfxArticleDetail>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch article by id');
    }

    return response.data;
};






export interface WfxCompanyDivision {
    divisionName: string;
    divisionCode: string;
    companyDivisionCode: string;
}

export interface WfxCompany {
    companyName: string;
    companyShortName: string;
    memberCompanyCode: string;
    countryCode: string;
    countryName: string;
    isTrading: boolean;
    divisions: WfxCompanyDivision[];
}

const getCompany = async (mine?: boolean) => {
    const url = `/import-tool/library/wfx-library/companies${mine === undefined ? "" : `?mine=${mine}`}`;
    const response = await gtasApiService.get<ApiResponse<WfxCompany[]>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch company');
    }

    return response.data;
};

const getUOM = async (params: {
    MemberCompanyCode: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/uom?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch uom');
    }

    return response.data;
};

const getCurrency = async (params: {
    MemberCompanyCode: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/company-currencies?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch currency');
    }

    return response.data;
};

const getMaterialType = async (params: {
    ProductCatCode: null | string;
    TrimsTypeId?: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/material-types?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch material type');
    }

    return response.data;
};

const getProductGroup = async (params: {
    ProductCatCode: null | string;
    MemberCompanyCode: null | string;
    materialTypeId: unknown;
    TrimsTypeId?: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/product-groups?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch product group');
    }

    return response.data;
};

const getProductSubCategory = async (params: {
    productGroupId: unknown;
    materialTypeId: unknown;
    TrimsTypeId?: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/product-sub-categories?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch product sub category');
    }

    return response.data;
};

const getPaymentTerm = async (params: {
    MemberCompanyCode: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/payment-terms?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch payment-terms');
    }

    return response.data;
};

const getDeliveryTerm = async () => {
    const url = `/import-tool/library/wfx-library/delivery-terms`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch delivery term');
    }

    return response.data;
};

const getFabricConstruction = async () => {
    const url = `/import-tool/library/wfx-library/fabric-constructions`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch fabric constructions');
    }

    return response.data;
};

const getFabricCount = async () => {
    const url = `/import-tool/library/wfx-library/fabric-counts`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch fabric count');
    }

    return response.data;
};

export interface WfxFabricSupplier {
    supplierID: string;
    supplierCode: string;
    supplierName: string;
    supplierShortName: string;
    productCatCode: string;
    memberCompanyCode: string;
}

const getFabricSuppliers = async (params: {
    MemberCompanyCode: null | string;
    ProductCatCode: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/fabric-suppliers?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<WfxFabricSupplier[]>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch fabric-suppliers');
    }

    return response.data;
};

export interface WfxSupplierCurrency {
    id: string;
    currencyCode: string;
    symbol: string;
    rateOfExchange1: number;
    rateOfExchange2: number | null;
    rateOfExchangePer: number | null;
    decimals: number | null;
    validFrom: string;
    memberCompanyCode: string;
    companyDivisionCode: string;
}

const getSupplierCurrencies = async (params: {
    supplierCode: null | string;
    currencyCode?: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/supplier-currencies?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<WfxSupplierCurrency[]>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch supplier currencies');
    }

    return response.data;
};





const getColorCardParent = async (params: {
    MemberCompanyCode: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/color-cards?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to color card parent');
    }

    return response.data;
};

const getColorCardChildren = async (params?: {
    parentNodeCode: null | string;
    memberCompanyCode: null | string;
}) => {
    const parentNodeCode = params?.parentNodeCode;
    if (!parentNodeCode) {
        throw new Error('parentNodeCode is required to fetch color card children');
    }

    const url = `/import-tool/library/wfx-library/color-cards/${encodeURIComponent(parentNodeCode)}/children?${new URLSearchParams({
        memberCompanyCode: params?.memberCompanyCode ?? ""
    }).toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch color card children');
    }

    return response.data;
};

const getListColorGroupId = async (params: {
    colorGroupId: null | string;
    memberCompanyCode: null | string;
    keyword: null | string;
    pageIndex: number | string;
    pageSize: number | string;
}) => {
    const colorGroupId = params?.colorGroupId;

    if (!colorGroupId) {
        throw new Error('colorGroupId is required to fetch list table color');
    }

    const queryParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (
            key !== 'colorGroupId' &&
            value !== undefined &&
            value !== null
        ) {
            queryParams.append(key, String(value));
        }
    });

    const url = `/import-tool/library/wfx-library/color-cards/${encodeURIComponent(colorGroupId)}/colors?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch list color group');
    }

    return response.data;
};

const getSizeCardParent = async (params: {
    MemberCompanyCode: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/size-cards?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to size card parent');
    }

    return response.data;
};

const getSizeCardChildren = async (params?: {
    parentNodeCode: null | string;
    memberCompanyCode: null | string;
}) => {
    const parentNodeCode = params?.parentNodeCode;
    if (!parentNodeCode) {
        throw new Error('parentNodeCode is required to fetch size card children');
    }

    const url = `/import-tool/library/wfx-library/size-cards/${encodeURIComponent(parentNodeCode)}/children?${new URLSearchParams({
        memberCompanyCode: params?.memberCompanyCode ?? ""
    }).toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch size card children');
    }

    return response.data;
};

const getListSizeGroupId = async (params: {
    sizeGroupId: null | string;
    memberCompanyCode: null | string;
    keyword: null | string;
    pageIndex: number | string;
    pageSize: number | string;
}) => {
    const sizeGroupId = params?.sizeGroupId;

    if (!sizeGroupId) {
        throw new Error('sizeGroupId is required to fetch list table size');
    }

    const queryParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (
            key !== 'sizeGroupId' &&
            value !== undefined &&
            value !== null
        ) {
            queryParams.append(key, String(value));
        }
    });
    const url = `/import-tool/library/wfx-library/size-cards/${encodeURIComponent(sizeGroupId)}/sizes?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch list size group');
    }

    return response.data;
};

const getBuyer = async (params: {
    partyMemberCompanyCode: null | string;
    productCatCode: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/buyers?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch buyer');
    }

    return response.data;
};

const getFabricContent = async (params: {
    MemberCompanyCode: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/fabric-contents?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch fabric content');
    }

    return response.data;
};

const getFabricFinishes = async (params: {
    productCatCode: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/fabric-finishes?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch fabric finishes');
    }

    return response.data;
};

const getFabricTypes = async (params: {
    productCatCode: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/fabric-types?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch fabric types');
    }

    return response.data;
};

const getGSM = async (params: {
    productCatCode: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/gsm?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch GSM');
    }

    return response.data;
};

const getTrademarks = async (params: {
    productCatCode: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/trademarks?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch trademarks');
    }

    return response.data;
};

const getCodeDefinitionKeys = async () => {
    const response = await gtasApiService.get<ApiResponse<string[]>>(
        `/import-tool/library/wfx-library/code-definitions`
    );
    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch code definition keys');
    }
    return response.data;
};

const getCodeDefinitionsBatch = async (keys: string[], productCatCode: null | string, productGroup: null | string, productSubCategory: null | string) => {
    const queryParams = new URLSearchParams({ keys: keys.join(","), productCatCode: productCatCode ?? "", productGroup: productGroup ?? "", productSubCategory: productSubCategory ?? "" });

    const response = await gtasApiService.get<ApiResponse<unknown>>(
        `/import-tool/library/wfx-library/code-definitions/batch?${queryParams.toString()}`
    );
    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch code definitions');
    }
    return response.data;
};

const getCategories = async (all?: boolean) => {
    const url = `/import-tool/library/wfx-library/categories${all ? '?all=true' : ''}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch categories');
    }

    return response.data;
};

const getCurrencies = async () => {
    const url = `/import-tool/library/wfx-library/currencies`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch currencies');
    }

    return response.data;
};

const getSupplierTypes = async () => {
    const url = `/import-tool/library/wfx-library/supplier-types`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch supplier types');
    }

    return response.data;
};

const getAccountGroups = async (params: {
    partyType: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/account-groups?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch account groups');
    }

    return response.data;
};

const getBuyerRankings = async () => {
    const url = `/import-tool/library/wfx-library/buyer-rankings`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch buyer rankings');
    }

    return response.data;
};

const getCountries = async () => {
    const url = `/import-tool/library/wfx-library/countries`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch countries');
    }

    return response.data;
};

const getShipmentTerms = async () => {
    const url = `/import-tool/library/wfx-library/shipment-terms`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch shipment terms');
    }

    return response.data;
};

const getPaymentTermsEvent = async (partyType: null | string) => {
    const queryParams = new URLSearchParams();
    if (partyType !== undefined && partyType !== null) {
        queryParams.append('partyType', String(partyType));
    }
    const url = `/import-tool/library/wfx-library/payment-term-events?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch payment term events');
    }

    return response.data;
};

const getSupplierDeliveryTerms = async (params: {
    supplierCode: string;
}) => {
    const supplierCode = String(params?.supplierCode ?? "").trim();
    if (!supplierCode) {
        throw new Error("supplierCode is required to fetch supplier delivery terms");
    }

    const queryParams = new URLSearchParams();
    queryParams.append("supplierCode", supplierCode);

    const url = `/import-tool/library/wfx-library/supplier-delivery-terms?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<WfxSupplierDeliveryTerm[]>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || "Failed to fetch supplier delivery terms");
    }

    return response.data;
};

const getCatalogPath = async (params: {
    ProductCatCode: null | string;
    MemberCompanyCode: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/library/wfx-library/catalog-path?${queryParams.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch catalog path');
    }

    return response.data;
};

const postSync = async () => {
    const url = `/import-tool/library/wfx-library/sync`;
    const response = await gtasApiService.post<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to sync');
    }

    return response.data;
};


export const wfxLibraryApi = {
    getArticlesById,
    getArticles,
    getSupplierCurrencies,
    getCompany,
    getMaterialType,
    getUOM,
    getCurrency,
    getProductGroup,
    getProductSubCategory,
    getPaymentTerm,
    getDeliveryTerm,
    getFabricConstruction,
    getFabricCount,
    getFabricSuppliers,
    getColorCardParent,
    getColorCardChildren,
    getListColorGroupId,
    getSizeCardParent,
    getSizeCardChildren,
    getListSizeGroupId,
    getBuyer,
    getFabricContent,
    getFabricFinishes,
    getFabricTypes,
    getGSM,
    getTrademarks,
    getCodeDefinitionKeys,
    getCodeDefinitionsBatch,
    getCategories,
    getAccountGroups,
    getBuyerRankings,
    getCountries,
    getShipmentTerms,
    getPaymentTermsEvent,
    getSupplierDeliveryTerms,
    getCatalogPath,
    postSync,
    getSupplierTypes,
    getCurrencies
}
