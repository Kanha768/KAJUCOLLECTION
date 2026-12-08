import { initializeApp } from 'firebase/app';
import { getAuth, User } from 'firebase/auth';
import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';

export const ADMIN_EMAIL = 'kajucollection0@gmail.com';
export const FIREBASE_PROJECT_ID = 'kaju-collection-be1ca';

const firebaseConfig = {
  apiKey: "AIzaSyDbOgffg0P0BCaGo1vZlOgH7wOGqVZi2MY",
  authDomain: "kaju-collection-be1ca.firebaseapp.com",
  projectId: FIREBASE_PROJECT_ID,
  storageBucket: "kaju-collection-be1ca.firebasestorage.app",
  messagingSenderId: "214733556101",
  appId: "1:214733556101:web:7eb7580fcfd50617d01cec",
  measurementId: "G-6XT1YBPZLB",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

let firestoreInstance: Firestore;
try {
  firestoreInstance = initializeFirestore(app, {
    experimentalForceLongPolling: true,
  });
} catch {
  firestoreInstance = getFirestore(app);
}
export const db = firestoreInstance;

export function isAdminEmail(user: User | null | undefined): boolean {
  return Boolean(
    user &&
      !user.isAnonymous &&
      user.email &&
      user.email.trim().toLowerCase() === ADMIN_EMAIL
  );
}

export function isAdminUser(user: User | null | undefined): boolean {
  return Boolean(
    user &&
      !user.isAnonymous &&
      user.emailVerified &&
      user.email &&
      user.email.trim().toLowerCase() === ADMIN_EMAIL
  );
}

export function isUnverifiedAdminEmail(user: User | null | undefined): boolean {
  return Boolean(
    user &&
      !user.emailVerified &&
      user.email &&
      user.email.trim().toLowerCase() === ADMIN_EMAIL
  );
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return false;
  }
  try {
    await getDocFromServer(doc(db, 'products', 'connection_check'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      return false;
    }
    return true;
  }
}
