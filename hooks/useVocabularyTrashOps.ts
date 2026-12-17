import { useCallback } from "react";
import { User } from "firebase/auth";
import { deleteDoc, updateDoc, doc, writeBatch } from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "../firebase";

interface UseVocabularyTrashOpsReturn {
  deleteWord: (id: string) => Promise<void>;
  bulkDeleteWords: (ids: string[]) => Promise<void>;
  hardDeleteWord: (id: string) => Promise<void>;
  restoreWord: (id: string) => Promise<void>;
  bulkHardDelete: (ids: string[]) => Promise<void>;
  bulkRestore: (ids: string[]) => Promise<void>;
}

const updateWordTrashState = async (
  id: string,
  deletedAt: number | null,
  successMessage: string,
  errorMessage: string
): Promise<void> => {
  try {
    await updateDoc(doc(db, "vocabulary", id), { deletedAt });
    toast.success(successMessage);
  } catch (e: unknown) {
    console.error(e);
    toast.error(errorMessage);
  }
};

const bulkUpdateWordTrashState = async (
  ids: string[],
  deletedAt: number | null,
  successMessage: string,
  errorMessage: string
): Promise<void> => {
  try {
    const batch = writeBatch(db);
    ids.forEach((id) => {
      batch.update(doc(db, "vocabulary", id), { deletedAt });
    });
    await batch.commit();
    toast.success(successMessage);
  } catch (e: unknown) {
    console.error(e);
    toast.error(errorMessage);
  }
};

export const useVocabularyTrashOps = (
  user: User | null
): UseVocabularyTrashOpsReturn => {
  const deleteWord = useCallback(
    async (id: string): Promise<void> => {
      if (!user) return;
      await updateWordTrashState(
        id,
        Date.now(),
        "Word moved to trash",
        "Failed to delete word"
      );
    },
    [user]
  );

  const bulkDeleteWords = useCallback(
    async (ids: string[]): Promise<void> => {
      if (!user || ids.length === 0) return;
      await bulkUpdateWordTrashState(
        ids,
        Date.now(),
        `${ids.length} words moved to trash`,
        "Failed to delete words"
      );
    },
    [user]
  );

  const hardDeleteWord = useCallback(
    async (id: string): Promise<void> => {
      if (!user) return;
      try {
        await deleteDoc(doc(db, "vocabulary", id));
        toast.success("Word permanently deleted");
      } catch (e: unknown) {
        console.error(e);
        toast.error("Failed to permanently delete word");
      }
    },
    [user]
  );

  const restoreWord = useCallback(
    async (id: string): Promise<void> => {
      if (!user) return;
      await updateWordTrashState(
        id,
        null,
        "Word restored",
        "Failed to restore word"
      );
    },
    [user]
  );

  const bulkHardDelete = useCallback(
    async (ids: string[]): Promise<void> => {
      if (!user || ids.length === 0) return;
      try {
        const batch = writeBatch(db);
        ids.forEach((id) => {
          batch.delete(doc(db, "vocabulary", id));
        });
        await batch.commit();
        toast.success(`${ids.length} words permanently deleted`);
      } catch (e: unknown) {
        console.error(e);
        toast.error("Failed to delete words");
      }
    },
    [user]
  );

  const bulkRestore = useCallback(
    async (ids: string[]): Promise<void> => {
      if (!user || ids.length === 0) return;
      await bulkUpdateWordTrashState(
        ids,
        null,
        `${ids.length} words restored`,
        "Failed to restore words"
      );
    },
    [user]
  );

  return {
    deleteWord,
    bulkDeleteWords,
    hardDeleteWord,
    restoreWord,
    bulkHardDelete,
    bulkRestore,
  };
};
