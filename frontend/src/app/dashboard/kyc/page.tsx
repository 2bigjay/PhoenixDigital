"use client";

import { useState } from "react";
import { useAuth, API_BASE } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Shield, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

export default function KYCPage() {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<"validate" | "status">("validate");
  const [kycType, setKycType] = useState<"bvn" | "nin">("bvn");
  const [kycId, setKycId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const endpoint = kycType === "bvn" ? `${API_BASE}/api/identity/validateBvn` : `${API_BASE}/api/identity/validateNin`;
      const body = { [kycType]: kycId };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token!}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Validation failed");

      setSuccess(`KYC validated successfully!`);
      setKycId("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Validation failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50">KYC Verification</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Validate your identity to unlock full banking features
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-sm text-green-600 dark:text-green-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {success}
        </div>
      )}

      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800">
        <button
          onClick={() => setActiveTab("validate")}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "validate"
              ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
              : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
        >
          Validate KYC
        </button>
        <button
          onClick={() => setActiveTab("status")}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "status"
              ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
              : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
        >
          Status
        </button>
      </div>

      {activeTab === "validate" && (
        <Card>
          <CardHeader>
            <CardTitle>Validate Identity</CardTitle>
            <CardDescription>
              Validate your BVN or NIN to verify your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleValidate} className="space-y-4">
              <div className="space-y-2">
                <Label>Verification Type</Label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setKycType("bvn")}
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium border transition-colors ${
                      kycType === "bvn"
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900"
                    }`}
                  >
                    BVN
                  </button>
                  <button
                    type="button"
                    onClick={() => setKycType("nin")}
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium border transition-colors ${
                      kycType === "nin"
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900"
                    }`}
                  >
                    NIN
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="kycId">
                  {kycType === "bvn" ? "Bank Verification Number" : "National Identity Number"}
                </Label>
                <Input
                  id="kycId"
                  type="text"
                  value={kycId}
                  onChange={(e) => setKycId(e.target.value)}
                  placeholder={`Enter your 11-digit ${kycType.toUpperCase()}`}
                  maxLength={11}
                  required
                />
              </div>

              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Validating...
                  </>
                ) : (
                  <>
                    <Shield className="mr-2 h-4 w-4" />
                    Validate {kycType.toUpperCase()}
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === "status" && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>BVN Verification</CardTitle>
              <CardDescription>Bank Verification Number status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-sm font-medium">Not Verified</p>
                  <p className="text-xs text-gray-500">Validate your BVN in the Validate tab</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>NIN Verification</CardTitle>
              <CardDescription>National Identity Number status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-sm font-medium">Not Verified</p>
                  <p className="text-xs text-gray-500">Validate your NIN in the Validate tab</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
