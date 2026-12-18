import { FieldValue, Firestore } from "@google-cloud/firestore";

const GCP_PROJECT = process.env.GOOGLE_CLOUD_PROJECT;
export const FIRESTORE_DATABASE_ID = "santas-mailbox";
export const LETTERS_COLLECTION = "letters";

let firestoreClient: Firestore | undefined;

/**
 * Returns a lazy-initialized Firestore client using Application Default Credentials (ADC).
 */
export function getFirestoreClient(): Firestore {
  if (!firestoreClient) {
    firestoreClient = new Firestore({
      projectId: GCP_PROJECT,
      databaseId: FIRESTORE_DATABASE_ID,
    });
  }
  return firestoreClient;
}

export { FieldValue };
