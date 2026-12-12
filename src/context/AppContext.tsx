import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';

import type {
  Screen,
  UserProfile,
  ScanRecord,
  FieldRecord,
  DetectionResult,
} from '@/types';

import { authService } from '@/services/authService';
import { fetchFields } from '@/services/fieldService';
import { fetchScans } from '@/services/scanService';

interface PendingAuth {
  phone: string;
  fullName: string | null;
  isNewUser: boolean;
}

interface UpdateProfileInput {
  fullName?: string;
  farmName?: string;
  location?: string;
}

interface AppContextValue {
  currentScreen: Screen;
  navigate: (screen: Screen) => void;
  goBack: () => void;

  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  isAuthenticated: boolean;
  authLoading: boolean;
  authError: string | null;
  setAuthError: (err: string | null) => void;

  pendingAuth: PendingAuth | null;
  setPendingAuth: (val: PendingAuth | null) => void;

  /*
   * PROFILE
   */
  updateProfile: (
    updates: UpdateProfileInput
  ) => Promise<UserProfile>;

  scans: ScanRecord[];
  setScans: (scans: ScanRecord[]) => void;
  refreshScans: () => Promise<void>;

  selectedScanId: string | null;
  setSelectedScanId: (id: string | null) => void;

  currentDetection: DetectionResult | null;
  setCurrentDetection: (
    val: DetectionResult | null
  ) => void;

  pendingScanImage: string | null;
  setPendingScanImage: (img: string | null) => void;

  pendingScanCrop: string;
  setPendingScanCrop: (crop: string) => void;

  pendingScanField: string;
  setPendingScanField: (field: string) => void;

  pendingScanFieldId: string | null;
  setPendingScanFieldId: (id: string | null) => void;

  fields: FieldRecord[];
  fieldsLoading: boolean;
  refreshFields: () => Promise<void>;

  selectedFieldId: string | null;
  setSelectedFieldId: (id: string | null) => void;

  logout: () => Promise<void>;
}

const AppContext =
  createContext<AppContextValue | null>(null);

