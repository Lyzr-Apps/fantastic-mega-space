'use client';

import { useState, useCallback } from 'react';
import {
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  Minus,
  Loader2,
  Download,
  Copy,
  RefreshCw,
  DollarSign,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { callAIAgent } from '@/utils/aiAgent';

// TypeScript Interfaces
interface ArchitectureData {
  components?: Array<{
    name: string;
    description?: string;
    quantity?: number;
    unitPrice?: number;
    subtotal?: number;
  }>;
  totalCost?: number;
  breakdown?: {
    [key: string]: number;
  };
  recommendations?: string[];
  tokenEstimates?: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  };
  pricing?: {
    [key: string]: number;
  };
}

interface AgentResponse {
  status?: 'success' | 'error';
  result?: {
    response?: string;
    action_taken?: string;
    data?: ArchitectureData;
    suggestions?: string[];
  };
  message?: string;
  response?: string;
  metadata?: {
    agent_name?: string;
    timestamp?: string;
  };
}

const AGENT_ID = '695e47cee02ec0b2d8e56923';

// ============================================================================
// COMPONENTS
// ============================================================================

function HeaderBar() {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
            <DollarSign className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Lyzr Credit Calculator</h1>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <HelpCircle className="w-5 h-5 text-gray-600" />
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm">Get AI-powered architecture and cost estimates</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </header>
  );
}

