-- Create user profiles table for JARVIS users
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  level INTEGER NOT NULL DEFAULT 1,
  xp INTEGER NOT NULL DEFAULT 0,
  max_xp INTEGER NOT NULL DEFAULT 100,
  streak_days INTEGER NOT NULL DEFAULT 0,
  total_study_hours DECIMAL NOT NULL DEFAULT 0,
  last_active_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
CREATE POLICY "Users can view their own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create diary entries table
CREATE TABLE public.diary_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('academic', 'personal', 'health', 'business')),
  mood TEXT,
  location TEXT,
  xp_gained INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for diary entries
ALTER TABLE public.diary_entries ENABLE ROW LEVEL SECURITY;

-- Create policies for diary entries
CREATE POLICY "Users can view their own diary entries" 
ON public.diary_entries 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own diary entries" 
ON public.diary_entries 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own diary entries" 
ON public.diary_entries 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own diary entries" 
ON public.diary_entries 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create progress tracking table
CREATE TABLE public.progress_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('quad_degree', 'gate_prep', 'exercise', 'business', 'chess', 'meditation')),
  subject TEXT,
  hours_logged DECIMAL NOT NULL DEFAULT 0,
  description TEXT,
  xp_reward INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  logged_date DATE NOT NULL DEFAULT CURRENT_DATE
);

-- Enable RLS for progress logs
ALTER TABLE public.progress_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for progress logs
CREATE POLICY "Users can view their own progress logs" 
ON public.progress_logs 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own progress logs" 
ON public.progress_logs 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress logs" 
ON public.progress_logs 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create voice interaction logs
CREATE TABLE public.voice_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transcript TEXT NOT NULL,
  ai_response TEXT,
  command_type TEXT,
  processed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for voice logs
ALTER TABLE public.voice_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for voice logs
CREATE POLICY "Users can view their own voice logs" 
ON public.voice_logs 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own voice logs" 
ON public.voice_logs 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Create function to calculate XP and level progression
CREATE OR REPLACE FUNCTION public.add_xp_and_check_level_up(
  user_uuid UUID,
  xp_to_add INTEGER
)
RETURNS TABLE (
  new_level INTEGER,
  new_xp INTEGER,
  level_up BOOLEAN
) AS $$
DECLARE
  current_level INTEGER;
  current_xp INTEGER;
  current_max_xp INTEGER;
  new_total_xp INTEGER;
  calculated_level INTEGER;
  calculated_max_xp INTEGER;
  did_level_up BOOLEAN := FALSE;
BEGIN
  -- Get current user stats
  SELECT level, xp, max_xp INTO current_level, current_xp, current_max_xp
  FROM public.profiles 
  WHERE user_id = user_uuid;
  
  -- Calculate new XP total
  new_total_xp := current_xp + xp_to_add;
  calculated_level := current_level;
  calculated_max_xp := current_max_xp;
  
  -- Check for level ups
  WHILE new_total_xp >= calculated_max_xp LOOP
    new_total_xp := new_total_xp - calculated_max_xp;
    calculated_level := calculated_level + 1;
    did_level_up := TRUE;
    
    -- Calculate new max XP for next level
    IF calculated_level <= 5 THEN
      calculated_max_xp := 100;
    ELSIF calculated_level <= 10 THEN
      calculated_max_xp := 150;
    ELSIF calculated_level <= 20 THEN
      calculated_max_xp := 200;
    ELSE
      calculated_max_xp := 250 + ((calculated_level - 20) * 25);
    END IF;
  END LOOP;
  
  -- Update user profile
  UPDATE public.profiles 
  SET 
    level = calculated_level,
    xp = new_total_xp,
    max_xp = calculated_max_xp,
    updated_at = now()
  WHERE user_id = user_uuid;
  
  -- Return results
  RETURN QUERY SELECT calculated_level, new_total_xp, did_level_up;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;