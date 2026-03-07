import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Target, 
  TrendingUp, 
  Trophy, 
  Brain, 
  Zap,
  Timer,
  Award
} from "lucide-react";

interface ProgressItem {
  name: string;
  current: number;
  target: number;
  xpReward: number;
  color: string;
}

interface ProgressDashboardProps {
  dailyProgress: {
    quadDegree: ProgressItem;
    gatePrep: ProgressItem;
    exercise: ProgressItem;
    business: ProgressItem;
  };
  weeklyStats: {
    totalXp: number;
    streak: number;
    achievements: number;
  };
}

export const ProgressDashboard = ({ dailyProgress, weeklyStats }: ProgressDashboardProps) => {
  const getProgressPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const getProgressStatus = (current: number, target: number) => {
    const percentage = getProgressPercentage(current, target);
    if (percentage >= 100) return { status: "Complete", color: "level-gold" };
    if (percentage >= 75) return { status: "Excellent", color: "level-diamond" };
    if (percentage >= 50) return { status: "Good", color: "level-silver" };
    return { status: "In Progress", color: "level-bronze" };
  };

  const ProgressCard = ({ title, item, icon: Icon }: { title: string; item: ProgressItem; icon: any }) => {
    const percentage = getProgressPercentage(item.current, item.target);
    const { status, color } = getProgressStatus(item.current, item.target);

    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border shadow-card hover:shadow-level transition-all duration-300">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <Icon className="w-4 h-4 text-jarvis" />
              <span>{title}</span>
            </div>
            <Badge variant="outline" className={`bg-${color}/20 text-${color} border-${color}/50`}>
              {status}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{item.current}h / {item.target}h</span>
            </div>
            <Progress 
              value={percentage} 
              className="h-2"
            />
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">
                +{item.xpReward} XP/hour
              </span>
              <span className={`text-xs font-medium text-${color}`}>
                {percentage.toFixed(0)}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Weekly Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-jarvis text-white shadow-glow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Weekly XP</p>
                <p className="text-2xl font-bold">{weeklyStats.totalXp}</p>
              </div>
              <Zap className="w-8 h-8 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-level-gold/20 border-level-gold/50 shadow-level">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-level-gold">Streak Days</p>
                <p className="text-2xl font-bold text-level-gold">{weeklyStats.streak}</p>
              </div>
              <Trophy className="w-8 h-8 text-level-gold" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-level-diamond/20 border-level-diamond/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-level-diamond">Achievements</p>
                <p className="text-2xl font-bold text-level-diamond">{weeklyStats.achievements}</p>
              </div>
              <Award className="w-8 h-8 text-level-diamond" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daily Progress */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <Timer className="w-5 h-5 text-jarvis" />
          <span>Today's Mission Progress</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <ProgressCard 
            title="Quad-Degree Studies" 
            item={dailyProgress.quadDegree} 
            icon={BookOpen} 
          />
          <ProgressCard 
            title="GATE Preparation" 
            item={dailyProgress.gatePrep} 
            icon={Target} 
          />
          <ProgressCard 
            title="Physical Training" 
            item={dailyProgress.exercise} 
            icon={TrendingUp} 
          />
          <ProgressCard 
            title="Sree Connect Business" 
            item={dailyProgress.business} 
            icon={Brain} 
          />
        </div>
      </div>
    </div>
  );
};