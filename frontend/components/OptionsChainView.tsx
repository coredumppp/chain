"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Filter,
  SortAsc,
  SortDesc,
  Eye,
  EyeOff,
  Database,
  Cpu,
  Target,
} from "lucide-react";
import {
  formatCurrency,
  formatNumber,
  getMoneynessClass,
  getChangeClass,
} from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface OptionsChainViewProps {
  data: any;
}

export default function OptionsChainView({ data }: OptionsChainViewProps) {
  const [showCalls, setShowCalls] = useState(true);
  const [showPuts, setShowPuts] = useState(true);
  const [sortBy, setSortBy] = useState("strike");
  const [searchStrike, setSearchStrike] = useState("");

  if (!data?.data?.options) return null;

  const { calls, puts, underlying_price } = data.data.options;
  const combinedOptions = [
    ...calls.map((call: any) => ({ ...call, type: "Call" })),
    ...puts.map((put: any) => ({ ...put, type: "Put" })),
  ];

  const sortedOptions = [...combinedOptions].sort((a, b) => {
    switch (sortBy) {
      case "strike":
        return a.Strike - b.Strike;
      case "volume":
        return (b.Volume || 0) - (a.Volume || 0);
      case "price":
        return (b["Last Price"] || 0) - (a["Last Price"] || 0);
      default:
        return 0;
    }
  });

  const filteredOptions = sortedOptions.filter((option) => {
    if (!showCalls && option.type === "Call") return false;
    if (!showPuts && option.type === "Put") return false;
    if (searchStrike && !option.Strike.toString().includes(searchStrike))
      return false;
    return true;
  });

  const getMoneyness = (strike: number, type: string) => {
    if (type === "Call") {
      return underlying_price / strike;
    } else {
      return strike / underlying_price;
    }
  };

  const getIntrinsicValue = (strike: number, type: string) => {
    if (type === "Call") {
      return Math.max(0, underlying_price - strike);
    } else {
      return Math.max(0, strike - underlying_price);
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
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <Database className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Options Chain</h2>
            <p className="text-muted-foreground">
              Real-time options data and analytics
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Badge variant="default">
            <Cpu className="w-3 h-3 mr-1" />
            Live Data
          </Badge>
          <Badge variant="secondary">
            <Target className="w-3 h-3 mr-1" />
            AI Enhanced
          </Badge>
        </div>
      </div>

      {/* Controls */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center gap-4">
            {/* Toggle Buttons */}
            <div className="flex space-x-2">
              <Button
                variant={showCalls ? "default" : "outline"}
                size="sm"
                onClick={() => setShowCalls(!showCalls)}
                className="flex items-center space-x-2"
              >
                {showCalls ? (
                  <Eye className="w-4 h-4" />
                ) : (
                  <EyeOff className="w-4 h-4" />
                )}
                <span>Calls</span>
              </Button>
              <Button
                variant={showPuts ? "default" : "outline"}
                size="sm"
                onClick={() => setShowPuts(!showPuts)}
                className="flex items-center space-x-2"
              >
                {showPuts ? (
                  <Eye className="w-4 h-4" />
                ) : (
                  <EyeOff className="w-4 h-4" />
                )}
                <span>Puts</span>
              </Button>
            </div>

            {/* Sort Options */}
            <div className="flex items-center space-x-2">
              <span className="text-muted-foreground text-sm">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-background border border-input rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="strike">Strike Price</option>
                <option value="volume">Volume</option>
                <option value="price">Last Price</option>
              </select>
            </div>

            {/* Search */}
            <div className="flex items-center space-x-2">
              <Input
                placeholder="Search strike..."
                value={searchStrike}
                onChange={(e) => setSearchStrike(e.target.value)}
                className="w-32"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Options Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <span>Options Chain Data</span>
          </CardTitle>
          <CardDescription>
            {filteredOptions.length} options found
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
                    Last Price
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                    Bid
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                    Ask
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                    Volume
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                    Open Interest
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                    Moneyness
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                    Intrinsic
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredOptions.map((option: any, index: number) => {
                  const moneyness = getMoneyness(option.Strike, option.type);
                  const intrinsic = getIntrinsicValue(
                    option.Strike,
                    option.type
                  );

                  return (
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
                      <td className="py-3 px-4">
                        <span className="font-medium">
                          {formatCurrency(option["Last Price"] || 0)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {formatCurrency(option.Bid || 0)}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {formatCurrency(option.Ask || 0)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-primary font-medium">
                          {formatNumber(option.Volume || 0)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {formatNumber(option["Open Interest"] || 0)}
                      </td>
                      <td className="py-3 px-4">
                        <span className={getMoneynessClass(moneyness)}>
                          {moneyness.toFixed(3)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-yellow-600 font-medium">
                          {formatCurrency(intrinsic)}
                        </span>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Total Calls</h3>
              <p className="text-2xl font-bold">{calls.length}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingDown className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Total Puts</h3>
              <p className="text-2xl font-bold">{puts.length}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Underlying Price</h3>
              <p className="text-2xl font-bold">
                {formatCurrency(underlying_price)}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
