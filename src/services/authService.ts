import { supabase } from '@/lib/supabase';
import type { UserProfile } from '@/types';

export type AuthErrorCode =
  | 'INVALID_EMAIL'
  | 'INVALID_PASSWORD'
  | 'INVALID_NAME'
  | 'SIGNUP_FAILED'
  | 'SIGNIN_FAILED'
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

export interface AuthState {
  user: UserProfile | null;
  isLoading: boolean;
}

export interface AuthService {
  signUp(email: string, password: string, fullName: string): Promise<UserProfile>;

  signIn(email: string, password: string): Promise<UserProfile>;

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
/* VALIDATION HELPERS                                  */
/* -------------------------------------------------- */

const MIN_PASSWORD_LENGTH = 6;

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validatePassword(password: string): boolean {
  return password.length >= MIN_PASSWORD_LENGTH;
}

function validateName(name: string): boolean {
  return name.trim().length >= 2;
}

/* -------------------------------------------------- */
/* PROFILE                                             */
/* -------------------------------------------------- */

async function fetchProfile(
  userId: string
): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, full_name, phone, email, farm_name, location, created_at'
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
/* CREATE PROFILE                                      */
/* -------------------------------------------------- */

async function createProfile(
  userId: string,
  fullName: string,
  email: string
): Promise<UserProfile> {
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: userId,
      full_name: fullName,
      email,
    })
    .select(
      'id, full_name, phone, email, farm_name, location, created_at'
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
/* GET AUTHENTICATED SUPABASE USER                     */
/* -------------------------------------------------- */

async function getAuthenticatedUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw new AuthError(
      'NOT_AUTHENTICATED',
      error.message
    );
  }

  return user;
}

function toAuthError(err: unknown, fallbackCode: AuthErrorCode, fallbackMessage: string): AuthError {
  if (err instanceof AuthError) {
    return err;
  }

  if (err && typeof err === 'object' && 'message' in err) {
    const message = String((err as { message?: unknown }).message || '');
    if (message.toLowerCase().includes('already registered') ||
        message.toLowerCase().includes('already exists')) {
      return new AuthError(
        'SIGNUP_FAILED',
        'An account with this email already exists. Please sign in.'
      );
    }
    if (message.toLowerCase().includes('invalid login credentials')) {
      return new AuthError(
        'SIGNIN_FAILED',
        'Wrong email or password. Please try again.'
      );
    }
    return new AuthError(fallbackCode, message || fallbackMessage);
  }

  return new AuthError(fallbackCode, fallbackMessage);
}

/* -------------------------------------------------- */
/* AUTH SERVICE                                        */
/* -------------------------------------------------- */

const supabaseAuthService: AuthService = {
  /* ---------------------------------------------- */
  /* REGISTER WITH EMAIL + PASSWORD                  */
  /* ---------------------------------------------- */

  async signUp(
    email: string,
    password: string,
    fullName: string
  ): Promise<UserProfile> {
    if (!validateEmail(email)) {
      throw new AuthError('INVALID_EMAIL', 'Please enter a valid email address.');
    }

    if (!validatePassword(password)) {
      throw new AuthError(
        'INVALID_PASSWORD',
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
      );
    }

    if (!validateName(fullName)) {
      throw new AuthError('INVALID_NAME', 'Please enter your full name (at least 2 characters).');
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        throw toAuthError(error, 'SIGNUP_FAILED', 'Unable to create your account. Please try again.');
      }

      return await createProfile(data.user.id, fullName.trim(), email.trim());
    } catch (err) {
      throw toAuthError(err, 'UNKNOWN', 'Unable to create your account. Please try again.');
    }
  },

  /* ---------------------------------------------- */
  /* SIGN IN WITH EMAIL + PASSWORD                   */
  /* ---------------------------------------------- */

  async signIn(email: string, password: string): Promise<UserProfile> {
    if (!validateEmail(email)) {
      throw new AuthError('INVALID_EMAIL', 'Please enter a valid email address.');
    }

    if (!password) {
      throw new AuthError('INVALID_PASSWORD', 'Please enter your password.');
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        throw toAuthError(error, 'SIGNIN_FAILED', 'Wrong email or password. Please try again.');
      }

      const profile = await fetchProfile(data.user.id);

      if (!profile) {
        return await createProfile(data.user.id, email.split('@')[0], email.trim());
      }

      return profile;
    } catch (err) {
      throw toAuthError(err, 'UNKNOWN', 'Unable to sign in. Please try again.');
    }
  },

  /* ---------------------------------------------- */
  /* GET CURRENT USER                                */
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
  /* UPDATE PROFILE                                  */
  /* ---------------------------------------------- */

  async updateProfile(
    updates: {
      fullName?: string;
      farmName?: string;
      location?: string;
    }
  ): Promise<UserProfile> {
    try {
      const authUser =
        await getAuthenticatedUser();

      if (!authUser) {
        throw new AuthError(
          'NOT_AUTHENTICATED',
          'You must be logged in to update your profile.'
        );
      }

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

      const { data, error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', authUser.id)
        .select(
          'id, full_name, phone, email, farm_name, location, created_at'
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
  /* LOGOUT                                          */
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
  },

  /* ---------------------------------------------- */
  /* AUTH STATE LISTENER                             */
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
          setTimeout(async () => {
            if (event === 'SIGNED_OUT') {
              callback(null);
              return;
            }

            if (!session?.user) {
              return;
            }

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
