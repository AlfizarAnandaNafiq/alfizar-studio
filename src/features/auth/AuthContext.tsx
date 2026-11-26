import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, assertSupabaseConfigured } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/config/env';
import type { AdminRole, AdminUser, Profile } from '@/types/database';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  adminUser: AdminUser | null;
  adminRole: AdminRole | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (payload: {
    email: string;
    password: string;
    full_name: string;
    phone: string;
    company_name?: string;
  }) => Promise<{ requiresEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchUserRecords = useCallback(async (userId: string) => {
    const [profileRes, adminRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase
        .from('admin_users')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .maybeSingle(),
    ]);

    setProfile((profileRes.data as Profile | null) ?? null);
    setAdminUser((adminRes.data as AdminUser | null) ?? null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user?.id || !isSupabaseConfigured) return;
    await fetchUserRecords(user.id);
  }, [user?.id, fetchUserRecords]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data: { session: currentSession } }) => {
        if (!mounted) return;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        if (currentSession?.user?.id) {
          await fetchUserRecords(currentSession.user.id);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user?.id) {
        void fetchUserRecords(nextSession.user.id);
      } else {
        setProfile(null);
        setAdminUser(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchUserRecords]);

  const signIn = async (email: string, password: string) => {
    assertSupabaseConfigured();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    if (data.user?.id) {
      await fetchUserRecords(data.user.id);
    }
  };

  const signUp = async (payload: {
    email: string;
    password: string;
    full_name: string;
    phone: string;
    company_name?: string;
  }) => {
    assertSupabaseConfigured();
    const { data, error } = await supabase.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: {
        data: {
          full_name: payload.full_name,
          phone: payload.phone,
          company_name: payload.company_name || '',
        },
      },
    });
    if (error) throw new Error(error.message);
    if (data.session?.user?.id) {
      await fetchUserRecords(data.session.user.id);
    }
    return { requiresEmailConfirmation: !data.session };
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setProfile(null);
    setAdminUser(null);
  };

  const adminRole = adminUser?.is_active ? adminUser.role : null;

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        adminUser,
        adminRole,
        isAdmin: Boolean(adminRole),
        isSuperAdmin: adminRole === 'super_admin',
        loading,
        signIn,
        signUp,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
