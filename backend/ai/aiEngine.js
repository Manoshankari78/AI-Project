/**
 * aiEngine.js
 * Core AI module for heuristic-based financial goal allocation.
 *
 * This engine simulates a transparent, rule-based "AI advisor".
 * It uses heuristics + template-based XAI (Explainable AI) to
 * recommend monthly allocations for multiple user goals.
 */

function clamp(x, lo, hi) {
  return Math.max(lo, Math.min(hi, x));
}

/**
 * The main AI engine function.
 * @param {Object} userInput - User financial data
 * @returns {Object} - Allocation results and XAI explanations
 */
function runAIEngine(userInput) {
  const {
    goals = [],
    monthlyIncome = 0,
    emergencyBufferMonths = 3
  } = userInput;

  if (!Array.isArray(goals) || goals.length === 0) {
    return { error: 'No goals provided' };
  }

  // 1️⃣ Step 1: Compute available budget
  // Assume user needs 80% for essentials and discretionary expenses → 20% left for goals.
  const availableToAllocate = clamp(monthlyIncome * 0.2, 0, monthlyIncome);

  // 2️⃣ Step 2: Ensure emergency goal exists (safety-first rule)
  let updatedGoals = [...goals];
  if (!updatedGoals.some(g => g.name.toLowerCase().includes('emergency'))) {
    const suggestedTarget = monthlyIncome * emergencyBufferMonths;
    updatedGoals.push({
      id: 'auto_emergency',
      name: 'Emergency Fund',
      type: 'emergency',
      priority: 10,
      targetAmount: suggestedTarget,
      monthsUntilTarget: 6,
      currentSaved: 0
    });
  }

  // 3️⃣ Step 3: Heuristic Scoring
  const scored = updatedGoals.map(g => {
    const urgencyFactor = g.monthsUntilTarget <= 6 ? 1.5 :
                          g.monthsUntilTarget <= 12 ? 1.1 : 1.0;
    const baseScore = (g.priority || 5) * urgencyFactor;

    // Emergency boost if underfunded
    let emergencyBoost = 1.0;
    if (g.name.toLowerCase().includes('emergency')) {
      const savedFraction = (g.currentSaved || 0) / Math.max(1, g.targetAmount || 1);
      emergencyBoost = savedFraction < 0.33 ? 2.0 : (savedFraction < 0.66 ? 1.25 : 1.0);
    }

    return {
      ...g,
      score: baseScore * emergencyBoost,
      emergencyBoost
    };
  });

  // 4️⃣ Step 4: Compute allocations proportionally to scores
  const totalScore = scored.reduce((sum, g) => sum + g.score, 0) || 1;
  const allocations = scored.map(g => {
    const monthlyAllocation = Number(((availableToAllocate * g.score) / totalScore).toFixed(2));
    return { ...g, monthlyAllocation };
  });

  // 5️⃣ Step 5: Generate Explainable AI templates
  const explanations = allocations.map(g => {
    const percent = ((g.monthlyAllocation / Math.max(1, availableToAllocate)) * 100).toFixed(1);
    const lines = [];

    lines.push(`Goal "${g.name}" (priority ${g.priority}) with a target of ₹${g.targetAmount} in ${g.monthsUntilTarget} months.`);
    lines.push(`Allocated ₹${g.monthlyAllocation}/month (~${percent}% of your available ₹${availableToAllocate}).`);

    if (g.emergencyBoost > 1) {
      lines.push(`Emergency fund received a boost (x${g.emergencyBoost}) since current savings are below safe levels.`);
    }

    if (g.monthsUntilTarget <= 6) {
      lines.push('High urgency: goal due within 6 months.');
    } else if (g.monthsUntilTarget <= 12) {
      lines.push('Medium urgency: goal due within a year.');
    } else {
      lines.push('Low urgency: long-term goal.');
    }

    const faster = Math.ceil(g.monthlyAllocation * 1.25);
    lines.push(`Tip: To reach faster, increase to about ₹${faster}/month.`);

    return {
      goalId: g.id || g.name,
      explanation: lines.join(' ')
    };
  });

  // 6️⃣ Step 6: Return results
  return {
    availableToAllocate,
    allocations: allocations.map(({ name, monthlyAllocation, targetAmount, monthsUntilTarget, currentSaved }) => ({
      name, monthlyAllocation, targetAmount, monthsUntilTarget, currentSaved
    })),
    explanations
  };
}

module.exports = { runAIEngine };
