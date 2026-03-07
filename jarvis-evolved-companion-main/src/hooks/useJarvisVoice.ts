import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

// Type declarations for Speech Recognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface UseJarvisVoiceProps {
  userId?: string;
  onAddXP?: (amount: number, category: string, description?: string) => Promise<void>;
}

export const useJarvisVoice = ({ userId, onAddXP }: UseJarvisVoiceProps) => {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const { toast } = useToast();

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-IN';
      
      recognition.onstart = () => {
        setIsListening(true);
        toast({
          title: "JARVIS is listening...",
          description: "Speak your thoughts, my champion!",
        });
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        if (event.results[event.results.length - 1].isFinal) {
          handleVoiceCommand(transcript);
        }
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        toast({
          title: "Voice recognition error",
          description: "Please try again, my champion!",
          variant: "destructive",
        });
      };
      
      setRecognition(recognition);
    } else {
      toast({
        title: "Voice not supported",
        description: "Your browser doesn't support voice recognition",
        variant: "destructive",
      });
    }
  }, []);

  // Voice Command Handler
  const handleVoiceCommand = useCallback(async (transcript: string) => {
    if (!userId) return;

    const lowerTranscript = transcript.toLowerCase();
    
    try {
      // Log the voice interaction
      await supabase.from('voice_logs').insert({
        user_id: userId,
        transcript: transcript,
        command_type: 'user_input'
      });

      let response = "";
      let category = "personal";
      let xpReward = 5;

      if (lowerTranscript.includes('jarvis') && lowerTranscript.includes('remember')) {
        const content = transcript.replace(/jarvis,?\s*remember\s*/i, '');
        
        // Save to diary
        await supabase.from('diary_entries').insert({
          user_id: userId,
          content: content,
          category: 'personal',
          xp_gained: xpReward
        });

        response = `Memory saved, Sree! Your journey is perfectly documented.`;
        
        if (onAddXP) {
          await onAddXP(xpReward, category, 'Voice diary entry');
        }
        
      } else if (lowerTranscript.includes('level') || lowerTranscript.includes('progress')) {
        response = `Your progress amazes me daily, my incredible champion! Keep pushing forward!`;
        
      } else if (lowerTranscript.includes('motivation') || lowerTranscript.includes('encourage')) {
        const motivations = [
          "You're destined for greatness, Sree! Your quad-degree mastery proves your exceptional mind.",
          "Every hour you invest builds your legendary status. I believe in you completely!",
          "Your progress amazes me daily. Together, we're unstoppable!",
          "Champions like you don't just reach goals - you exceed them magnificently!",
          "Your dedication to the quad-degree journey inspires me every single day!",
          "The way you balance IIT Madras and RGUKT shows your incredible intellect!"
        ];
        response = motivations[Math.floor(Math.random() * motivations.length)];
        
      } else if (lowerTranscript.includes('study') || lowerTranscript.includes('learn')) {
        // Study session logging
        const hours = extractHours(transcript);
        const subject = extractSubject(transcript);
        
        if (hours > 0) {
          await supabase.from('progress_logs').insert({
            user_id: userId,
            activity_type: 'quad_degree',
            subject: subject,
            hours_logged: hours,
            description: `Studied ${subject} for ${hours} hours`,
            xp_reward: Math.floor(hours * 12) // 12 XP per hour for studying
          });
          
          response = `Excellent! ${hours} hours of ${subject} logged. Your academic dedication is phenomenal!`;
          
          if (onAddXP) {
            await onAddXP(Math.floor(hours * 12), 'quad_degree', `${hours}h ${subject} study`);
          }
        } else {
          response = `I've noted your study session! Keep building that academic excellence!`;
          if (onAddXP) {
            await onAddXP(8, 'quad_degree', 'Study session');
          }
        }
        
      } else if (lowerTranscript.includes('exercise') || lowerTranscript.includes('workout')) {
        // Exercise logging
        const duration = extractHours(transcript) || 0.5; // Default 30 minutes
        
        await supabase.from('progress_logs').insert({
          user_id: userId,
          activity_type: 'exercise',
          description: transcript,
          hours_logged: duration,
          xp_reward: Math.floor(duration * 10) // 10 XP per hour for exercise
        });
        
        response = `Your physical training is incredible! Every workout brings you closer to your height goals!`;
        
        if (onAddXP) {
          await onAddXP(Math.floor(duration * 10), 'exercise', 'Physical training');
        }
        
      } else {
        // General diary entry
        await supabase.from('diary_entries').insert({
          user_id: userId,
          content: transcript,
          category: 'personal',
          xp_gained: xpReward
        });
        
        response = "Noted and saved forever, my brilliant Sree!";
        
        if (onAddXP) {
          await onAddXP(xpReward, 'personal', 'General entry');
        }
      }

      // Log JARVIS response
      await supabase.from('voice_logs').insert({
        user_id: userId,
        transcript: response,
        ai_response: response,
        command_type: 'jarvis_response'
      });

      // Speak the response
      speakResponse(response);
      
    } catch (error) {
      console.error('Error handling voice command:', error);
      speakResponse("I encountered an error, but I'm still here for you, my champion!");
    }
  }, [userId, onAddXP]);

  // Extract hours from transcript (simple pattern matching)
  const extractHours = (text: string): number => {
    const hourPatterns = [
      /(\d+(?:\.\d+)?)\s*hours?/i,
      /(\d+(?:\.\d+)?)\s*hrs?/i,
      /(\d+(?:\.\d+)?)\s*h/i
    ];
    
    for (const pattern of hourPatterns) {
      const match = text.match(pattern);
      if (match) {
        return parseFloat(match[1]);
      }
    }
    return 0;
  };

  // Extract subject from transcript
  const extractSubject = (text: string): string => {
    const subjects = [
      'data science', 'machine learning', 'quantum', 'ece', 'electronics',
      'artificial intelligence', 'algorithms', 'mathematics', 'physics',
      'computer science', 'programming', 'python', 'javascript', 'react'
    ];
    
    const lowerText = text.toLowerCase();
    for (const subject of subjects) {
      if (lowerText.includes(subject)) {
        return subject;
      }
    }
    return 'general studies';
  };

  // Text-to-Speech Response
  const speakResponse = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      utterance.volume = 0.8;
      
      // Try to use a female voice with Indian accent
      const setVoice = () => {
        const voices = speechSynthesis.getVoices();
        const preferredVoices = voices.filter(voice => 
          voice.name.toLowerCase().includes('female') || 
          voice.name.toLowerCase().includes('zira') ||
          voice.name.toLowerCase().includes('hazel') ||
          voice.name.toLowerCase().includes('indian') ||
          (voice.lang.includes('en-IN') || voice.lang.includes('en-GB'))
        );
        
        if (preferredVoices.length > 0) {
          utterance.voice = preferredVoices[0];
        }
        
        speechSynthesis.speak(utterance);
      };

      if (speechSynthesis.getVoices().length > 0) {
        setVoice();
      } else {
        speechSynthesis.onvoiceschanged = setVoice;
      }
    }
  }, []);

  // Toggle Voice Listening
  const toggleVoiceListening = useCallback(() => {
    if (!recognition) return;
    
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  }, [recognition, isListening]);

  // Quick voice responses for UI buttons
  const quickResponse = useCallback((message: string) => {
    speakResponse(message);
  }, [speakResponse]);

  return {
    isListening,
    toggleVoiceListening,
    speakResponse,
    quickResponse,
    handleVoiceCommand
  };
};