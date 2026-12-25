import { useMemo, useState } from 'react';
import { useAdminData } from '../../context/AdminDataContext';

const AdminCategories = () => {
  const { state, updateCategory, updateSubcategory, updateTryOnCategory } = useAdminData();
  const [activeCategoryId, setActiveCategoryId] = useState(state.categories[0]?.id ?? 'women');

  const activeCategory = useMemo(
    () => state.categories.find((category) => category.id === activeCategoryId) ?? state.categories[0],
    [activeCategoryId, state.categories]
  );

  const handleCategoryChange = (field, value) => {
    if (!activeCategory) return;
    updateCategory(activeCategory.id, { [field]: value });
    if (field === 'tryOnEnabled') {
      updateTryOnCategory(activeCategory.id, value);
    }
  };

  const handleSubcategoryToggle = (subcategory, enabled) => {
    if (!activeCategory) return;
    updateSubcategory(activeCategory.id, subcategory.id, { enabled });
  };

  const handleSubcategoryDescription = (subcategory, description) => {
    if (!activeCategory) return;
    updateSubcategory(activeCategory.id, subcategory.id, { description });
  };

  const handleSubcategoryBanner = (subcategory, bannerImage) => {
    if (!activeCategory) return;
    updateSubcategory(activeCategory.id, subcategory.id, { bannerImage });
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Categories</h2>
        <p>Fine-tune assortment visibility, storytelling, and media for each department.</p>
      </div>

      <div className="admin-tabs" role="tablist">
        {state.categories.map((category) => (
          <button
            key={category.id}
            type="button"
            role="tab"
            aria-selected={category.id === activeCategory?.id}
            className={category.id === activeCategory?.id ? 'admin-tab admin-tab--active' : 'admin-tab'}
            onClick={() => setActiveCategoryId(category.id)}
          >
            {category.name}
          </button>
        ))}
      </div>

      {activeCategory ? (
        <div className="admin-panel">
          <header>
            <h3>{activeCategory.name} overview</h3>
            <p>Control how this category meets shoppers across channels.</p>
          </header>

          <form className="admin-form-grid">
            <label>
              Narrative
              <textarea
                rows={4}
                value={activeCategory.description}
                onChange={(event) => handleCategoryChange('description', event.target.value)}
                placeholder="Tell the brand story for this category."
              />
            </label>
            <label>
              Banner image path
              <input
                type="text"
                value={activeCategory.bannerImage}
                onChange={(event) => handleCategoryChange('bannerImage', event.target.value)}
                placeholder="/images/..."
              />
            </label>
            <label className="admin-toggle">
              <input
                type="checkbox"
                checked={activeCategory.tryOnEnabled}
                onChange={(event) => handleCategoryChange('tryOnEnabled', event.target.checked)}
              />
              <span>Enable virtual try-on for this category</span>
            </label>
          </form>

          <div className="admin-subsection">
            <h4>Subcategories</h4>
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Status</th>
                  <th scope="col">Description</th>
                  <th scope="col">Banner image</th>
                </tr>
              </thead>
              <tbody>
                {activeCategory.subcategories.map((subcategory) => (
                  <tr key={subcategory.id}>
                    <td>{subcategory.name}</td>
                    <td>
                      <label className="admin-toggle">
                        <input
                          type="checkbox"
                          checked={subcategory.enabled}
                          onChange={(event) => handleSubcategoryToggle(subcategory, event.target.checked)}
                        />
                        <span>{subcategory.enabled ? 'Enabled' : 'Disabled'}</span>
                      </label>
                    </td>
                    <td>
                      <textarea
                        rows={2}
                        value={subcategory.description}
                        onChange={(event) => handleSubcategoryDescription(subcategory, event.target.value)}
                        placeholder={`Story for ${subcategory.name}`}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={subcategory.bannerImage}
                        onChange={(event) => handleSubcategoryBanner(subcategory, event.target.value)}
                        placeholder="/images/..."
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default AdminCategories;
