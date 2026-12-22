import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';

export interface TabItem {
  readonly id: string;
  readonly label: string;
  readonly content: ReactNode;
}

export interface TabsProps {
  readonly label: string;
  readonly items: readonly TabItem[];
  readonly activeId: string;
  readonly onChange: (nextId: string) => void;
}

/**
 * Implements W3C ARIA Authoring Practices Tabs pattern:
 * roving tabIndex, ArrowLeft/ArrowRight, Home, and End navigation.
 */
export function Tabs({ label, items, activeId, onChange }: TabsProps) {
  const baseId = useId();
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const focusAndSelect = (index: number): void => {
    const target = items[index];
    if (target === undefined) {
      return;
    }
    onChange(target.id);
    buttonRefs.current[target.id]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number): void => {
    if (items.length === 0) {
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusAndSelect((currentIndex + 1) % items.length);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusAndSelect((currentIndex - 1 + items.length) % items.length);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusAndSelect(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusAndSelect(items.length - 1);
    }
  };

  const activeItem = items.find((item) => item.id === activeId) ?? items[0];

  return (
    <div className="space-y-3">
      <div
        role="tablist"
        aria-label={label}
        style={{ borderRadius: 'var(--rakit-radius-md)' }}
        className="inline-flex flex-wrap gap-1 border border-[#E5E7EB] bg-[#F4F4F5] p-1"
      >
        {items.map((item, index) => {
          const isSelected = item.id === activeItem?.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                buttonRefs.current[item.id] = el;
              }}
              id={`${baseId}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => {
                onChange(item.id);
              }}
              onKeyDown={(e) => {
                handleKeyDown(e, index);
              }}
              style={{ borderRadius: 'calc(var(--rakit-radius-md) - 2px)' }}
              className={`font-display min-h-[36px] px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rakit-brand-700)] ${
                isSelected
                  ? 'bg-white text-[var(--rakit-brand-700)] shadow-xs'
                  : 'text-[#52525B] hover:text-[#0A0A0A]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {activeItem !== undefined ? (
        <div
          id={`${baseId}-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          style={{ borderRadius: 'var(--rakit-radius-md)' }}
          className="border border-[#E5E7EB] bg-white p-4 text-sm text-[#0A0A0A]"
        >
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
