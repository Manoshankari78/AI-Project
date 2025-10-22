/**
 * aiEngine.js - Enhanced with ML Model Integration
 * Core AI module for ML-based financial goal allocation with XAI
 */

const axios = require('axios');

function clamp(x, lo, hi) {
  return Math.max(lo, Math.min(hi, x));
}

/**
 * Call ML model API for predictions
 * @param {Object} features - Feature vector for prediction
 * @returns {Promise<number>} - Predicted allocation amount
 */
async function getMLPrediction(features) {
  try {
    // Call your Flask ML API (we'll create this)
    const response = await axios.post('http://localhost:5000/predict', {
      features: features
    }, {
      timeout: 5000
    });
    return response.data.prediction;
  } catch (error) {
    console.error('ML prediction failed, using fallback:', error.message);
    return null;
  }
}

/**
 * Extract features for ML model
 */
function extractFeatures(goal, userProfile) {
  const {
    priority = 5,
    targetAmount = 0,
    monthsUntilTarget = 12,
    currentSaved = 0,
    monthlyIncome = 50000
  } = { ...goal, ...userProfile };

  const remainingAmount = Math.max(0, targetAmount - currentSaved);
  const progressRatio = targetAmount > 0 ? currentSaved / targetAmount : 0;
  const urgencyScore = monthsUntilTarget <= 6 ? 3 : monthsUntilTarget <= 12 ? 2 : 1;
  const incomeRatio = targetAmount / Math.max(1, monthlyIncome);
  const monthlyNeeded = remainingAmount / Math.max(1, monthsUntilTarget);

  return [
    priority,
    targetAmount,
    monthsUntilTarget,
    currentSaved,
    remainingAmount,
    progressRatio,
    urgencyScore,
    monthlyIncome,
    incomeRatio,
    monthlyNeeded
  ];
}

/**
 * Analyze user's historical savings pattern
 */
function analyzeSavingsPattern(goals) {
  const patterns = goals.map(g => {
    const savedRatio = g.currentSaved / Math.max(1, g.targetAmount);
    const monthlyRate = g.currentSaved / Math.max(1, g.monthsUntilTarget);
    return { savedRatio, monthlyRate };
  });

  const avgSavingsRate = patterns.reduce((sum, p) => sum + p.monthlyRate, 0) / Math.max(1, patterns.length);
  const consistency = patterns.length > 0 ? 
    1 - (Math.max(...patterns.map(p => p.savedRatio)) - Math.min(...patterns.map(p => p.savedRatio))) : 0.5;

  return {
    averageMonthlySavings: avgSavingsRate,
    consistencyScore: consistency,
    totalGoals: goals.length
  };
}

/**
 * Main AI Engine with ML Integration
 */
