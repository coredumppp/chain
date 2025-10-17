"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Zap,
  TrendingUp,
  TrendingDown,
  Activity,
  Shield,
  Brain,
  Cpu,
  Target,
  Database,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface GreeksAnalysisProps {
  data: any;
}

export default function GreeksAnalysis({ data }: GreeksAnalysisProps) {
  const [selectedGreek, setSelectedGreek] = useState("delta");

  if (!data?.data?.analysis) return null;

  const { calls, puts } = data.data.analysis;
  const { underlying_price } = data.data.options;

  // Combine calls and puts for analysis
  const allOptions = [
    ...calls.map((call: any) => ({ ...call, type: "Call" })),
    ...puts.map((put: any) => ({ ...put, type: "Put" })),
  ];

  // Calculate Greeks for each option
  const optionsWithGreeks = allOptions.map((option: any) => {
    const S = underlying_price;
    const K = option.Strike;
    const T = 0.25; // Assume 3 months to expiration
    const r = 0.05; // Risk-free rate
    const sigma = 0.3; // Volatility

    // Black-Scholes Greeks calculation
    const d1 =
      (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) /
      (sigma * Math.sqrt(T));
    const d2 = d1 - sigma * Math.sqrt(T);

    // Normal CDF approximation
    const N = (x: number) =>
      0.5 *
      (1 + Math.sign(x) * Math.sqrt(1 - Math.exp((-2 * x * x) / Math.PI)));
    const n = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);

    const delta = option.type === "Call" ? N(d1) : N(d1) - 1;
    const gamma = n(d1) / (S * sigma * Math.sqrt(T));
    const theta =
      -(S * n(d1) * sigma) / (2 * Math.sqrt(T)) -
      r * K * Math.exp(-r * T) * (option.type === "Call" ? N(d2) : N(-d2));
    const vega = S * n(d1) * Math.sqrt(T);
    const rho =
      K * T * Math.exp(-r * T) * (option.type === "Call" ? N(d2) : -N(-d2));

    return {
      ...option,
      delta: delta.toFixed(4),
      gamma: gamma.toFixed(4),
      theta: theta.toFixed(4),
      vega: vega.toFixed(4),
      rho: rho.toFixed(4),
    };
  });

  // Prepare chart data
  const chartData = optionsWithGreeks
    .sort((a, b) => a.Strike - b.Strike)
    .map((option: any) => ({
      strike: option.Strike,
      delta: parseFloat(option.delta),
      gamma: parseFloat(option.gamma),
      theta: parseFloat(option.theta),
      vega: parseFloat(option.vega),
      rho: parseFloat(option.rho),
      type: option.type,
    }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{`Strike: $${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {`${entry.dataKey}: ${entry.value.toFixed(4)}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const getGreekColor = (greek: string) => {
    switch (greek) {
      case "delta":
        return "#3b82f6";
      case "gamma":
        return "#10b981";
      case "theta":
        return "#f59e0b";
      case "vega":
        return "#ef4444";
      case "rho":
        return "#8b5cf6";
      default:
        return "#6b7280";
    }
  };

  const getGreekDescription = (greek: string) => {
    switch (greek) {
      case "delta":
        return "Price sensitivity to underlying asset movement";
      case "gamma":
        return "Rate of change of delta";
      case "theta":
        return "Time decay of option value";
      case "vega":
        return "Sensitivity to volatility changes";
      case "rho":
        return "Sensitivity to interest rate changes";
      default:
        return "";
    }
  };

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
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Greeks Analysis</h2>
            <p className="text-muted-foreground">
              Advanced options sensitivity analysis
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Badge variant="secondary">
            <Brain className="w-3 h-3 mr-1" />
            AI Enhanced
          </Badge>
          <Badge variant="default">
            <Database className="w-3 h-3 mr-1" />
            Real-time
          </Badge>
        </div>
      </div>

      {/* Greeks Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {["delta", "gamma", "theta", "vega", "rho"].map((greek, index) => (
          <motion.div
            key={greek}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                selectedGreek === greek ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => setSelectedGreek(greek)}
            >
              <CardContent className="p-4 text-center">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3"
                  style={{ backgroundColor: getGreekColor(greek) + "20" }}
                >
                  <div
                    className="w-6 h-6 rounded-full"
                    style={{ backgroundColor: getGreekColor(greek) }}
                  />
                </div>
                <h3 className="text-lg font-semibold capitalize mb-1">
                  {greek}
                </h3>
                <p className="text-muted-foreground text-xs">
                  {getGreekDescription(greek)}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Greeks Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <span>
              {selectedGreek.charAt(0).toUpperCase() + selectedGreek.slice(1)}{" "}
              Analysis
            </span>
          </CardTitle>
          <CardDescription>
            {selectedGreek.charAt(0).toUpperCase() + selectedGreek.slice(1)}{" "}
            values across different strike prices
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="strike" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey={selectedGreek}
                stroke={getGreekColor(selectedGreek)}
                strokeWidth={3}
                dot={{
                  fill: getGreekColor(selectedGreek),
                  strokeWidth: 2,
                  r: 4,
                }}
                activeDot={{
                  r: 6,
                  stroke: getGreekColor(selectedGreek),
                  strokeWidth: 2,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Greeks Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Activity className="w-4 h-4 text-purple-600" />
            </div>
            <span>Greeks Values</span>
          </CardTitle>
          <CardDescription>
            Detailed Greeks calculations for all options
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                    Type
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                    Strike
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                    Delta
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                    Gamma
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                    Theta
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                    Vega
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                    Rho
                  </th>
                </tr>
              </thead>
              <tbody>
                {optionsWithGreeks
                  .slice(0, 10)
                  .map((option: any, index: number) => (
                    <motion.tr
                      key={`${option.type}-${option.Strike}-${index}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b hover:bg-muted/50 transition-colors duration-200"
                    >
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            option.type === "Call" ? "default" : "destructive"
                          }
                          className="font-medium"
                        >
                          {option.type}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 font-medium">
                        ${option.Strike}
                      </td>
                      <td className="py-3 px-4 text-blue-600 font-mono">
                        {option.delta}
                      </td>
                      <td className="py-3 px-4 text-green-600 font-mono">
                        {option.gamma}
                      </td>
                      <td className="py-3 px-4 text-yellow-600 font-mono">
                        {option.theta}
                      </td>
                      <td className="py-3 px-4 text-red-600 font-mono">
                        {option.vega}
                      </td>
                      <td className="py-3 px-4 text-purple-600 font-mono">
                        {option.rho}
                      </td>
                    </motion.tr>
                  ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Greeks Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                </div>
                <span>Call Options Greeks</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {["delta", "gamma", "theta", "vega", "rho"].map((greek) => {
                  const callOptions = optionsWithGreeks.filter(
                    (opt: any) => opt.type === "Call"
                  );
                  const avgValue =
                    callOptions.reduce(
                      (sum: number, opt: any) => sum + parseFloat(opt[greek]),
                      0
                    ) / callOptions.length;

                  return (
                    <div
                      key={greek}
                      className="flex justify-between items-center"
                    >
                      <span className="text-muted-foreground capitalize">
                        {greek}
                      </span>
                      <span
                        className="font-mono"
                        style={{ color: getGreekColor(greek) }}
                      >
                        {avgValue.toFixed(4)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                  <TrendingDown className="w-4 h-4 text-red-600" />
                </div>
                <span>Put Options Greeks</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {["delta", "gamma", "theta", "vega", "rho"].map((greek) => {
                  const putOptions = optionsWithGreeks.filter(
                    (opt: any) => opt.type === "Put"
                  );
                  const avgValue =
                    putOptions.reduce(
                      (sum: number, opt: any) => sum + parseFloat(opt[greek]),
                      0
                    ) / putOptions.length;

                  return (
                    <div
                      key={greek}
                      className="flex justify-between items-center"
                    >
                      <span className="text-muted-foreground capitalize">
                        {greek}
                      </span>
                      <span
                        className="font-mono"
                        style={{ color: getGreekColor(greek) }}
                      >
                        {avgValue.toFixed(4)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
