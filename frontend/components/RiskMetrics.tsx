"use client";

import { motion } from "framer-motion";
import {
  Shield,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Target,
  Zap,
  Brain,
  Cpu,
  Database,
} from "lucide-react";
import { formatCurrency, getRiskLevel } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface RiskMetricsProps {
  data: any;
}

export default function RiskMetrics({ data }: RiskMetricsProps) {
  if (!data?.data?.analysis?.riskMetrics) return null;

  const { riskMetrics } = data.data.analysis;
  const { underlying_price } = data.data.options;

  const getRiskLevel = (ratio: number) => {
    if (ratio > 1.5)
      return {
        level: "High",
        color: "text-red-600",
        bg: "bg-red-50",
        progress: 90,
      };
    if (ratio > 1.0)
      return {
        level: "Medium",
        color: "text-yellow-600",
        bg: "bg-yellow-50",
        progress: 60,
      };
    return {
      level: "Low",
      color: "text-green-600",
      bg: "bg-green-50",
      progress: 30,
    };
  };

  const putCallRisk = getRiskLevel(riskMetrics.putCallRatio);
  const maxPainRisk = getRiskLevel(
    riskMetrics.maxPainStrike / underlying_price
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Risk Metrics</h2>
            <p className="text-muted-foreground">
              Advanced risk analysis and market sentiment
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Badge variant="destructive">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Risk Analysis
          </Badge>
          <Badge variant="secondary">
            <Brain className="w-3 h-3 mr-1" />
            AI Enhanced
          </Badge>
        </div>
      </div>

      {/* Key Risk Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">
                    Put/Call Ratio
                  </p>
                  <p className="text-2xl font-bold">
                    {riskMetrics.putCallRatio.toFixed(3)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <TrendingDown className="w-6 h-6 text-red-600" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Risk Level</span>
                  <span className={putCallRisk.color}>{putCallRisk.level}</span>
                </div>
                <Progress value={putCallRisk.progress} className="h-2" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">
                    Max Pain
                  </p>
                  <p className="text-2xl font-bold">
                    ${riskMetrics.maxPainStrike}
                  </p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Distance from Current
                  </span>
                  <span>
                    {(
                      (Math.abs(underlying_price - riskMetrics.maxPainStrike) /
                        underlying_price) *
                      100
                    ).toFixed(1)}
                    %
                  </span>
                </div>
                <Progress value={maxPainRisk.progress} className="h-2" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">
                    Support Levels
                  </p>
                  <p className="text-2xl font-bold">
                    {riskMetrics.supportLevels.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="space-y-1">
                {riskMetrics.supportLevels
                  .slice(0, 3)
                  .map((level: number, index: number) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Level {index + 1}
                      </span>
                      <span>${level.toFixed(2)}</span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">
                    Resistance Levels
                  </p>
                  <p className="text-2xl font-bold">
                    {riskMetrics.resistanceLevels.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Zap className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <div className="space-y-1">
                {riskMetrics.resistanceLevels
                  .slice(0, 3)
                  .map((level: number, index: number) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Level {index + 1}
                      </span>
                      <span>${level.toFixed(2)}</span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Risk Analysis Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <Brain className="w-4 h-4 text-primary" />
              </div>
              <span>AI Risk Assessment</span>
            </CardTitle>
            <CardDescription>
              Advanced risk analysis powered by machine learning
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Market Sentiment */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center space-x-2">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-3 h-3 text-green-600" />
                  </div>
                  <span>Market Sentiment</span>
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      Bullish Indicators
                    </span>
                    <Badge
                      variant={
                        riskMetrics.putCallRatio < 1 ? "default" : "secondary"
                      }
                    >
                      {riskMetrics.putCallRatio < 1 ? "Strong" : "Weak"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      Bearish Indicators
                    </span>
                    <Badge
                      variant={
                        riskMetrics.putCallRatio > 1
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {riskMetrics.putCallRatio > 1 ? "Strong" : "Weak"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      Overall Sentiment
                    </span>
                    <Badge
                      variant={
                        riskMetrics.putCallRatio < 1 ? "default" : "destructive"
                      }
                    >
                      {riskMetrics.putCallRatio < 1 ? "Bullish" : "Bearish"}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Risk Factors */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center space-x-2">
                  <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-3 h-3 text-red-600" />
                  </div>
                  <span>Risk Factors</span>
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      Volatility Risk
                    </span>
                    <Badge variant="secondary">Medium</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      Liquidity Risk
                    </span>
                    <Badge variant="default">Low</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      Directional Risk
                    </span>
                    <Badge
                      variant={
                        putCallRisk.level === "High" ? "destructive" : "default"
                      }
                    >
                      {putCallRisk.level}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Recommendations */}
            <div className="mt-8 p-6 bg-muted/50 rounded-lg">
              <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
                  <Cpu className="w-3 h-3 text-primary" />
                </div>
                <span>AI Recommendations</span>
              </h3>
              <div className="space-y-2 text-muted-foreground">
                <p>• Monitor put/call ratio for sentiment shifts</p>
                <p>
                  • Watch support and resistance levels for breakout signals
                </p>
                <p>• Consider max pain level as a potential price target</p>
                <p>• Assess volume patterns for institutional activity</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
