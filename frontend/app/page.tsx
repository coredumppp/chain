"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Search,
  TrendingUp,
  Activity,
  Shield,
  BarChart3,
  Zap,
  Brain,
  Cpu,
  Database,
  Target,
  Sparkles,
  Orbit,
} from "lucide-react";
import { fetchOptionsData } from "@/lib/api";
import AnalysisDashboard from "@/components/AnalysisDashboard";
import OptionsChainView from "@/components/OptionsChainView";
import RiskMetrics from "@/components/RiskMetrics";
import GreeksAnalysis from "@/components/GreeksAnalysis";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const [symbol, setSymbol] = useState("AAPL");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasLoaded = useRef(false);

  const handleSearch = async (searchSymbol: string) => {
    if (loading) return; // Prevent duplicate calls

    try {
      setLoading(true);
      setError(null);
      console.log(`Searching for symbol: ${searchSymbol}`);
      const result = await fetchOptionsData(searchSymbol.toUpperCase());
      console.log("Search result:", result);
      setData(result);
      setSymbol(searchSymbol.toUpperCase());
    } catch (err) {
      console.error("Search error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load initial data
  useEffect(() => {
    if (!hasLoaded.current) {
      console.log("Component mounted, loading initial data for:", symbol);
      hasLoaded.current = true;
      handleSearch(symbol);
    }
  }, []); // Empty dependency array to run only once

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Options Chain AI</h1>
                <p className="text-gray-500 text-sm">
                  Advanced Options Analysis & Risk Intelligence
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Badge variant="secondary">
                <Cpu className="w-3 h-3 mr-1" />
                AI Powered
              </Badge>
              <Badge variant="default">
                <Database className="w-3 h-3 mr-1" />
                Live Data
              </Badge>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Search Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="container mx-auto px-4 sm:px-6 lg:px-8 py-8"
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5" />
              <span>Symbol Analysis</span>
            </CardTitle>
            <CardDescription>
              Enter a stock symbol to analyze options chain data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Enter symbol (e.g., AAPL, TSLA, SPY)"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch(symbol)}
                  className="text-lg"
                />
              </div>
              <Button
                onClick={() => handleSearch(symbol)}
                disabled={loading}
                size="lg"
                className="px-8"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Analyze
                  </>
                )}
              </Button>
              <Button
                onClick={() => {
                  console.log("Manual test button clicked");
                  handleSearch("AAPL");
                }}
                variant="outline"
                size="lg"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Test
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.section>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-destructive/10 border border-destructive/20 text-destructive px-6 py-4 rounded-lg mb-6"
          >
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5" />
              <span>Error: {error}</span>
            </div>
          </motion.div>
        )}

        {data ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            {/* Debug info */}
            <Card className="border-blue-200 bg-blue-50/50">
              <CardContent className="pt-6">
                <div className="text-sm text-blue-700">
                  <p>
                    <strong>Debug:</strong> Data loaded successfully
                  </p>
                  <p>
                    Underlying Price: ${data.data?.options?.underlying_price}
                  </p>
                  <p>Calls: {data.data?.analysis?.summary?.totalCalls}</p>
                  <p>Puts: {data.data?.analysis?.summary?.totalPuts}</p>
                </div>
              </CardContent>
            </Card>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">
                          Underlying Price
                        </p>
                        <p className="text-2xl font-bold">
                          $
                          {data.data?.options?.underlying_price?.toFixed(2) ||
                            "N/A"}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 text-primary" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">
                          Total Calls
                        </p>
                        <p className="text-2xl font-bold">
                          {data.data?.analysis?.summary?.totalCalls || 0}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <Activity className="w-6 h-6 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">
                          Total Puts
                        </p>
                        <p className="text-2xl font-bold">
                          {data.data?.analysis?.summary?.totalPuts || 0}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                        <Shield className="w-6 h-6 text-red-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">
                          Put/Call Ratio
                        </p>
                        <p className="text-2xl font-bold">
                          {(
                            data.data?.analysis?.summary?.putCallRatio || 0
                          ).toFixed(3)}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <BarChart3 className="w-6 h-6 text-purple-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Analysis Components */}
            <AnalysisDashboard data={data} />
            <OptionsChainView data={data} />
            <RiskMetrics data={data} />
            <GreeksAnalysis data={data} />
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Zap className="w-12 h-12 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">
              Ready to Analyze Options
            </h3>
            <p className="text-muted-foreground">
              Enter a symbol above to begin your options analysis
            </p>
          </motion.div>
        )}
      </main>
    </div>
  );
}
