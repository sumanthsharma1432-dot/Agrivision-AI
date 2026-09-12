import { supabase } from '@/lib/supabase';
import type { UserProfile } from '@/types';

export type AuthErrorCode =
  | 'INVALID_PHONE'
  | 'INVALID_NAME'
  | 'OTP_SEND_FAILED'
  | 'OTP_VERIFY_FAILED'
  | 'PROFILE_CREATE_FAILED'
  | 'PROFILE_FETCH_FAILED'
  | 'NOT_AUTHENTICATED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

export class AuthError extends Error {
  code: AuthErrorCode;

  constructor(code: AuthErrorCode, message: string) {
    super(message);
    this.code = code;
    this.name = 'AuthError';
  }
}

export interface SendOTPResult {
  messageId: string | null;
}

export interface VerifyOTPResult {
  user: UserProfile;
  isNewUser: boolean;
}

export interface AuthState {
  user: UserProfile | null;
  isLoading: boolean;
}

export interface AuthService {
  sendOTP(phone: string): Promise<SendOTPResult>;

  verifyOTP(
    phone: string,
    otp: string,
    fullName?: string
  ): Promise<VerifyOTPResult>;

  getCurrentUser(): Promise<UserProfile | null>;

  updateProfile(
    updates: {
      fullName?: string;
      farmName?: string;
      location?: string;
    }
  ): Promise<UserProfile>;

  logout(): Promise<void>;

  onAuthStateChange(
    callback: (user: UserProfile | null) => void
  ): () => void;
}

/* -------------------------------------------------- */
/* CONFIGURATION */
/* -------------------------------------------------- */

const DEMO_OTP = '123456';

/* -------------------------------------------------- */
/* PHONE HELPERS */
/* -------------------------------------------------- */

function normalizePhone(phone: string): string {
  let cleaned = phone.replace(/[\s\-()]/g, '');

  if (!cleaned.startsWith('+')) {
    if (cleaned.startsWith('91') && cleaned.length === 12) {
      cleaned = '+' + cleaned;
    } else if (cleaned.length === 10) {
      cleaned = '+91' + cleaned;
    } else {
      cleaned = '+' + cleaned;
    }
  }

  return cleaned;
}

function validatePhone(phone: string): boolean {
  return /^\+\d{10,15}$/.test(normalizePhone(phone));
}

function validateName(name: string): boolean {
  return name.trim().length >= 2;
}

/* -------------------------------------------------- */
/* PROFILE */
/* -------------------------------------------------- */

async function fetchProfile(
  userId: string
): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, full_name, phone, farm_name, location, created_at'
    )
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('Profile fetch error:', error);

    throw new AuthError(
      'PROFILE_FETCH_FAILED',
      error.message
    );
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    fullName: data.full_name,
    phone: data.phone,
    farmName: data.farm_name,
    location: data.location,
    createdAt: data.created_at,
  };
}

/* -------------------------------------------------- */
/* CREATE PROFILE */
/* -------------------------------------------------- */

async function createProfile(
  userId: string,
  fullName: string,
  phone: string
): Promise<UserProfile> {
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: userId,
      full_name: fullName,
      phone,
    })
    .select(
      'id, full_name, phone, farm_name, location, created_at'
    )
    .single();

  if (error) {
    console.error('Profile creation error:', error);

    /*
     * If another request created the profile at
     * almost the same time, fetch it instead.
     */
    if (error.code === '23505') {
      const existingProfile = await fetchProfile(userId);

      if (existingProfile) {
        return existingProfile;
      }
    }

    throw new AuthError(
      'PROFILE_CREATE_FAILED',
      error.message
    );
  }

  return {
    id: data.id,
    fullName: data.full_name,
    phone: data.phone,
    farmName: data.farm_name,
    location: data.location,
    createdAt: data.created_at,
  };
}

/* -------------------------------------------------- */
/* GET AUTHENTICATED SUPABASE USER */
/* -------------------------------------------------- */

async function getAuthenticatedUser() {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    throw new AuthError(
      'NOT_AUTHENTICATED',
      error.message
    );
  }

  if (!session?.user) {
    return null;
  }

  return session.user;
}

/* -------------------------------------------------- */
/* AUTH SERVICE */
/* -------------------------------------------------- */