export function AppProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [currentScreen, setCurrentScreen] =
    useState<Screen>('welcome');

  const [screenHistory, setScreenHistory] =
    useState<Screen[]>([]);

  const [user, setUser] =
    useState<UserProfile | null>(null);

  const [authLoading, setAuthLoading] =
    useState(true);

  const [authError, setAuthError] =
    useState<string | null>(null);

  const [pendingAuth, setPendingAuth] =
    useState<PendingAuth | null>(null);

  const [scans, setScans] =
    useState<ScanRecord[]>([]);

  const [selectedScanId, setSelectedScanId] =
    useState<string | null>(null);

  const [currentDetection, setCurrentDetection] =
    useState<DetectionResult | null>(null);

  const [pendingScanImage, setPendingScanImage] =
    useState<string | null>(null);

  const [pendingScanCrop, setPendingScanCrop] =
    useState('');

  const [pendingScanField, setPendingScanField] =
    useState('');

  const [pendingScanFieldId, setPendingScanFieldId] =
    useState<string | null>(null);

  const [fields, setFields] =
    useState<FieldRecord[]>([]);

  const [fieldsLoading, setFieldsLoading] =
    useState(false);

  const [selectedFieldId, setSelectedFieldId] =
    useState<string | null>(null);

  /*
   * ---------------------------------------------------------
   * REFRESH FIELDS
   * ---------------------------------------------------------
   */

  const refreshFields = useCallback(async () => {
    setFieldsLoading(true);

    try {
      const data = await fetchFields();
      setFields(data);
    } catch (error) {
      console.error(
        'Failed to load fields:',
        error
      );
    } finally {
      setFieldsLoading(false);
    }
  }, []);

  /*
   * ---------------------------------------------------------
   * REFRESH SCANS
   * ---------------------------------------------------------
   */

  const refreshScans = useCallback(async () => {
    try {
      const data = await fetchScans();
      setScans(data);
    } catch (error) {
      console.error(
        'Failed to load scans:',
        error
      );
    }
  }, []);

  /*
   * ---------------------------------------------------------
   * UPDATE PROFILE
   * ---------------------------------------------------------
   */

  const updateProfile = useCallback(
    async (
      updates: UpdateProfileInput
    ): Promise<UserProfile> => {
      setAuthError(null);

      try {
        /*
         * Send the update to Supabase through
         * authService.
         */
        const updatedUser =
          await authService.updateProfile(
            updates
          );

        /*
         * Immediately update the local React state.
         *
         * This is important because otherwise the
         * ProfileScreen would continue displaying the
         * old name/farm/location until a page refresh.
         */
        setUser(updatedUser);

        return updatedUser;
      } catch (error) {
        console.error(
          'Failed to update profile:',
          error
        );

        const message =
          error instanceof Error
            ? error.message
            : 'Unable to update profile.';

        setAuthError(message);

        throw error;
      }
    },
    []
  );

  /*
   * ---------------------------------------------------------
   * AUTHENTICATION INITIALIZATION
   * ---------------------------------------------------------
   */

  useEffect(() => {
    let unsub:
      | (() => void)
      | undefined;

    const initializeAuth = async () => {
      try {
        const existingUser =
          await authService.getCurrentUser();

        /*
         * If a valid profile already exists,
         * restore the logged-in state.
         */
        if (existingUser) {
          setUser(existingUser);

          setCurrentScreen('home');

          await Promise.all([
            refreshFields(),
            refreshScans(),
          ]);
        }
      } catch (error) {
        console.error(
          'Authentication initialization failed:',
          error
        );
      } finally {
        setAuthLoading(false);
      }

      /*
       * Listen for Supabase authentication changes.
       */
      unsub =
        authService.onAuthStateChange(
          async (profile) => {
            /*
             * Do NOT automatically navigate to
             * welcome when profile is null.
             */
            if (profile) {
              setUser(profile);

              /*
               * Only move to Home if the user is
               * currently in an authentication screen.
               */
              setCurrentScreen((current) => {
                if (
                  current === 'welcome' ||
                  current === 'otp'
                ) {
                  return 'home';
                }

                return current;
              });

              await Promise.all([
                refreshFields(),
                refreshScans(),
              ]);
            }
          }
        );
    };

    initializeAuth();

    return () => {
      unsub?.();
    };
  }, [refreshFields, refreshScans]);

  /*
   * ---------------------------------------------------------
   * NAVIGATION
   * ---------------------------------------------------------
   */

  const navigate = (screen: Screen) => {
    setScreenHistory((prev) => [
      ...prev,
      currentScreen,
    ]);

    setCurrentScreen(screen);
  };

  /*
   * ---------------------------------------------------------
   * GO BACK
   * ---------------------------------------------------------
   */

  const goBack = () => {
    setScreenHistory((prev) => {
      if (prev.length === 0) {
        return prev;
      }

      const newHistory = [...prev];

      const previousScreen =
        newHistory.pop()!;

      setCurrentScreen(previousScreen);

      return newHistory;
    });
  };

  /*
   * ---------------------------------------------------------
   * LOGOUT
   * ---------------------------------------------------------
   */

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error(
        'Logout failed:',
        error
      );
    }

    /*
     * Clear application state.
     */

    setUser(null);

    setFields([]);

    setScans([]);

    setCurrentDetection(null);

    setPendingAuth(null);

    setPendingScanImage(null);

    setPendingScanCrop('');

    setPendingScanField('');

    setPendingScanFieldId(null);

    setSelectedFieldId(null);

    setSelectedScanId(null);

    setAuthError(null);

    setScreenHistory([]);

    setCurrentScreen('welcome');
  };

  /*
   * ---------------------------------------------------------
   * PROVIDER
   * ---------------------------------------------------------
   */

  return (
    <AppContext.Provider
      value={{
        currentScreen,

        navigate,

        goBack,

        user,

        setUser,

        isAuthenticated:
          user !== null,

        authLoading,

        authError,

        setAuthError,

        pendingAuth,

        setPendingAuth,

        /*
         * PROFILE
         */
        updateProfile,

        scans,

        setScans,

        refreshScans,

        selectedScanId,

        setSelectedScanId,

        currentDetection,

        setCurrentDetection,

        pendingScanImage,

        setPendingScanImage,

        pendingScanCrop,

        setPendingScanCrop,

        pendingScanField,

        setPendingScanField,

        pendingScanFieldId,

        setPendingScanFieldId,

        fields,

        fieldsLoading,

        refreshFields,

        selectedFieldId,

        setSelectedFieldId,

        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

/*
 * ---------------------------------------------------------
 * USE APP HOOK
 * ---------------------------------------------------------
 */

export function useApp() {
  const ctx = useContext(AppContext);

  if (!ctx) {
    throw new Error(
      'useApp must be used within AppProvider'
    );
  }

  return ctx;
}
