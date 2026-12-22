export type ClientRecord = {
  id: string;
  name: string;
  email: string;
  companyName: string;
  phone: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
};

export type ExhibitionEventRecord = {
  id: string;
  name: string;
  location: string;
  fromDate: string;
  toDate: string;
  description: string;
  image1Path: string | null;
  image2Path: string | null;
  image1Url: string | null;
  image2Url: string | null;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
};
