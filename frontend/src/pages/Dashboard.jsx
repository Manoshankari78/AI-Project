import React, { useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";
import { BarChart2, Download, LogOut, TrendingUp, Target, AlertCircle, Plus, X, Sparkles } from "lucide-react";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#14b8a6"];

const API_BASE = 'http://localhost:4000/api';

async function post(path, body, token) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  return res.json();
}

function GoalForm({ goals, setGoals, addEmpty }) {
  function update(idx, key, value) {
    const g = [...goals];
    g[idx] = { ...g[idx], [key]: value };
    setGoals(g);
  }

  function remove(idx) {
    setGoals(goals.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-3">
      {goals.map((g, idx) => (
        <div key={idx} className="bg-gray-50 p-4 rounded-xl border-2 border-gray-200">
          <div className="grid md:grid-cols-5 gap-3">
            <input
              placeholder="Goal name *"
              value={g.name}
              onChange={(e) => update(idx, "name", e.target.value)}
              className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Priority (1-10) *"
              value={g.priority}
              onChange={(e) => update(idx, "priority", e.target.value)}
              className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Target ₹ *"
              value={g.targetAmount}
              onChange={(e) => update(idx, "targetAmount", e.target.value)}
              className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Months *"
              value={g.monthsUntilTarget}
              onChange={(e) => update(idx, "monthsUntilTarget", e.target.value)}
              className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Saved ₹"
              value={g.currentSaved}
              onChange={(e) => update(idx, "currentSaved", e.target.value)}
              className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
          </div>
          <button 
            onClick={() => remove(idx)} 
            className="mt-2 text-red-500 hover:text-red-700 flex items-center gap-1 text-sm font-medium"
          >
            <X size={16} /> Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={addEmpty}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold py-2 px-4 hover:bg-blue-50 rounded-lg transition"
      >
        <Plus size={18} /> Add Goal
      </button>
    </div>
  );
}

export default function Dashboard({ token, onLogout }) {
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [emergencyBufferMonths, setEmergencyBufferMonths] = useState(3);
  const [goals, setGoals] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function addEmpty() {
    setGoals([
      ...goals,
      { name: "", priority: "", targetAmount: "", monthsUntilTarget: "", currentSaved: "" },
    ]);
  }

  async function getAdvice() {
    setError("");
    setLoading(true);

    if (!monthlyIncome || goals.length === 0) {
      setError("Please enter your monthly income and at least one goal.");
      setLoading(false);
      return;
    }

    for (const g of goals) {
      if (!g.name || !g.targetAmount || !g.monthsUntilTarget || !g.priority) {
        setError("Please fill all required goal fields (name, priority, target, timeline).");
        setLoading(false);
        return;
      }
      if (Number(g.priority) < 1 || Number(g.priority) > 10) {
        setError("Priority must be between 1 and 10.");
        setLoading(false);
        return;
      }
      if (Number(g.targetAmount) <= 0 || Number(g.monthsUntilTarget) <= 0) {
        setError("Target amount and timeline must be positive numbers.");
        setLoading(false);
        return;
      }
    }

    const body = {
      goals: goals.map(g => ({
        name: g.name,
        priority: Number(g.priority),
        targetAmount: Number(g.targetAmount),
        monthsUntilTarget: Number(g.monthsUntilTarget),
        currentSaved: Number(g.currentSaved) || 0
      })),
      monthlyIncome: Number(monthlyIncome),
      emergencyBufferMonths: Number(emergencyBufferMonths),
    };

    try {
      const r = await post("/advice/allocate", body, token);
      if (r.error) {
        setError(r.error);
      } else {
        setResult(r);
      }
    } catch (err) {
      setError("Failed to generate advice. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function downloadSummary() {
    if (!result) {
      alert('No results to download. Please generate AI advice first.');
      return;
    }
    
    try {
      let content = "============================================================\n";
      content += "           AI FINANCIAL GOAL SUMMARY REPORT\n";
      content += "============================================================\n\n";
      content += `Generated: ${new Date().toLocaleString('en-IN')}\n\n`;
      
      content += "------------------------------------------------------------\n";
      content += "FINANCIAL OVERVIEW\n";
      content += "------------------------------------------------------------\n";
      content += `Monthly Income:           Rs.${Number(result.monthlyIncome).toLocaleString('en-IN')}\n`;
      content += `Available for Goals (20%): Rs.${Number(result.availableToAllocate).toLocaleString('en-IN')}\n`;
      content += `Total Goals:              ${result.allocations.length}\n`;
      content += `AI Model Used:            ${result.insights?.modelUsed || 'Heuristic'}\n`;
      content += `Budget Utilization:       ${result.insights?.budgetUtilization || '100%'}\n\n`;
      
      content += "------------------------------------------------------------\n";
      content += "GOAL ALLOCATIONS\n";
      content += "------------------------------------------------------------\n\n";
      
      result.allocations.forEach((a, i) => {
        content += `${i + 1}. ${a.name}\n`;
        content += `   Target Amount:        Rs.${Number(a.targetAmount).toLocaleString('en-IN')}\n`;
        content += `   Timeline:             ${a.monthsUntilTarget} months\n`;
        content += `   Current Saved:        Rs.${Number(a.currentSaved || 0).toLocaleString('en-IN')}\n`;
        content += `   Monthly Allocation:   Rs.${Number(a.monthlyAllocation).toLocaleString('en-IN')}\n`;
        content += `   Allocation Method:    ${a.allocationMethod || 'Heuristic'}\n`;
        
        const remaining = a.targetAmount - (a.currentSaved || 0);
        const monthsNeeded = Math.ceil(remaining / Math.max(1, a.monthlyAllocation));
        content += `   Months to Complete:   ${monthsNeeded} months\n`;
        
        if (monthsNeeded <= a.monthsUntilTarget) {
          content += `   Status:               ✓ On Track\n`;
        } else {
          content += `   Status:               ⚠ Needs Higher Allocation\n`;
        }
        content += "\n";
      });
      
      content += "------------------------------------------------------------\n";
      content += "AI-POWERED RECOMMENDATIONS\n";
      content += "------------------------------------------------------------\n\n";
      
      result.explanations.forEach((ex, i) => {
        content += `${i + 1}. ${ex.goalName}\n`;
        content += `${'-'.repeat(ex.goalName.length + 3)}\n`;
        content += `${ex.explanation}\n\n`;
      });
      
      if (result.insights?.savingsPattern) {
        content += "------------------------------------------------------------\n";
        content += "SAVINGS PATTERN ANALYSIS\n";
        content += "------------------------------------------------------------\n";
        content += `Average Monthly Savings:  Rs.${result.insights.savingsPattern.avgMonthlySavings}\n`;
        content += `Consistency Score:        ${result.insights.savingsPattern.consistency}\n`;
        content += `Total Goals Tracked:      ${result.insights.savingsPattern.totalGoals}\n\n`;
      }
      
      content += "============================================================\n";
      content += "DISCLAIMER\n";
      content += "============================================================\n";
      content += "This report is generated by an AI-powered financial advisor\n";
      content += "prototype for educational purposes. Please consult with a\n";
      content += "certified financial advisor for professional advice.\n\n";
      content += "© 2025 AI Finance Advisor - All Rights Reserved\n";
      content += "============================================================\n";
      
      // Create and download the file
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `AI_Financial_Plan_${new Date().toISOString().split('T')[0]}.txt`;
      
      // Append to body, click, and remove
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the URL
      setTimeout(() => window.URL.revokeObjectURL(url), 100);
      
      // Show success message
      alert('✅ Report downloaded successfully!');
      
    } catch (error) {
      console.error('Download error:', error);
      alert('❌ Failed to download report. Please try again.');
    }
  }

  const chartData = result?.allocations.map(a => ({
    name: a.name.length > 20 ? a.name.substring(0, 20) + '...' : a.name,
    value: a.monthlyAllocation,
    fullName: a.name
  })) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <BarChart2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                AI Finance Advisor
              </h1>
              <p className="text-xs text-gray-500">Smart Goal Planning</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition font-medium"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Target className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Financial Profile</h2>
              <p className="text-sm text-gray-500">Enter your income and financial goals</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Monthly Income (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                placeholder="e.g., 50000"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Emergency Buffer (Months)
              </label>
              <input
                type="number"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                value={emergencyBufferMonths}
                onChange={(e) => setEmergencyBufferMonths(e.target.value)}
              />
              <p className="text-xs text-gray-500 mt-1">Recommended: 3-6 months</p>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Your Financial Goals</h3>
                <p className="text-sm text-gray-500">Add all goals you want to achieve</p>
              </div>
            </div>
            
            {goals.length === 0 && (
              <div className="bg-blue-50 border-2 border-dashed border-blue-200 rounded-xl p-8 text-center mb-4">
                <Sparkles className="w-12 h-12 text-blue-500 mx-auto mb-3" />
                <p className="text-gray-600 font-medium">No goals added yet</p>
                <p className="text-sm text-gray-500 mb-4">Click below to add your first financial goal</p>
              </div>
            )}

            <GoalForm goals={goals} setGoals={setGoals} addEmpty={addEmpty} />

            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-red-800">Validation Error</p>
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              </div>
            )}

            <div className="mt-6">
              <button
                onClick={getAdvice}
                disabled={loading}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-8 rounded-xl transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-5 h-5" />
                    Generate AI Advice
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {result && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex justify-between items-start mb-3">
                  <p className="text-blue-100 text-sm font-medium">Monthly Savings Budget</p>
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-3xl font-bold">₹{Number(result.availableToAllocate).toLocaleString()}</p>
                <p className="text-blue-100 text-sm mt-2">20% of monthly income</p>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex justify-between items-start mb-3">
                  <p className="text-green-100 text-sm font-medium">Total Goals</p>
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Target className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-3xl font-bold">{result.allocations.length}</p>
                <p className="text-green-100 text-sm mt-2">Including emergency fund</p>
              </div>

              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex justify-between items-start mb-3">
                  <p className="text-purple-100 text-sm font-medium">AI Model</p>
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-xl font-bold">{result.insights?.modelUsed || 'Heuristic'}</p>
                <p className="text-purple-100 text-sm mt-2">Prediction method</p>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">Allocation Distribution</h3>
                <div className="h-80">
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label={(entry) => `₹${entry.value.toLocaleString()}`}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">Monthly Breakdown</h3>
                <div className="h-80">
                  <ResponsiveContainer>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                      <YAxis />
                      <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                      <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">AI-Powered Recommendations</h3>
                  <p className="text-sm text-gray-500">Personalized insights for each goal</p>
                </div>
                <button
                  onClick={downloadSummary}
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium px-4 py-2 hover:bg-blue-50 rounded-lg transition"
                >
                  <Download size={18} /> Download Summary
                </button>
              </div>

              <div className="space-y-4">
                {result.explanations.map((ex, i) => (
                  <div
                    key={i}
                    className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 rounded-lg p-5 hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-800 text-lg">{ex.goalName}</h4>
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                        Goal {i + 1}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                      {ex.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}