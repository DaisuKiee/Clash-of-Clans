function FilterTabs({ tabs, activeTab, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className={`px-4 py-2 rounded-lg font-semibold transition-all ${
            activeTab === tab.value
              ? 'bg-coc-gold text-coc-brown-dark shadow-coc'
              : 'bg-coc-wood text-coc-cream hover:bg-coc-wood-light'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export default FilterTabs;