const supabaseAuthService: AuthService = {
  /* ---------------------------------------------- */
  /* SEND DEMO OTP */
  /* ---------------------------------------------- */

  async sendOTP(phone: string): Promise<SendOTPResult> {
    if (!validatePhone(phone)) {
      throw new AuthError(
        'INVALID_PHONE',
        'Please enter a valid mobile number.'
      );
    }

    const normalized = normalizePhone(phone);

    try {
      sessionStorage.setItem(
        'agrivision_pending_phone',
        normalized
      );

      /*
       * Check whether we already have a Supabase session.
       */
      const {
        data: { session },
      } = await supabase.auth.getSession();

      /*
       * For this hackathon/demo we use anonymous
       * Supabase authentication.
       */
      if (!session?.user) {
        const {
          data,
          error,
        } = await supabase.auth.signInAnonymously();

        if (error) {
          console.error(
            'Anonymous authentication error:',
            error
          );

          throw new AuthError(
            'OTP_SEND_FAILED',
            error.message
          );
        }

        if (!data.session?.user) {
          throw new AuthError(
            'NOT_AUTHENTICATED',
            'Could not create authentication session.'
          );
        }
      }

      return {
        messageId: 'demo-otp',
      };
    } catch (err) {
      if (err instanceof AuthError) {
        throw err;
      }

      console.error('sendOTP error:', err);

      throw new AuthError(
        'NETWORK_ERROR',
        'Network error. Please check your connection and try again.'
      );
    }
  },

  /* ---------------------------------------------- */
  /* VERIFY DEMO OTP */
  /* ---------------------------------------------- */

  async verifyOTP(
    phone: string,
    otp: string,
    fullName?: string
  ): Promise<VerifyOTPResult> {
    if (!otp || otp.length !== 6) {
      throw new AuthError(
        'OTP_VERIFY_FAILED',
        'Please enter the 6-digit code.'
      );
    }

    if (otp !== DEMO_OTP) {
      throw new AuthError(
        'OTP_VERIFY_FAILED',
        'Invalid code. For this demo, enter 123456.'
      );
    }

    const normalized = normalizePhone(phone);

    try {
      /*
       * Get the current Supabase session.
       */
      let authUser = await getAuthenticatedUser();

      /*
       * If the session disappeared, recreate the
       * anonymous session.
       */
      if (!authUser) {
        const {
          data,
          error,
        } = await supabase.auth.signInAnonymously();

        if (error) {
          throw new AuthError(
            'NOT_AUTHENTICATED',
            error.message
          );
        }

        if (!data.session?.user) {
          throw new AuthError(
            'NOT_AUTHENTICATED',
            'Authentication session could not be created.'
          );
        }

        authUser = data.session.user;
      }

      const userId = authUser.id;

      /*
       * Check whether this user already has a profile.
       */
      let profile = await fetchProfile(userId);

      let isNewUser = false;

      /*
       * Create profile for first-time user.
       */
      if (!profile) {
        isNewUser = true;

        const name =
          fullName?.trim() || 'Farmer';

        if (fullName && !validateName(fullName)) {
          throw new AuthError(
            'INVALID_NAME',
            'Please enter your full name (at least 2 characters).'
          );
        }

        profile = await createProfile(
          userId,
          name,
          normalized
        );
      }

      /*
       * Remove temporary phone information.
       */
      sessionStorage.removeItem(
        'agrivision_pending_phone'
      );

      /*
       * IMPORTANT:
       * Return the profile directly to AppContext.
       */
      return {
        user: profile,
        isNewUser,
      };
    } catch (err) {
      if (err instanceof AuthError) {
        throw err;
      }

      console.error(
        'OTP verification error:',
        err
      );

      throw new AuthError(
        'UNKNOWN',
        'Unable to complete login. Please try again.'
      );
    }
  },

  /* ---------------------------------------------- */
  /* GET CURRENT USER */
  /* ---------------------------------------------- */

  async getCurrentUser(): Promise<UserProfile | null> {
    try {
      const authUser =
        await getAuthenticatedUser();

      if (!authUser) {
        return null;
      }

      const profile =
        await fetchProfile(authUser.id);

      return profile;
    } catch (error) {
      console.error(
        'getCurrentUser error:',
        error
      );

      return null;
    }
  },

  /* ---------------------------------------------- */
  /* UPDATE PROFILE */
  /* ---------------------------------------------- */

  async updateProfile(
    updates: {
      fullName?: string;
      farmName?: string;
      location?: string;
    }
  ): Promise<UserProfile> {
    try {
      /*
       * Get the currently authenticated user.
       */
      const authUser =
        await getAuthenticatedUser();

      if (!authUser) {
        throw new AuthError(
          'NOT_AUTHENTICATED',
          'You must be logged in to update your profile.'
        );
      }

      /*
       * Prepare only the fields that were supplied.
       */
      const updateData: Record<string, string> = {};

      if (updates.fullName !== undefined) {
        const fullName =
          updates.fullName.trim();

        if (!validateName(fullName)) {
          throw new AuthError(
            'INVALID_NAME',
            'Please enter your full name (at least 2 characters).'
          );
        }

        updateData.full_name = fullName;
      }

      if (updates.farmName !== undefined) {
        updateData.farm_name =
          updates.farmName.trim();
      }

      if (updates.location !== undefined) {
        updateData.location =
          updates.location.trim();
      }

      /*
       * Make sure there is something to update.
       */
      if (Object.keys(updateData).length === 0) {
        const existingProfile =
          await fetchProfile(authUser.id);

        if (!existingProfile) {
          throw new AuthError(
            'PROFILE_FETCH_FAILED',
            'Profile could not be found.'
          );
        }

        return existingProfile;
      }

      /*
       * Update the logged-in user's profile.
       *
       * RLS should ensure that a user can only
       * update their own profile.
       */
      const { data, error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', authUser.id)
        .select(
          'id, full_name, phone, farm_name, location, created_at'
        )
        .single();

      if (error) {
        console.error(
          'Profile update error:',
          error
        );

        throw new AuthError(
          'PROFILE_FETCH_FAILED',
          error.message
        );
      }

      /*
       * Convert Supabase database format to
       * the application's UserProfile format.
       */
      return {
        id: data.id,
        fullName: data.full_name,
        phone: data.phone,
        farmName: data.farm_name,
        location: data.location,
        createdAt: data.created_at,
      };
    } catch (err) {
      if (err instanceof AuthError) {
        throw err;
      }

      console.error(
        'updateProfile error:',
        err
      );

      throw new AuthError(
        'UNKNOWN',
        'Unable to update your profile.'
      );
    }
  },

  /* ---------------------------------------------- */
  /* LOGOUT */
  /* ---------------------------------------------- */

  async logout(): Promise<void> {
    const { error } =
      await supabase.auth.signOut();

    if (error) {
      console.error(
        'Logout error:',
        error
      );

      throw error;
    }

    sessionStorage.removeItem(
      'agrivision_pending_phone'
    );
  },

  /* ---------------------------------------------- */
  /* AUTH STATE LISTENER */
  /* ---------------------------------------------- */

  onAuthStateChange(
    callback: (
      user: UserProfile | null
    ) => void
  ): () => void {
    const {
      data: subscription,
    } =
      supabase.auth.onAuthStateChange(
        (event, session) => {
          /*
           * Run asynchronously so Supabase's
           * auth callback is not blocked.
           */
          setTimeout(async () => {
            /*
             * ONLY an actual SIGNED_OUT event means
             * that the user should be logged out.
             */
            if (event === 'SIGNED_OUT') {
              callback(null);
              return;
            }

            /*
             * If there is no session, don't immediately
             * treat it as logout during initialization.
             */
            if (!session?.user) {
              return;
            }

            /*
             * Don't clear authentication just because
             * the profile isn't available yet.
             */
            try {
              const profile =
                await fetchProfile(
                  session.user.id
                );

              if (profile) {
                callback(profile);
              }
            } catch (error) {
              console.error(
                'Auth state profile error:',
                error
              );

              /*
               * IMPORTANT:
               * Do NOT callback(null) here.
               *
               * A temporary profile/database error
               * should not send the user back to
               * Sign Up.
               */
            }
          }, 0);
        }
      );

    return () => {
      subscription.subscription.unsubscribe();
    };
  },
};

export const authService: AuthService =
  supabaseAuthService;