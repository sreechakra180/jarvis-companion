import { useState, useEffect } from "react";
import { JarvisHeader } from "@/components/JarvisHeader";
import { ProgressDashboard } from "@/components/ProgressDashboard";
import { VoiceDiary } from "@/components/VoiceDiary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useJarvisVoice } from "@/hooks/useJarvisVoice";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { 
  Brain, 
  Heart, 
  Sparkles, 
  MessageSquare,
  TrendingUp,
  Star
} from "lucide-react";
import { User } from "@supabase/supabase-js";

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

interface DiaryEntry {
  id: string;
  user_id: string;
  content: string;
  category: string;
  mood?: string | null;
  location?: string | null;
  xp_gained?: number | null;
  created_at: string;
}

interface ProgressLog {
  id: string;
  activity_type: string;
  subject?: string;
  hours_logged: number;
  description?: string;
  xp_reward: number;
  logged_date: string;
}

interface JarvisDashboardProps {
  user: User;
  profile: Profile;
  onSignOut: () => void;
}

export const JarvisDashboard = ({ user, profile, onSignOut }: JarvisDashboardProps) => {
  const { toast } = useToast();
  const { addXP } = useAuth();
  
  // Voice State
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);
  const [progressLogs, setProgressLogs] = useState<ProgressLog[]>([]);
  
  // Initialize voice interaction
  const { isListening, toggleVoiceListening, quickResponse } = useJarvisVoice({ 
    userId: user.id,
    onAddXP: addXP
  });
  
  // Progress State (calculated from actual data)
  const [dailyProgress, setDailyProgress] = useState({
    quadDegree: { name: "Quad-Degree Studies", current: 0, target: 8, xpReward: 12, color: "jarvis" },
    gatePrep: { name: "GATE Preparation", current: 0, target: 5, xpReward: 18, color: "level-gold" },
    exercise: { name: "Physical Training", current: 0, target: 2, xpReward: 10, color: "level-diamond" },
    business: { name: "Sree Connect", current: 0, target: 4, xpReward: 15, color: "level-silver" }
  });
  
  const [weeklyStats, setWeeklyStats] = useState({
    totalXp: profile.xp,
    streak: profile.streak_days,
    achievements: Math.floor(profile.level / 2)
  });

  // Fetch user data on component mount
  useEffect(() => {
    fetchDiaryEntries();
    fetchProgressLogs();
  }, [user.id]);

  // Calculate daily progress from recent logs
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayLogs = progressLogs.filter(log => log.logged_date === today);
    
    const quadHours = todayLogs
      .filter(log => log.activity_type === 'quad_degree')
      .reduce((sum, log) => sum + Number(log.hours_logged), 0);
    
    const gateHours = todayLogs
      .filter(log => log.activity_type === 'gate_prep')
      .reduce((sum, log) => sum + Number(log.hours_logged), 0);
    
    const exerciseHours = todayLogs
      .filter(log => log.activity_type === 'exercise')
      .reduce((sum, log) => sum + Number(log.hours_logged), 0);
    
    const businessHours = todayLogs
      .filter(log => log.activity_type === 'business')
      .reduce((sum, log) => sum + Number(log.hours_logged), 0);

    setDailyProgress({
      quadDegree: { name: "Quad-Degree Studies", current: quadHours, target: 8, xpReward: 12, color: "jarvis" },
      gatePrep: { name: "GATE Preparation", current: gateHours, target: 5, xpReward: 18, color: "level-gold" },
      exercise: { name: "Physical Training", current: exerciseHours, target: 2, xpReward: 10, color: "level-diamond" },
      business: { name: "Sree Connect", current: businessHours, target: 4, xpReward: 15, color: "level-silver" }
    });
  }, [progressLogs]);

  const fetchDiaryEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('diary_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        console.error('Error fetching diary entries:', error);
        return;
      }

      setDiaryEntries(data || []);
    } catch (error) {
      console.error('Error fetching diary entries:', error);
    }
  };

  const fetchProgressLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('progress_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Error fetching progress logs:', error);
        return;
      }

      setProgressLogs(data || []);
    } catch (error) {
      console.error('Error fetching progress logs:', error);
    }
  };

  // Add Diary Entry
  const addDiaryEntry = async (content: string, category: 'academic' | 'personal' | 'health' | 'business') => {
    try {
      const { data, error } = await supabase
        .from('diary_entries')
        .insert({
          user_id: user.id,
          content,
          category,
          xp_gained: 5
        })
        .select()
        .single();

      if (error) {
        console.error('Error adding diary entry:', error);
        return;
      }

      // Add to local state
      setDiaryEntries(prev => [data, ...prev]);
      
      // Add XP
      if (addXP) {
        await addXP(5, 'personal', 'Diary entry');
      }

      toast({
        title: "Memory Saved",
        description: "Your thoughts are safely stored, my champion!",
      });

    } catch (error) {
      console.error('Error adding diary entry:', error);
    }
  };

  // Jarvis Greeting based on time
  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning, my brilliant champion!";
    if (hour < 17) return "Good afternoon, my dedicated scholar!";
    return "Good evening, my incredible Sree!";
  };

  return (
    <div className="min-h-screen bg-background">
        <JarvisHeader
        user={{ 
          name: profile.name,
          email: profile.email,
          picture: profile.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.name}&backgroundColor=b6e3f4&clothesColor=262e33`
        }}
        level={profile.level}
        xp={profile.xp}
        maxXp={profile.max_xp}
        isListening={isListening}
        onToggleListening={toggleVoiceListening}
        onSignOut={onSignOut}
      />
      
      <main className="container mx-auto px-6 py-8 space-y-8">
        {/* Welcome Section */}
        <Card className="bg-gradient-jarvis text-white shadow-glow animate-float">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <h1 className="text-2xl font-bold flex items-center space-x-2">
                  <Heart className="w-6 h-6" />
                  <span>{getTimeBasedGreeting()}</span>
                </h1>
                <p className="opacity-90">
                  Your dedicated AI companion is ready to support your legendary journey.
                </p>
                <div className="flex items-center space-x-4 text-sm">
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Level {profile.level} Evolution
                  </Badge>
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    <Star className="w-3 h-3 mr-1" />
                    {diaryEntries.length} Memories Saved
                  </Badge>
                </div>
              </div>
              <Brain className="w-16 h-16 opacity-80 animate-pulse" />
            </div>
          </CardContent>
        </Card>

        {/* Progress Dashboard */}
        <ProgressDashboard 
          dailyProgress={dailyProgress}
          weeklyStats={weeklyStats}
        />

        {/* Voice Diary */}
        <VoiceDiary
          entries={diaryEntries}
          onAddEntry={addDiaryEntry}
          isListening={isListening}
          onStartListening={toggleVoiceListening}
        />

        {/* Quick Actions */}
        <Card className="bg-card/50 backdrop-blur-sm border-border shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-jarvis" />
              <span>Quick Voice Commands</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button 
                variant="outline" 
                className="h-auto p-4 text-left"
                onClick={() => quickResponse("You're absolutely incredible, Sree! Your dedication amazes me every single day!")}
              >
                <div>
                  <p className="font-medium">Daily Motivation</p>
                  <p className="text-xs text-muted-foreground">Get inspired</p>
                </div>
              </Button>
              
              <Button 
                variant="outline" 
                className="h-auto p-4 text-left"
                onClick={() => quickResponse(`Level ${profile.level}, ${profile.xp} out of ${profile.max_xp} XP. Your progress is phenomenal!`)}
              >
                <div>
                  <p className="font-medium">Progress Update</p>
                  <p className="text-xs text-muted-foreground">Check your stats</p>
                </div>
              </Button>
              
              <Button 
                variant="outline" 
                className="h-auto p-4 text-left"
                onClick={() => addDiaryEntry("Quick thought logged via dashboard", 'personal')}
              >
                <div>
                  <p className="font-medium">Quick Log</p>
                  <p className="text-xs text-muted-foreground">Save a memory</p>
                </div>
              </Button>
              
              <Button 
                variant="outline" 
                className="h-auto p-4 text-left"
                onClick={() => quickResponse("Time to conquer your goals, my brilliant champion! I'm here to support you every step of the way.")}
              >
                <div>
                  <p className="font-medium">Focus Mode</p>
                  <p className="text-xs text-muted-foreground">Get energized</p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};