function ProblemStatementCard({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const charCount = value.length;
  const isValid = charCount >= 20;

  return (
    <Card className="border-gray-200">
      <CardHeader>
        <CardTitle className="text-lg">Problem Statement</CardTitle>
        <CardDescription>
          Describe your app idea or architecture challenge
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          placeholder="Describe your app idea, e.g., 'Multi-agent customer support system with FAQ knowledge base and ticket creation'"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={500}
          className="min-h-24 resize-none border-gray-300 focus:border-blue-500 focus:ring-blue-500"
        />
        <div className="flex justify-between items-center">
          <span className={`text-sm ${isValid ? 'text-gray-500' : 'text-orange-600'}`}>
            {charCount}/500 characters
            {!isValid && charCount > 0 && (
              <span className="ml-2">({20 - charCount} more needed)</span>
            )}
          </span>
          {charCount > 0 && (
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${
              isValid
                ? 'bg-green-50 text-green-700'
                : 'bg-orange-50 text-orange-700'
            }`}>
              {isValid ? '✓ Ready' : 'Minimum 20 characters'}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function UsageParametersPanel({
  monthlyQueries,
  onMonthlyQueriesChange,
  conversationTurns,
  onConversationTurnsChange,
  modelPreference,
  onModelPreferenceChange,
  isOpen,
  onOpenChange,
}: {
  monthlyQueries: number;
  onMonthlyQueriesChange: (value: number) => void;
  conversationTurns: number;
  onConversationTurnsChange: (value: number) => void;
  modelPreference: string;
  onModelPreferenceChange: (value: string) => void;
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
}) {
  const modelPricing: Record<string, { input: number; output: number }> = {
    'GPT-5': { input: 0.003, output: 0.006 },
    'GPT-5 Mini': { input: 0.00015, output: 0.0006 },
    'GPT-5 Nano': { input: 0.00003, output: 0.0001 },
  };

  return (
    <Collapsible open={isOpen} onOpenChange={onOpenChange}>
      <Card className="border-gray-200">
        <CardHeader className="pb-3">
          <CollapsibleTrigger className="flex items-center justify-between w-full cursor-pointer hover:bg-gray-50 -m-6 p-6 rounded-t-lg">
            <div>
              <CardTitle className="text-lg">Usage Parameters</CardTitle>
              <CardDescription>Configure your application requirements</CardDescription>
            </div>
            {isOpen ? (
              <ChevronUp className="w-5 h-5 text-gray-600" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-600" />
            )}
          </CollapsibleTrigger>
        </CardHeader>
        <CollapsibleContent>
          <CardContent className="space-y-6 border-t border-gray-200 pt-6">
            {/* Monthly Queries Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-gray-700">
                  Monthly Queries
                </Label>
                <span className="text-lg font-bold text-blue-600">
                  {monthlyQueries.toLocaleString()}
                </span>
              </div>
              <Slider
                value={[monthlyQueries]}
                onValueChange={(value) => onMonthlyQueriesChange(value[0])}
                min={100}
                max={100000}
                step={100}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>100</span>
                <span>100,000</span>
              </div>
            </div>

            <Separator className="bg-gray-200" />

            {/* Conversation Turns */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Average Conversation Turns
              </Label>
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onConversationTurnsChange(Math.max(1, conversationTurns - 1))
                  }
                  className="border-gray-300 hover:bg-gray-50"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="w-12 text-center font-bold text-lg">
                  {conversationTurns}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onConversationTurnsChange(Math.min(20, conversationTurns + 1))
                  }
                  className="border-gray-300 hover:bg-gray-50"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="text-xs text-gray-500">Range: 1-20 turns</div>
            </div>

            <Separator className="bg-gray-200" />

            {/* Model Preference */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Model Preference
              </Label>
              <div className="grid grid-cols-3 gap-3">
                {['GPT-5', 'GPT-5 Mini', 'GPT-5 Nano'].map((model) => (
                  <TooltipProvider key={model}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          onClick={() => onModelPreferenceChange(model)}
                          className={`p-3 rounded-lg border-2 font-medium transition-colors ${
                            modelPreference === model
                              ? 'border-blue-600 bg-blue-50 text-blue-900'
                              : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                          }`}
                        >
                          {model}
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <div className="text-xs space-y-1">
                          <p>Input: ${modelPricing[model]?.input}/1K tokens</p>
                          <p>Output: ${modelPricing[model]?.output}/1K tokens</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ))}
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

function ArchitectureCard({ data }: { data?: ArchitectureData }) {
  if (!data) return null;

  return (
    <Card className="border-gray-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          Architecture Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.recommendations && data.recommendations.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-2">Recommendations</h4>
              <ul className="space-y-1">
                {data.recommendations.map((rec, i) => (
                  <li key={i} className="text-sm text-blue-800 flex items-start gap-2">
                    <span className="text-blue-600 mt-0.5">•</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {data.components && data.components.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Key Components</h4>
              <div className="space-y-2">
                {data.components.slice(0, 5).map((comp, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{comp.name}</p>
                      {comp.description && (
                        <p className="text-sm text-gray-600">{comp.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ComponentsBreakdownTable({ data }: { data?: ArchitectureData }) {
  if (!data?.components || data.components.length === 0) return null;

  const components = data.components;
  const totalCost = components.reduce((sum, c) => sum + (c.subtotal || 0), 0);

  return (
    <Card className="border-gray-200">
      <CardHeader>
        <CardTitle>Components Breakdown</CardTitle>
        <CardDescription>Detailed cost estimate by component</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-gray-200">
                <TableHead className="text-gray-700 font-semibold">Component</TableHead>
                <TableHead className="text-right text-gray-700 font-semibold">
                  Quantity
                </TableHead>
                <TableHead className="text-right text-gray-700 font-semibold">
                  Unit Price
                </TableHead>
                <TableHead className="text-right text-gray-700 font-semibold">
                  Subtotal
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {components.map((comp, i) => {
                const isHighlighted = (comp.subtotal || 0) > totalCost * 0.2;
                return (
                  <TableRow
                    key={i}
                    className={`border-gray-200 ${
                      isHighlighted ? 'bg-yellow-50' : ''
                    }`}
                  >
                    <TableCell className="font-medium text-gray-900">
                      {comp.name}
                    </TableCell>
                    <TableCell className="text-right text-gray-700">
                      {comp.quantity || 1}
                    </TableCell>
                    <TableCell className="text-right text-gray-700">
                      ${(comp.unitPrice || 0).toFixed(4)}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={`font-semibold ${
                        isHighlighted ? 'text-orange-700' : 'text-gray-900'
                      }`}>
                        ${(comp.subtotal || 0).toFixed(2)}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
              <TableRow className="border-gray-300 bg-gray-50 font-bold">
                <TableCell colSpan={3} className="text-gray-900">
                  Total Monthly Cost
                </TableCell>
                <TableCell className="text-right text-blue-700">
                  ${totalCost.toFixed(2)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function TokenEstimationCard({ data }: { data?: ArchitectureData }) {
  if (!data?.tokenEstimates) return null;

  const { inputTokens = 0, outputTokens = 0, totalTokens = 0 } = data.tokenEstimates;

  return (
    <Card className="border-gray-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          Token Estimation
        </CardTitle>
        <CardDescription>Monthly token usage breakdown</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-xs text-blue-600 font-semibold mb-1">Input Tokens</p>
            <p className="text-2xl font-bold text-blue-900">
              {inputTokens.toLocaleString()}
            </p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-xs text-green-600 font-semibold mb-1">Output Tokens</p>
            <p className="text-2xl font-bold text-green-900">
              {outputTokens.toLocaleString()}
            </p>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <p className="text-xs text-purple-600 font-semibold mb-1">Total Tokens</p>
            <p className="text-2xl font-bold text-purple-900">
              {totalTokens.toLocaleString()}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CostSummaryCard({ data }: { data?: ArchitectureData }) {
  if (!data?.totalCost && (!data?.breakdown || Object.keys(data.breakdown).length === 0)) {
    return null;
  }

  const totalCost = data?.totalCost || 0;
  const breakdown = data?.breakdown || {};

  return (
    <Card className="border-gray-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-blue-600" />
          Cost Summary
        </CardTitle>
        <CardDescription>Monthly cost estimate</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-8 text-white">
          <p className="text-sm font-medium opacity-90">Total Monthly Cost</p>
          <p className="text-5xl font-bold mt-2">${totalCost.toFixed(2)}</p>
        </div>

        {Object.keys(breakdown).length > 0 && (
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Cost Breakdown</h4>
            <div className="space-y-2">
              {Object.entries(breakdown).map(([key, value]) => {
                const percentage = totalCost > 0 ? ((value as number) / totalCost) * 100 : 0;
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">{key}</span>
                      <span className="text-sm font-bold text-gray-900">
                        ${(value as number).toFixed(2)} ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================

export default function Home() {
  const [problemStatement, setProblemStatement] = useState(
    'Customer support chatbot with product FAQ knowledge base, handling 5000 queries/month'
  );
  const [monthlyQueries, setMonthlyQueries] = useState(5000);
  const [conversationTurns, setConversationTurns] = useState(3);
  const [modelPreference, setModelPreference] = useState('GPT-5 Mini');
  const [parametersOpen, setParametersOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agentResponse, setAgentResponse] = useState<AgentResponse | null>(null);

  const isValidInput = problemStatement.trim().length >= 20;

  const handleCalculate = useCallback(async () => {
    if (!isValidInput) return;

    setLoading(true);
    setError(null);

    try {
      const message = `Problem: ${problemStatement}
Monthly Queries: ${monthlyQueries}
Conversation Turns: ${conversationTurns}
Model: ${modelPreference}

Please analyze this architecture and provide:
1. Component breakdown with quantities and unit prices
2. Total monthly cost estimate
3. Token usage estimates (input/output)
4. Cost breakdown by category
5. Architecture recommendations`;

      const result = await callAIAgent(message, AGENT_ID);

      if (result.success && result.response) {
        setAgentResponse(result.response as AgentResponse);
      } else {
        setError(result.error || 'Failed to get response from agent');
      }
    } catch (err) {
      setError('Network error. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [problemStatement, monthlyQueries, conversationTurns, modelPreference, isValidInput]);

  const handleRecalculate = () => {
    setAgentResponse(null);
    setError(null);
  };

  const handleExportPDF = () => {
    if (!agentResponse) return;

    const content = `
LYZR CREDIT CALCULATOR REPORT
Generated: ${new Date().toLocaleString()}

PROBLEM STATEMENT
${problemStatement}

PARAMETERS
Monthly Queries: ${monthlyQueries.toLocaleString()}
Conversation Turns: ${conversationTurns}
Model: ${modelPreference}

ANALYSIS
${agentResponse.result?.response || agentResponse.message || agentResponse.response || 'Analysis completed'}

RECOMMENDATIONS
${agentResponse.result?.suggestions?.join('\n') || 'N/A'}
    `.trim();

    const element = document.createElement('a');
    element.setAttribute('href', `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`);
    element.setAttribute('download', 'credit-calculator-report.txt');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleCopySummary = () => {
    if (!agentResponse) return;

    const summary = `Problem: ${problemStatement}
Monthly Queries: ${monthlyQueries.toLocaleString()}
Conversation Turns: ${conversationTurns}
Model: ${modelPreference}

Analysis:
${agentResponse.result?.response || agentResponse.message || agentResponse.response || 'Analysis completed'}`;

    navigator.clipboard.writeText(summary).then(() => {
      alert('Summary copied to clipboard!');
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <HeaderBar />

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* Input Section */}
        <div className="space-y-4">
          <ProblemStatementCard
            value={problemStatement}
            onChange={setProblemStatement}
          />

          <UsageParametersPanel
            monthlyQueries={monthlyQueries}
            onMonthlyQueriesChange={setMonthlyQueries}
            conversationTurns={conversationTurns}
            onConversationTurnsChange={setConversationTurns}
            modelPreference={modelPreference}
            onModelPreferenceChange={setModelPreference}
            isOpen={parametersOpen}
            onOpenChange={setParametersOpen}
          />

          <Button
            onClick={handleCalculate}
            disabled={!isValidInput || loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12 font-semibold rounded-lg transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing Architecture...
              </>
            ) : (
              'Calculate Estimate'
            )}
          </Button>
        </div>

        {/* Error State */}
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-red-900">Error</p>
                  <p className="text-red-800">{error}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Section */}
        {agentResponse && (
          <div className="space-y-6 animate-in fade-in-50 duration-300">
            {/* Success Message */}
            <Card className="border-green-200 bg-green-50">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-green-900">Analysis Complete</p>
                    <p className="text-green-800 text-sm mt-1">
                      {agentResponse.result?.response || agentResponse.message || agentResponse.response || 'Analysis completed successfully'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Architecture Card */}
            <ArchitectureCard data={agentResponse.result?.data} />

            {/* Components Breakdown */}
            <ComponentsBreakdownTable data={agentResponse.result?.data} />

            {/* Token Estimation */}
            <TokenEstimationCard data={agentResponse.result?.data} />

            {/* Cost Summary */}
            <CostSummaryCard data={agentResponse.result?.data} />

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={handleRecalculate}
                variant="outline"
                className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Recalculate
              </Button>
              <Button
                onClick={handleExportPDF}
                className="flex-1 bg-gray-800 hover:bg-gray-900 text-white"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
              <Button
                onClick={handleCopySummary}
                className="flex-1 bg-gray-800 hover:bg-gray-900 text-white"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy Summary
              </Button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!agentResponse && !loading && (
          <div className="text-center py-12 text-gray-500">
            <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>Configure your parameters and click "Calculate Estimate" to see results</p>
          </div>
        )}
      </main>
    </div>
  );
}
