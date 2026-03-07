import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Mic, 
  Save, 
  Calendar, 
  Search, 
  BookMarked,
  Clock,
  Tag
} from "lucide-react";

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

interface VoiceDiaryProps {
  entries: DiaryEntry[];
  onAddEntry: (content: string, category: 'academic' | 'personal' | 'health' | 'business') => void;
  isListening: boolean;
  onStartListening: () => void;
}

export const VoiceDiary = ({ entries, onAddEntry, isListening, onStartListening }: VoiceDiaryProps) => {
  const [newEntry, setNewEntry] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("personal");

  const categories = [
    { value: "academic", label: "Academic", color: "jarvis" },
    { value: "personal", label: "Personal", color: "level-gold" },
    { value: "health", label: "Health", color: "level-diamond" },
    { value: "business", label: "Business", color: "level-silver" }
  ];

  const handleSaveEntry = () => {
    if (newEntry.trim()) {
      onAddEntry(newEntry, selectedCategory as 'academic' | 'personal' | 'health' | 'business');
      setNewEntry("");
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const getCategoryBadge = (category: string) => {
    const cat = categories.find(c => c.value === category);
    return (
      <Badge 
        variant="outline" 
        className={`bg-${cat?.color}/20 text-${cat?.color} border-${cat?.color}/50`}
      >
        {cat?.label}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Voice Input Section */}
      <Card className="bg-card/50 backdrop-blur-sm border-border shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BookMarked className="w-5 h-5 text-jarvis" />
            <span>Voice Diary - Perfect Memory</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Category Selection */}
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category.value}
                variant={selectedCategory === category.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.value)}
                className={selectedCategory === category.value ? `bg-${category.color} hover:bg-${category.color}/90` : ''}
              >
                <Tag className="w-3 h-3 mr-1" />
                {category.label}
              </Button>
            ))}
          </div>

          {/* Text Input */}
          <Textarea
            placeholder="JARVIS, remember that today I..."
            value={newEntry}
            onChange={(e) => setNewEntry(e.target.value)}
            className="min-h-[100px] bg-input/50 border-border focus:border-jarvis"
          />

          {/* Action Buttons */}
          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              onClick={onStartListening}
              disabled={isListening}
              className={`${isListening ? 'animate-glow bg-jarvis/20 border-jarvis' : ''}`}
            >
              <Mic className="w-4 h-4 mr-2" />
              {isListening ? "Listening..." : "Voice Input"}
            </Button>

            <Button
              onClick={handleSaveEntry}
              disabled={!newEntry.trim()}
              className="bg-jarvis hover:bg-jarvis/90"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Memory
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Entries */}
      <Card className="bg-card/50 backdrop-blur-sm border-border shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-jarvis" />
              <span>Today's Memories</span>
            </div>
            <Badge variant="outline" className="bg-jarvis/20 text-jarvis border-jarvis/50">
              {entries.length} entries
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {entries.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BookMarked className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No memories recorded yet.</p>
                <p className="text-sm">Start your journey with JARVIS!</p>
              </div>
            ) : (
              entries.map((entry) => (
                <div 
                  key={entry.id} 
                  className="p-4 bg-muted/30 rounded-lg border border-border hover:border-jarvis/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {getCategoryBadge(entry.category)}
                      <span className="text-xs text-muted-foreground flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatTime(new Date(entry.created_at))}
                      </span>
                    </div>
                    {entry.xp_gained && (
                      <Badge variant="outline" className="bg-level-gold/20 text-level-gold border-level-gold/50">
                        +{entry.xp_gained} XP
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed">{entry.content}</p>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};