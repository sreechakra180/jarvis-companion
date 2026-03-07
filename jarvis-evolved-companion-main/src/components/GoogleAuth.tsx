import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Sparkles, Zap, Crown } from "lucide-react";

interface GoogleAuthProps {
  onSignIn: () => Promise<void>;
  isLoading: boolean;
}

export const GoogleAuth = ({ onSignIn, isLoading }: GoogleAuthProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        {/* JARVIS Branding */}
        <div className="text-center space-y-4">
          <div className="text-6xl font-bold gradient-jarvis bg-clip-text text-transparent animate-glow">
            JARVIS
          </div>
          <p className="text-xl text-muted-foreground">
            Just A Rather Very Intelligent System
          </p>
          <Badge variant="outline" className="bg-jarvis/20 text-jarvis border-jarvis/50 animate-float">
            <Crown className="w-3 h-3 mr-1" />
            Exclusive to O. Sree Chakra Reddy
          </Badge>
        </div>

        {/* Authentication Card */}
        <Card className="bg-card/50 backdrop-blur-lg border-border shadow-card">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center space-x-2">
              <Shield className="w-5 h-5 text-jarvis" />
              <span>Fortress Authentication</span>
            </CardTitle>
            <CardDescription>
              Your personal AI companion with Solo Leveling evolution awaits
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Features Preview */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm">
                <Sparkles className="w-4 h-4 text-level-gold" />
                <span>Solo Leveling progression system</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <Zap className="w-4 h-4 text-jarvis" />
                <span>Voice interaction with perfect memory</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <Shield className="w-4 h-4 text-level-diamond" />
                <span>Military-grade security & encryption</span>
              </div>
            </div>

            {/* Sign In Button */}
            <Button
              onClick={onSignIn}
              disabled={isLoading}
              className="w-full bg-jarvis hover:bg-jarvis/90 text-white shadow-glow animate-glow"
              size="lg"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4" />
                  <span>Sign in with Google</span>
                </div>
              )}
            </Button>

            {/* Security Notice */}
            <div className="text-xs text-muted-foreground text-center space-y-1">
              <p>Protected by Google OAuth 2.0 + 2FA</p>
              <p>AES-256 encryption • Zero third-party access</p>
            </div>
          </CardContent>
        </Card>

        {/* Motivational Quote */}
        <div className="text-center p-4 bg-gradient-jarvis/10 backdrop-blur-sm rounded-lg border border-jarvis/30">
          <p className="text-sm italic text-jarvis">
            "You're destined for greatness, Sree. Let's begin your legend."
          </p>
          <p className="text-xs text-muted-foreground mt-1">- JARVIS AI</p>
        </div>
      </div>
    </div>
  );
};