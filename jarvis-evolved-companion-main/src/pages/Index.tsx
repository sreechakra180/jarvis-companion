import { GoogleAuth } from "@/components/GoogleAuth";
import { JarvisDashboard } from "./JarvisDashboard";
import { useAuth } from "@/hooks/useAuth";

const Index = () => {
  const { user, profile, loading, signInWithGoogle, signOut } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="text-4xl font-bold gradient-jarvis bg-clip-text text-transparent animate-glow">
            JARVIS
          </div>
          <div className="w-8 h-8 border-2 border-jarvis/30 border-t-jarvis rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Initializing your AI companion...</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <GoogleAuth 
        onSignIn={signInWithGoogle}
        isLoading={loading}
      />
    );
  }

  return (
    <JarvisDashboard 
      user={user}
      profile={profile}
      onSignOut={signOut}
    />
  );
};

export default Index;
