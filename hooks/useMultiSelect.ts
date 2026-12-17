import { type Dispatch, type MouseEvent, type SetStateAction, useCallback, useRef, useState } from "react";
import { VocabularyWord } from "../types";

interface UseMultiSelectReturn {
  isMultiSelectMode: boolean;
  setIsMultiSelectMode: Dispatch<SetStateAction<boolean>>;
  selectedWordIds: Set<string>;
  handleToggleSelect: (id: string, event?: MouseEvent) => void;
  handleSelectAll: () => void;
  handleBulkDelete: () => void;
  clearSelection: () => void;
}

const toggleRangeSelection = (
  selected: Set<string>,
  words: VocabularyWord[],
  targetId: string,
  anchorId: string
): boolean => {
  const currentIndex = words.findIndex((w) => w.id === targetId);
  const lastIndex = words.findIndex((w) => w.id === anchorId);
  if (currentIndex === -1 || lastIndex === -1) return false;

  const start = Math.min(currentIndex, lastIndex);
  const end = Math.max(currentIndex, lastIndex);
  const isSelecting = !selected.has(targetId);

  for (let i = start; i <= end; i++) {
    if (isSelecting) selected.add(words[i].id);
    else selected.delete(words[i].id);
  }
  return true;
};

export const useMultiSelect = (
  words: VocabularyWord[],
  bulkDeleteWords: (ids: string[]) => void
): UseMultiSelectReturn => {
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [selectedWordIds, setSelectedWordIds] = useState<Set<string>>(new Set());
  const lastSelectedIdRef = useRef<string | null>(null);
  const wordsRef = useRef(words);
  wordsRef.current = words;

  const handleToggleSelect = useCallback((id: string, event?: MouseEvent): void => {
    setSelectedWordIds((prev) => {
      const newSelected = new Set<string>(prev);
      const anchorId = lastSelectedIdRef.current;

      if (event?.shiftKey && anchorId) {
        if (toggleRangeSelection(newSelected, wordsRef.current, id, anchorId)) {
          return newSelected;
        }
      }

      if (newSelected.has(id)) newSelected.delete(id);
      else newSelected.add(id);
      return newSelected;
    });
    lastSelectedIdRef.current = id;
  }, []);

  const handleSelectAll = useCallback((): void => {
    setSelectedWordIds((prev) => {
      const currentWords = wordsRef.current;
      if (prev.size === currentWords.length) return new Set();
      return new Set(currentWords.map((w) => w.id));
    });
  }, []);

  const clearSelection = useCallback((): void => {
    setIsMultiSelectMode(false);
    setSelectedWordIds(new Set());
    lastSelectedIdRef.current = null;
  }, []);

  const handleBulkDelete = useCallback((): void => {
    if (selectedWordIds.size === 0) return;
    bulkDeleteWords(Array.from(selectedWordIds));
    clearSelection();
  }, [bulkDeleteWords, clearSelection, selectedWordIds]);

  return {
    isMultiSelectMode,
    setIsMultiSelectMode,
    selectedWordIds,
    handleToggleSelect,
    handleSelectAll,
    handleBulkDelete,
    clearSelection,
  };
};