async function runAIEngine(userInput) {
  const {
    goals = [],
    monthlyIncome = 0,
    emergencyBufferMonths = 3,
    useMLModel = true
  } = userInput;

  // Validation
  if (!Array.isArray(goals) || goals.length === 0) {
    return { error: 'Please add at least one financial goal' };
  }

  if (!monthlyIncome || monthlyIncome <= 0) {
    return { error: 'Please enter a valid monthly income' };
  }

  // Validate goals
  for (const g of goals) {
    if (!g.name || !g.targetAmount || !g.monthsUntilTarget || !g.priority) {
      return { error: 'All goal fields are required (name, target, timeline, priority)' };
    }
    if (g.targetAmount <= 0 || g.monthsUntilTarget <= 0) {
      return { error: 'Target amount and timeline must be positive numbers' };
    }
    if (g.priority < 1 || g.priority > 10) {
      return { error: 'Priority must be between 1 and 10' };
    }
  }

  // Step 1: Calculate available budget (30% of income for goals)
  const availableToAllocate = clamp(monthlyIncome * 0.2, 0, monthlyIncome);

  // Step 2: Ensure emergency fund exists
  let updatedGoals = [...goals];
  const hasEmergency = updatedGoals.some(g => 
    g.name.toLowerCase().includes('emergency') || g.type === 'emergency'
  );

  if (!hasEmergency) {
    const suggestedTarget = monthlyIncome * emergencyBufferMonths;
    updatedGoals.unshift({
      id: 'auto_emergency',
      name: 'Emergency Fund (Auto-Added)',
      type: 'emergency',
      priority: 10,
      targetAmount: suggestedTarget,
      monthsUntilTarget: 6,
      currentSaved: 0
    });
  }

  // Step 3: Analyze savings patterns
  const savingsPattern = analyzeSavingsPattern(updatedGoals);

  // Step 4: Get ML predictions if enabled
  let mlAllocations = [];
  if (useMLModel) {
    for (const goal of updatedGoals) {
      const features = extractFeatures(goal, { monthlyIncome });
      const prediction = await getMLPrediction(features);
      
      if (prediction !== null) {
        mlAllocations.push({
          goalId: goal.id || goal.name,
          mlAllocation: Math.max(0, prediction)
        });
      }
    }
  }

  // Step 5: Heuristic scoring (fallback or hybrid approach)
  const scored = updatedGoals.map(g => {
    const urgencyFactor = g.monthsUntilTarget <= 6 ? 1.5 :
                          g.monthsUntilTarget <= 12 ? 1.1 : 1.0;
    const baseScore = (g.priority || 5) * urgencyFactor;

    // Emergency boost
    let emergencyBoost = 1.0;
    if (g.name.toLowerCase().includes('emergency') || g.type === 'emergency') {
      const savedFraction = (g.currentSaved || 0) / Math.max(1, g.targetAmount || 1);
      emergencyBoost = savedFraction < 0.33 ? 2.0 : (savedFraction < 0.66 ? 1.3 : 1.0);
    }

    // Find ML allocation if available
    const mlData = mlAllocations.find(m => m.goalId === (g.id || g.name));
    const mlAllocation = mlData ? mlData.mlAllocation : null;

    return {
      ...g,
      score: baseScore * emergencyBoost,
      emergencyBoost,
      mlAllocation
    };
  });

  // Step 6: Hybrid allocation (combine ML + heuristic)
  const totalScore = scored.reduce((sum, g) => sum + g.score, 0) || 1;
  
  const allocations = scored.map(g => {
    let monthlyAllocation;

    if (g.mlAllocation !== null && useMLModel) {
      // Use ML prediction weighted with heuristic
      const heuristicAllocation = (availableToAllocate * g.score) / totalScore;
      monthlyAllocation = (g.mlAllocation * 0.7) + (heuristicAllocation * 0.3);
    } else {
      // Pure heuristic
      monthlyAllocation = (availableToAllocate * g.score) / totalScore;
    }

    monthlyAllocation = Number(monthlyAllocation.toFixed(2));

    return { 
      ...g, 
      monthlyAllocation,
      allocationMethod: g.mlAllocation !== null ? 'ML + Heuristic' : 'Heuristic'
    };
  });

  // Normalize allocations to match available budget
  const totalAllocated = allocations.reduce((sum, a) => sum + a.monthlyAllocation, 0);
  const normalizedAllocations = allocations.map(a => ({
    ...a,
    monthlyAllocation: Number(((a.monthlyAllocation / totalAllocated) * availableToAllocate).toFixed(2))
  }));

  // Step 7: Generate XAI explanations
  const explanations = normalizedAllocations.map(g => {
    const percent = ((g.monthlyAllocation / Math.max(1, availableToAllocate)) * 100).toFixed(1);
    const lines = [];

    lines.push(`📊 Goal: "${g.name}" | Priority: ${g.priority}/10`);
    lines.push(`🎯 Target: ₹${g.targetAmount.toLocaleString()} in ${g.monthsUntilTarget} months`);
    lines.push(`💰 Allocated: ₹${g.monthlyAllocation}/month (${percent}% of savings budget)`);
    
    if (g.allocationMethod === 'ML + Heuristic') {
      lines.push(`🤖 This uses ML predictions based on similar users' savings patterns`);
    }

    if (g.emergencyBoost > 1) {
      lines.push(`⚠️ Emergency boost applied (${g.emergencyBoost}x) - Low safety buffer detected`);
    }

    if (g.monthsUntilTarget <= 6) {
      lines.push(`⏰ HIGH URGENCY: Goal due within 6 months`);
    } else if (g.monthsUntilTarget <= 12) {
      lines.push(`📅 Medium urgency: Goal due within a year`);
    } else {
      lines.push(`🌱 Long-term goal: Steady progress recommended`);
    }

    const remainingAmount = Math.max(0, g.targetAmount - (g.currentSaved || 0));
    const monthsNeeded = Math.ceil(remainingAmount / Math.max(1, g.monthlyAllocation));
    
    if (monthsNeeded > g.monthsUntilTarget) {
      const shortfall = remainingAmount - (g.monthlyAllocation * g.monthsUntilTarget);
      lines.push(`⚠️ Current allocation falls short by ₹${shortfall.toFixed(0)}. Consider increasing savings.`);
    } else {
      lines.push(`✅ On track to reach goal ${g.monthsUntilTarget - monthsNeeded} months early!`);
    }

    return {
      goalId: g.id || g.name,
      goalName: g.name,
      explanation: lines.join('\n')
    };
  });

  // Step 8: Overall insights
  const insights = {
    savingsPattern: {
      avgMonthlySavings: savingsPattern.averageMonthlySavings.toFixed(2),
      consistency: (savingsPattern.consistencyScore * 100).toFixed(1) + '%',
      totalGoals: savingsPattern.totalGoals
    },
    modelUsed: useMLModel ? 'ML + Heuristic Hybrid' : 'Heuristic Only',
    budgetUtilization: ((totalAllocated / availableToAllocate) * 100).toFixed(1) + '%'
  };

  return {
    success: true,
    monthlyIncome,
    availableToAllocate,
    allocations: normalizedAllocations.map(({ name, monthlyAllocation, targetAmount, monthsUntilTarget, currentSaved, allocationMethod }) => ({
      name, 
      monthlyAllocation, 
      targetAmount, 
      monthsUntilTarget, 
      currentSaved: currentSaved || 0,
      allocationMethod
    })),
    explanations,
    insights
  };
}

module.exports = { runAIEngine };