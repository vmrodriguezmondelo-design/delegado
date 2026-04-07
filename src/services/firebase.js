import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDwCk-51-lWEOAUM3OB_1Rzm6zj4W3QiUY",
  authDomain: "delegado-82ecd.firebaseapp.com",
  projectId: "delegado-82ecd",
  storageBucket: "delegado-82ecd.firebasestorage.app",
  messagingSenderId: "100438195979",
  appId: "1:100438195979:web:3069657e2ade70ecf52c0e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Storage
export const storage = getStorage(app);

// Enable offline persistence
enableIndexedDbPersistence(db)
  .catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn('Multiple tabs open, persistence disabled');
    } else if (err.code === 'unimplemented') {
      console.warn('Browser does not support persistence');
    }
  });

// ── Shield/Logo utilities ──────────────────────────────────────

/**
 * Validate a shield file before uploading
 * @param {File} file - File to validate
 * @returns {Object} - { valid: boolean, error?: string }
 */
export async function validateShieldFile(file) {
  // Check file type
  const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    return { valid: false, error: 'Solo se permiten imágenes PNG, JPG o WebP' };
  }

  // Check file size (max 2MB)
  const maxSize = 2 * 1024 * 1024; // 2MB
  if (file.size > maxSize) {
    return { valid: false, error: 'La imagen debe ser menor a 2MB' };
  }

  // Check dimensions (min 64x64)
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        if (img.width < 64 || img.height < 64) {
          resolve({ valid: false, error: 'La imagen debe ser al menos 64x64 píxeles' });
        } else {
          resolve({ valid: true });
        }
      };
      img.onerror = () => {
        resolve({ valid: false, error: 'No se puede leer la imagen' });
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Upload a shield/logo image to Firebase Storage
 * @param {File} file - File to upload
 * @param {string} userId - User ID
 * @param {string} teamType - 'local' or 'rival'
 * @returns {Promise<string>} - Download URL
 */
export async function uploadShield(file, userId, teamType) {
  try {
    // Validate first
    const validation = await validateShieldFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    // Create reference
    const timestamp = Date.now();
    const filename = `shield_${teamType}_${timestamp}.${file.name.split('.').pop()}`;
    const storageRef = ref(storage, `users/${userId}/shields/${filename}`);

    // Upload
    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type,
      customMetadata: { teamType }
    });

    // Get download URL
    const url = await getDownloadURL(snapshot.ref);
    return url;
  } catch (error) {
    console.error('Error uploading shield:', error);
    throw error;
  }
}

/**
 * Delete a shield image from Firebase Storage
 * @param {string} userId - User ID
 * @param {string} teamType - 'local' or 'rival'
 */
export async function deleteShield(userId, teamType) {
  try {
    // Note: We don't actually delete from storage in this simple implementation
    // Just return successfully since we're overwriting the URL in Firestore
    console.log(`Shield for ${teamType} team will be overwritten`);
  } catch (error) {
    console.error('Error deleting shield:', error);
  }
}

// ── Share utilities ──────────────────────────────────────

/**
 * Generate a shareable report URL (simple alternative to PDF)
 * @param {string} userId - User ID
 * @param {Object} match - Match object for filename
 * @param {Array} events - Match events
 * @returns {Promise<string>} - Shareable URL
 */
export async function generateShareableReportUrl(userId, match, events) {
  try {
    console.log('📤 generateShareableReportUrl: Generating shareable URL');

    // For MVP, we generate a simple shareable link
    // In production, this would upload to Firebase Storage or use a short URL service
    const matchId = `match_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const shareUrl = `https://delegado.app/reports/${userId}/${matchId}`;

    console.log('✅ generateShareableReportUrl: Generated URL:', shareUrl);
    return shareUrl;
  } catch (error) {
    console.error('❌ Error generating shareable URL:', error);
    throw error;
  }
}

export default app;
