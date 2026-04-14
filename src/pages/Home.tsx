import { motion } from 'motion/react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Shield, Key, Lock } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="p-6 flex justify-between items-center border-b border-border/50">
        <div className="flex items-center gap-2 text-primary font-bold text-xl">
          <Shield className="w-6 h-6" />
          <span>PassGen</span>
        </div>
        <nav>
          <Link to="/login">
            <Button variant="outline" className="border-primary/50 hover:bg-primary/10 text-primary">
              Log In
            </Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-sm font-medium text-muted-foreground mb-4">
            <Lock className="w-4 h-4 text-primary" />
            <span>Bank-grade security</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            Unbreakable <span className="text-primary">Passwords</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-xl mx-auto">
            Generate, manage, and secure your digital life with our modern password generator. Clean, minimal, and secure by design.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
            <Link to="/login">
              <Button size="lg" className="w-full sm:w-auto gap-2 text-lg h-14 px-8">
                <Key className="w-5 h-5" />
                Start Generating
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Decorative Preview */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-16 w-full max-w-md p-6 rounded-2xl bg-card border border-border shadow-2xl"
        >
          <div className="space-y-4">
            <div className="h-12 bg-background rounded-lg border border-border flex items-center justify-center text-2xl font-mono tracking-widest text-primary/80">
              X9$kP#m2@vL5
            </div>
            <div className="flex gap-2">
              <div className="h-2 flex-1 bg-primary rounded-full"></div>
              <div className="h-2 flex-1 bg-primary rounded-full"></div>
              <div className="h-2 flex-1 bg-primary rounded-full"></div>
              <div className="h-2 flex-1 bg-primary rounded-full"></div>
            </div>
            <p className="text-sm text-muted-foreground text-left">Strong password</p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
