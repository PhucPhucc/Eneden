import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
} from "payload";

interface SyncableDoc {
  id: number | string;
  slug: string;
}

export function createSyncHooks<T extends SyncableDoc>(handlers: {
  sync: (doc: T) => Promise<void>;
  delete: (doc: T) => Promise<void>;
}): {
  afterChange: CollectionAfterChangeHook<T>;
  afterDelete: CollectionAfterDeleteHook<T>;
} {
  const afterChange: CollectionAfterChangeHook<T> = async ({ doc, req }) => {
    try {
      await handlers.sync(doc);
      req.payload.logger.info(`Synced "${doc.slug}" to public schema`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      req.payload.logger.error(
        `Failed to sync "${doc.slug}" to public schema: ${message}`,
      );
      throw error;
    }
  };

  const afterDelete: CollectionAfterDeleteHook<T> = async ({ doc, req }) => {
    try {
      await handlers.delete(doc);
      req.payload.logger.info(`Deleted "${doc.slug}" from public schema`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      req.payload.logger.error(
        `Failed to delete "${doc.slug}" from public schema: ${message}`,
      );
      throw error;
    }
  };

  return { afterChange, afterDelete };
}
