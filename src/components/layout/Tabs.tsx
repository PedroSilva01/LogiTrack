import { useState, Children, cloneElement } from 'react';
import { v4 as uuidv4 } from 'uuid';
const Tabs = ({
  children,
  defaultActiveKey,
  onChange,
  variant = 'default',
  className = '',
  tabListClassName = '',
  tabContentClassName = '',
  tabClassName = '',
  activeTabClassName = '',
  disabledTabClassName = '',
}) => {
  const [activeTab, setActiveTab] = useState(defaultActiveKey || (Children.toArray(children)[0]?.props.tabKey || 0));

  // Estilos variantes
  const variants = {
    default: {
      tabList: 'border-b border-gray-200 dark:border-gray-700',
      tab: 'py-2 px-4 text-sm font-medium',
      activeTab: 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400',
      inactiveTab: 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300',
      disabledTab: 'text-gray-400 cursor-not-allowed dark:text-gray-600',
    },
    pills: {
      tabList: 'space-x-2',
      tab: 'px-4 py-2 text-sm font-medium rounded-md',
      activeTab: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      inactiveTab: 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700',
      disabledTab: 'text-gray-400 bg-gray-100 cursor-not-allowed dark:bg-gray-800 dark:text-gray-600',
    },
    underline: {
      tabList: 'border-b border-gray-200 dark:border-gray-700',
      tab: 'py-2 px-4 text-sm font-medium',
      activeTab: 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400',
      inactiveTab: 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300',
      disabledTab: 'text-gray-400 cursor-not-allowed dark:text-gray-600',
    },
  };

  const selectedVariant = variants[variant] || variants.default;

  // Manipulador de mudança de aba
  const handleTabChange = (tabKey, disabled, e) => {
    if (disabled) return;

    setActiveTab(tabKey);

    if (onChange) {
      onChange(tabKey, e);
    }
  };

  // Clonar os filhos para adicionar props
  const tabs = Children.map(children, (child) => {
    if (!child) return null;

    const tabKey = child.props.tabKey || uuidv4();
    const isActive = activeTab === tabKey;

    return cloneElement(child, {
      tabKey,
      isActive,
      onSelect: handleTabChange,
      variant: selectedVariant,
      tabClassName,
      activeTabClassName,
      disabledTabClassName,
    });
  });

  // Filtrar apenas as abas ativas
  const activeTabContent = Children.toArray(children).find(
    (child) => (child.props.tabKey || '0') === activeTab
  )?.props.children;

  return (
    <div className={`w-full ${className}`}>
      <div className={`flex ${selectedVariant.tabList} ${tabListClassName}`}>
        {tabs}
      </div>

      <div className={`py-4 ${tabContentClassName}`}>
        {activeTabContent}
      </div>
    </div>
  );
};

const Tab = ({
  children,
  title,
  tabKey,
  isActive = false,
  disabled = false,
  onSelect,
  variant,
  tabClassName = '',
  activeTabClassName = '',
  disabledTabClassName = '',
  className = '',
  ...props
}) => {
  const handleClick = (e) => {
    if (disabled) return;
    onSelect?.(tabKey, disabled, e);
  };

  const baseClasses = variant.tab;
  const activeClasses = isActive ? variant.activeTab : '';
  const inactiveClasses = !isActive && !disabled ? variant.inactiveTab : '';
  const disabledClasses = disabled ? variant.disabledTab : '';

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      aria-disabled={disabled}
      onClick={handleClick}
      className={`${baseClasses} ${activeClasses} ${inactiveClasses} ${disabledClasses} ${tabClassName} ${isActive ? activeTabClassName : ''
        } ${disabled ? disabledTabClassName : ''} ${className}`}
      {...props}
    >
      {title}
    </button>
  );
};

Tabs.Tab = Tab;

export default Tabs;
