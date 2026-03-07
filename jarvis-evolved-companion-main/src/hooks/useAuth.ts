import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';
import { useToast } from '@/hooks/use-toast';

interface Profile {
  id: string;
  user_id: string;
  email: string;
  name: string;
  avatar_url?: string;
  level: number;
  xp: number;
  max_xp: number;
  streak_days: number;
  total_study_hours: number;
  last_active_date: string;
  created_at: string;
  updated_at: string;
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Defer profile fetch to prevent recursion
          setTimeout(() => {
            fetchUserProfile(session.user.id);
          }, 0);
        } else {
          setProfile(null);
        }
        
        setLoading(false);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchUserProfile(session.user.id);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        return;
      }

      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        }
      });

      if (error) {
        toast({
          title: "Authentication Failed",
          description: error.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error signing in:', error);
      toast({
        title: "Authentication Failed",
        description: "Unable to sign in with Google",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setProfile(null);
      
      toast({
        title: "Signed out securely",
        description: "Your data remains protected. Come back soon, champion!",
      });
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const addXP = async (xpAmount: number, category: string, description?: string) => {
    if (!user || !profile) return;

    try {
      // Call the database function to add XP and check for level up
      const { data, error } = await supabase.rpc('add_xp_and_check_level_up', {
        user_uuid: user.id,
        xp_to_add: xpAmount
      });

      if (error) {
        console.error('Error adding XP:', error);
        return;
      }

      const result = data[0];
      
      // Update local profile state
      setProfile(prev => prev ? {
        ...prev,
        level: result.new_level,
        xp: result.new_xp,
        max_xp: result.new_level <= 5 ? 100 : result.new_level <= 10 ? 150 : result.new_level <= 20 ? 200 : 250 + ((result.new_level - 20) * 25)
      } : null);

      // Show level up celebration if leveled up
      if (result.level_up) {
        toast({
          title: "🎉 LEVEL UP!",
          description: `Congratulations! You've reached Level ${result.new_level}!`,
        });
      }

      // Log the XP gain
      await supabase.from('progress_logs').insert({
        user_id: user.id,
        activity_type: category,
        description: description,
        xp_reward: xpAmount,
        hours_logged: 0
      });

    } catch (error) {
      console.error('Error adding XP:', error);
    }
  };

  return {
    user,
    session,
    profile,
    loading,
    signInWithGoogle,
    signOut,
    addXP,
    refetchProfile: () => user ? fetchUserProfile(user.id) : null
  };
};