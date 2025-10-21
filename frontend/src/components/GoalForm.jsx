import React from "react";
import { Plus, X } from "lucide-react";

export default function GoalForm({ goals, setGoals, addEmpty }) {
  function update(idx, key, value) {
    const g = [...goals];
    g[idx] = { ...g[idx], [key]: value };
    setGoals(g);
  }

  function remove(idx) {
    setGoals(goals.filter((_, i) => i !== idx));
  }

  return (
    <div>
      {goals.map((g, idx) => (
        <div key={idx} className="grid md:grid-cols-5 gap-2 mb-3 items-center">
          <input
            placeholder="Goal name"
            value={g.name}
            onChange={(e) => update(idx, "name", e.target.value)}
            className="border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-400"
          />
          <input
            placeholder="Priority (1–10)"
            value={g.priority}
            onChange={(e) => update(idx, "priority", e.target.value)}
            className="border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-400"
          />
          <input
            placeholder="Target ₹"
            value={g.targetAmount}
            onChange={(e) => update(idx, "targetAmount", e.target.value)}
            className="border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-400"
          />
          <input
            placeholder="Months"
            value={g.monthsUntilTarget}
            onChange={(e) => update(idx, "monthsUntilTarget", e.target.value)}
            className="border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-400"
          />
          <input
            placeholder="Saved ₹"
            value={g.currentSaved}
            onChange={(e) => update(idx, "currentSaved", e.target.value)}
            className="border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-400"
          />
          <button onClick={() => remove(idx)} className="text-red-500 hover:text-red-700">
            <X size={18} />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={addEmpty}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
      >
        <Plus size={16} /> Add another goal
      </button>
    </div>
  );
}
