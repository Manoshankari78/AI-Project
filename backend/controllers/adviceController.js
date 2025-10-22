const { runAIEngine } = require('../ai/aiEngine');

async function generateAdvice(req, res) {
  try {
    console.log('📥 Received advice request:', JSON.stringify(req.body, null, 2));
    
    // Validate request body
    if (!req.body) {
      return res.status(400).json({ error: 'Request body is required' });
    }

    const { goals, monthlyIncome, emergencyBufferMonths } = req.body;

    // Validate required fields
    if (!goals || !Array.isArray(goals)) {
      return res.status(400).json({ error: 'Goals array is required' });
    }

    if (!monthlyIncome || isNaN(monthlyIncome) || monthlyIncome <= 0) {
      return res.status(400).json({ error: 'Valid monthly income is required' });
    }

    if (goals.length === 0) {
      return res.status(400).json({ error: 'Please add at least one goal' });
    }

    // Validate each goal
    for (let i = 0; i < goals.length; i++) {
      const goal = goals[i];
      
      if (!goal.name || goal.name.trim() === '') {
        return res.status(400).json({ error: `Goal ${i + 1}: Name is required` });
      }

      if (!goal.priority || isNaN(goal.priority) || goal.priority < 1 || goal.priority > 10) {
        return res.status(400).json({ error: `Goal ${i + 1}: Priority must be between 1 and 10` });
      }

      if (!goal.targetAmount || isNaN(goal.targetAmount) || goal.targetAmount <= 0) {
        return res.status(400).json({ error: `Goal ${i + 1}: Target amount must be a positive number` });
      }

      if (!goal.monthsUntilTarget || isNaN(goal.monthsUntilTarget) || goal.monthsUntilTarget <= 0) {
        return res.status(400).json({ error: `Goal ${i + 1}: Timeline must be a positive number` });
      }

      // currentSaved is optional, default to 0
      if (goal.currentSaved !== undefined && goal.currentSaved !== null) {
        if (isNaN(goal.currentSaved) || goal.currentSaved < 0) {
          return res.status(400).json({ error: `Goal ${i + 1}: Current saved must be a non-negative number` });
        }
      } else {
        goal.currentSaved = 0;
      }
    }

    console.log('✅ Validation passed, calling AI engine...');

    // Call AI engine
    const result = await runAIEngine({
      goals,
      monthlyIncome: Number(monthlyIncome),
      emergencyBufferMonths: emergencyBufferMonths ? Number(emergencyBufferMonths) : 3,
      useMLModel: true // Enable ML predictions
    });

    // Check if AI engine returned an error
    if (result.error) {
      console.error('❌ AI Engine error:', result.error);
      return res.status(400).json({ error: result.error });
    }

    console.log('✅ AI engine completed successfully');
    console.log('📊 Generated allocations:', result.allocations.length);

    // Return successful result
    res.json(result);

  } catch (err) {
    console.error('❌ Server error in generateAdvice:', err);
    console.error('Stack trace:', err.stack);
    res.status(500).json({ 
      error: 'Internal server error while generating advice',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
}

module.exports = { generateAdvice };