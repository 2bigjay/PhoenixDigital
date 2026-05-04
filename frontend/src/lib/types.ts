export interface User {
  _id: string;
  apiKey: string;
  apiSecret: string;
  name: string;
  email: string;
  bankCode?: string;
  bankName?: string;
  token?: string;
  tokenExpiry?: string;
  createdAt: string;
}

export interface Customer {
  _id: string;
  customerId: string;
  accountNumber: string;
  accountName: string;
  bvn?: string;
  nin?: string;
  kycType: "bvn" | "nin";
  kycID: string;
  dob: string;
  user: string;
  isVerified: boolean;
  createdAt: string;
}

export interface Transaction {
  _id: string;
  transactionId: string;
  fromAccount: string;
  toAccount: string;
  amount: number;
  narration?: string;
  status: "success" | "pending" | "failed";
  user: string;
  createdAt: string;
}

export interface AccountBalance {
  accountNumber: string;
  balance: number;
  accountName: string;
}

export interface NameEnquiryResult {
  accountNumber: string;
  accountName: string;
  bankCode: string;
}
