import { apiService } from "../api-service";

export interface CompanyDivision {
  DivisionName: string;
  DivisionCode: string;
  CompanyDivisionCode: number;
}

export interface Company {
  CompanyShortName: string;
  CompanyName: string;
  MemberCompanyCode: string;
  divisions?: CompanyDivision[];
}

export interface PaymentData {
  paymentTerms: string[];
  companies: Company[];
}

const getCompany = async (): Promise<PaymentData> => {
  try {
    const response = await apiService.get<{
      data: PaymentData;
    }>("/Get_PaymentTerm_And_xtCompany");

    if (response.error) {
      throw new Error(response.error);
    }

    return response.data.data;
  } catch (error) {
    console.error("Error fetching companies:", error);
    throw error;
  }
};

export { getCompany };
