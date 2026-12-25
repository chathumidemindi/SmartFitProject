import { useMemo, useState } from 'react';
import { useAdminData } from '../../context/AdminDataContext';

const AdminTryOnRules = () => {
  const { state, updateRuleWeights, updateTryOnCategory, updateCategory } = useAdminData();
  const [weights, setWeights] = useState(state.ruleWeights);
  const [categoryToggles, setCategoryToggles] = useState(state.tryOnByCategory);
  const weightTotal = weights.bodyTypeMatch + weights.skinToneMatch + weights.categoryAffinity;

  const categories = useMemo(() => state.categories, [state.categories]);

  const handleWeightChange = (name, value) => {
    const numericValue = Number(value) || 0;
    setWeights((prev) => ({ ...prev, [name]: numericValue }));
  };

  const handleCategoryToggle = (categoryId, enabled) => {
    setCategoryToggles((prev) => ({ ...prev, [categoryId]: enabled }));
    updateTryOnCategory(categoryId, enabled);
    updateCategory(categoryId, { tryOnEnabled: enabled });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    updateRuleWeights(weights);
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Try-On Rules</h2>
        <p>Control the rule engine that powers SmartFit recommendations.</p>
      </div>

      <form className="admin-panel" onSubmit={handleSubmit}>
        <header>
          <h3>Weight allocation</h3>
          <p>Distribute influence across silhouette, complexion, and category affinity.</p>
        </header>
        <div className="admin-form-grid">
          <label>
            Body type emphasis
            <input
              type="number"
              value={weights.bodyTypeMatch}
              onChange={(event) => handleWeightChange('bodyTypeMatch', event.target.value)}
              min="0"
              max="100"
            />
          </label>
          <label>
            Skin tone emphasis
            <input
              type="number"
              value={weights.skinToneMatch}
              onChange={(event) => handleWeightChange('skinToneMatch', event.target.value)}
              min="0"
              max="100"
            />
          </label>
          <label>
            Category affinity
            <input
              type="number"
              value={weights.categoryAffinity}
              onChange={(event) => handleWeightChange('categoryAffinity', event.target.value)}
              min="0"
              max="100"
            />
          </label>
        </div>
        <p className={weightTotal > 100 ? 'admin-alert admin-alert--warning' : 'admin-note'}>
          Total weight: {weightTotal}
        </p>
        <div className="admin-form-actions">
          <button type="submit" className="btn-primary">
            Save weights
          </button>
        </div>
      </form>

      <section className="admin-panel">
        <header>
          <h3>Category availability</h3>
          <p>Toggle virtual try-on access for each department.</p>
        </header>
        <ul className="admin-list">
          {categories.map((category) => (
            <li key={category.id}>
              <div>
                <strong>{category.name}</strong>
                <span>{category.description}</span>
              </div>
              <label className="admin-toggle">
                <input
                  type="checkbox"
                  checked={categoryToggles[category.id] !== false}
                  onChange={(event) => handleCategoryToggle(category.id, event.target.checked)}
                />
                <span>{categoryToggles[category.id] !== false ? 'Enabled' : 'Disabled'}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default AdminTryOnRules;
