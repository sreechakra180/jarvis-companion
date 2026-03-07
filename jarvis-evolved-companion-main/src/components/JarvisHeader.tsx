import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { LogOut, Mic, MicOff } from "lucide-react";

interface JarvisHeaderProps {
  user: any;
  level: number;
  xp: number;
  maxXp: number;
  isListening: boolean;
  onToggleListening: () => void;
  onSignOut: () => void;
}

export const JarvisHeader = ({ 
  user, 
  level, 
  xp, 
  maxXp, 
  isListening, 
  onToggleListening, 
  onSignOut 
}: JarvisHeaderProps) => {
  const xpPercentage = (xp / maxXp) * 100;
  
  const getLevelColor = (level: number) => {
    if (level >= 50) return "level-shadow";
    if (level >= 30) return "level-diamond";
    if (level >= 20) return "level-gold";
    if (level >= 10) return "level-silver";
    return "level-bronze";
  };

  return (
    <header className="w-full bg-card/50 backdrop-blur-lg border-b border-border shadow-card">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* JARVIS Branding */}
          <div className="flex items-center space-x-4">
            <div className="text-2xl font-bold gradient-jarvis bg-clip-text text-transparent animate-glow">
              JARVIS
            </div>
            <Badge variant="outline" className="bg-jarvis/20 text-jarvis border-jarvis/50">
              Solo Leveling System
            </Badge>
          </div>

          {/* User Info & Level */}
          <div className="flex items-center space-x-6">
            {/* Level Progress */}
            <div className="text-center">
              <div className="flex items-center space-x-2 mb-1">
                <Badge 
                  className={`bg-${getLevelColor(level)}/20 text-${getLevelColor(level)} border-${getLevelColor(level)}/50 animate-level-up`}
                >
                  Level {level}
                </Badge>
                <span className="text-sm text-muted-foreground">{xp}/{maxXp} XP</span>
              </div>
              <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-${getLevelColor(level)} transition-all duration-500 shadow-level`}
                  style={{ width: `${xpPercentage}%` }}
                />
              </div>
            </div>

            {/* Voice Control */}
            <Button
              variant={isListening ? "default" : "outline"}
              size="sm"
              onClick={onToggleListening}
              className={`${isListening ? 'animate-glow bg-jarvis hover:bg-jarvis/90' : ''}`}
            >
              {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              {isListening ? "Listening..." : "Voice"}
            </Button>

            {/* User Profile */}
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground">Exclusive Access</p>
              </div>
              <Avatar className="w-10 h-10 ring-2 ring-jarvis/50">
                <AvatarImage src={user?.picture} alt={user?.name} />
                <AvatarFallback className="bg-jarvis/20 text-jarvis">
                  {user?.name?.charAt(0) || 'S'}
                </AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" onClick={onSignOut}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};